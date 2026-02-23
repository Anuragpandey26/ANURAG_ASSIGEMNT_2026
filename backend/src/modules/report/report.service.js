import prisma from '../../config/prisma.js';
import { v4 as uuidv4 } from 'uuid';
import { NotFoundError } from '../../shared/errors/AppError.js';
import { generateBarcode } from '../../shared/utils/barcode.util.js';
import { generateReportPDF } from '../../shared/utils/pdf.util.js';
import { sendMail } from '../../config/mailer.js';

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Auto-calculates result status based on normal range
 * @returns {'NORMAL'|'HIGH'|'LOW'}
 */
const calcStatus = (result, min, max) => {
    if (result > max) return 'HIGH';
    if (result < min) return 'LOW';
    return 'NORMAL';
};

// Full include clause — DRY
const REPORT_INCLUDE = {
    patient: true,
    doctor: true,
    package: { include: { packageTests: { include: { test: true } } } },
    reportItems: { include: { test: true } },
};

// ─── Service ─────────────────────────────────────────────────────────────────

export class ReportService {
    // ── Patient ──────────────────────────────────────────────────────────

    async registerPatient(data) {
        return prisma.patient.create({ data });
    }

    async getPatients(search = '') {
        return prisma.patient.findMany({
            where: search
                ? {
                    OR: [
                        { name: { contains: search, mode: 'insensitive' } },
                        { phone: { contains: search } },
                    ],
                }
                : {},
            orderBy: { createdAt: 'desc' },
            include: { _count: { select: { reports: true } } },
        });
    }

    async getPatientById(id) {
        const patient = await prisma.patient.findUnique({
            where: { id },
            include: { reports: { include: { doctor: true }, orderBy: { createdAt: 'desc' } } },
        });
        if (!patient) throw new NotFoundError('Patient not found');
        return patient;
    }

    // ── Report ────────────────────────────────────────────────────────────

    async createReport({ patientId, doctorId, packageId, testIds = [], notes, results = [] }) {
        // Validate patient and doctor
        const [patient, doctor] = await Promise.all([
            prisma.patient.findUnique({ where: { id: patientId } }),
            prisma.doctor.findUnique({ where: { id: doctorId } }),
        ]);
        if (!patient) throw new NotFoundError('Patient not found');
        if (!doctor) throw new NotFoundError('Doctor not found');

        // Determine tests to create
        let resolvedTestIds = [...testIds];
        if (packageId) {
            const pkg = await prisma.package.findUnique({
                where: { id: packageId },
                include: { packageTests: true },
            });
            if (!pkg) throw new NotFoundError('Package not found');
            const pkgTestIds = pkg.packageTests.map((pt) => pt.testId);
            // Merge, deduplicate
            resolvedTestIds = [...new Set([...resolvedTestIds, ...pkgTestIds])];
        }

        // Generate unique barcode text ID (e.g., RPT-XXXX)
        const barcodeText = `RPT-${uuidv4().split('-')[0].toUpperCase()}`;

        // Fetch test details for resolvedTestIds if results are provided (for calcStatus)
        const tests = await prisma.test.findMany({ where: { id: { in: resolvedTestIds } } });

        const report = await prisma.report.create({
            data: {
                patientId,
                doctorId,
                packageId: packageId || null,
                barcode: barcodeText,
                notes,
                reportItems: {
                    create: resolvedTestIds.map((testId) => {
                        const resultData = results.find((r) => r.testId === testId);
                        const test = tests.find((t) => t.id === testId);
                        const hasResult = resultData && typeof resultData.result === 'number';

                        return {
                            testId,
                            result: hasResult ? resultData.result : null,
                            status: hasResult ? calcStatus(resultData.result, test.normalRangeMin, test.normalRangeMax) : null,
                            unit: test ? test.unit : null,
                        };
                    }),
                },
            },
            include: REPORT_INCLUDE,
        });

        // Auto-complete if all tests filled
        if (report.reportItems.length > 0 && report.reportItems.every(ri => ri.result !== null)) {
            return prisma.report.update({ where: { id: report.id }, data: { status: 'COMPLETED' }, include: REPORT_INCLUDE });
        }

        return report;
    }

    async updateReport(id, { doctorId, packageId, testIds, notes, results = [] }) {
        const existing = await prisma.report.findUnique({
            where: { id },
            include: { reportItems: { include: { test: true } } }
        });
        if (!existing) throw new NotFoundError('Report not found');

        return await prisma.$transaction(async (tx) => {
            // 1. Update basic fields
            const data = {};
            if (doctorId) data.doctorId = doctorId;
            if (notes !== undefined) data.notes = notes;
            if (packageId !== undefined) data.packageId = packageId;

            // 2. Sync Tests if testIds or packageId changed
            if (testIds !== undefined || packageId !== undefined) {
                let resolvedTestIds = testIds || [];
                const targetPkgId = packageId !== undefined ? packageId : existing.packageId;

                if (targetPkgId) {
                    const pkg = await tx.package.findUnique({
                        where: { id: targetPkgId },
                        include: { packageTests: true },
                    });
                    if (pkg) {
                        const pkgTestIds = pkg.packageTests.map((pt) => pt.testId);
                        resolvedTestIds = [...new Set([...resolvedTestIds, ...pkgTestIds])];
                    }
                }

                const currentTestIds = existing.reportItems.map(ri => ri.testId);
                const toAdd = resolvedTestIds.filter(tid => !currentTestIds.includes(tid));
                const toRemove = existing.reportItems.filter(ri => !resolvedTestIds.includes(ri.testId)).map(ri => ri.id);

                if (toRemove.length > 0) {
                    await tx.reportItem.deleteMany({ where: { id: { in: toRemove } } });
                }

                if (toAdd.length > 0) {
                    const testsToAdd = await tx.test.findMany({ where: { id: { in: toAdd } } });
                    await tx.reportItem.createMany({
                        data: testsToAdd.map(t => ({
                            reportId: id,
                            testId: t.id,
                            unit: t.unit
                        }))
                    });
                }
            }

            // 3. Apply results if any
            if (results && results.length > 0) {
                const updatedReportItems = await tx.reportItem.findMany({
                    where: { reportId: id },
                    include: { test: true }
                });

                for (const resData of results) {
                    const item = updatedReportItems.find(ri => ri.testId === resData.testId);
                    if (item && typeof resData.result === 'number') {
                        const status = calcStatus(resData.result, item.test.normalRangeMin, item.test.normalRangeMax);
                        await tx.reportItem.update({
                            where: { id: item.id },
                            data: { result: resData.result, status, unit: item.test.unit }
                        });
                    }
                }
            }

            // 4. Final update and status check
            await tx.report.update({ where: { id }, data });

            const finalItems = await tx.reportItem.findMany({ where: { reportId: id } });
            const isCompleted = finalItems.length > 0 && finalItems.every(ri => ri.result !== null);

            return tx.report.update({
                where: { id },
                data: { status: isCompleted ? 'COMPLETED' : 'PENDING' },
                include: REPORT_INCLUDE
            });
        });
    }

    async getReports({ search = '', status } = {}) {
        return prisma.report.findMany({
            where: {
                ...(status && { status }),
                ...(search && {
                    patient: { name: { contains: search, mode: 'insensitive' } },
                }),
            },
            include: { patient: true, doctor: true, _count: { select: { reportItems: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }

    async getReportById(id) {
        const report = await prisma.report.findUnique({ where: { id }, include: REPORT_INCLUDE });
        if (!report) throw new NotFoundError('Report not found');
        return report;
    }

    // ── Enter Results (auto-calculates Normal/High/Low) ───────────────────

    async enterResults(reportId, results) {
        const report = await prisma.report.findUnique({
            where: { id: reportId },
            include: { reportItems: { include: { test: true } } },
        });
        if (!report) throw new NotFoundError('Report not found');

        // Update each result
        await prisma.$transaction(
            results.map(({ testId, result }) => {
                const item = report.reportItems.find((ri) => ri.testId === testId);
                if (!item) return Promise.resolve(); // skip unknown tests

                const status = calcStatus(result, item.test.normalRangeMin, item.test.normalRangeMax);

                return prisma.reportItem.update({
                    where: { id: item.id },
                    data: { result, status, unit: item.test.unit },
                });
            })
        );

        // Check if all items have results → mark report COMPLETED
        const updatedItems = await prisma.reportItem.findMany({ where: { reportId } });
        const allFilled = updatedItems.every((ri) => ri.result !== null);
        if (allFilled) {
            await prisma.report.update({ where: { id: reportId }, data: { status: 'COMPLETED' } });
        }

        return prisma.report.findUnique({ where: { id: reportId }, include: REPORT_INCLUDE });
    }

    // ── PDF ───────────────────────────────────────────────────────────────

    async getReportPDF(reportId) {
        const report = await this.getReportById(reportId);
        const pdfBuffer = await generateReportPDF(report);
        return { pdfBuffer, report };
    }

    // ── Email ─────────────────────────────────────────────────────────────

    async emailReport(reportId, toEmail) {
        const { pdfBuffer, report } = await this.getReportPDF(reportId);

        await sendMail({
            to: toEmail,
            subject: `Pathology Report — ${report.patient.name}`,
            html: `
        <h2>Your Pathology Report is Ready</h2>
        <p>Dear <strong>${report.patient.name}</strong>,</p>
        <p>Please find your pathology report attached. It was referred by <strong>Dr. ${report.doctor.name}</strong>.</p>
        <p>Report Date: ${new Date(report.createdAt).toLocaleString('en-IN')}</p>
        <p>Thank you for choosing PathLab Diagnostics.</p>
      `,
            attachments: [
                {
                    filename: `report-${reportId}.pdf`,
                    content: pdfBuffer,
                    contentType: 'application/pdf',
                },
            ],
        });

        return true;
    }
}

export const reportService = new ReportService();
