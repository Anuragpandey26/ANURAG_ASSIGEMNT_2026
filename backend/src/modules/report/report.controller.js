import { reportService } from './report.service.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { successResponse, createdResponse } from '../../shared/utils/response.js';

export class ReportController {
    // ── Patient endpoints ─────────────────────────────────────────────────

    registerPatient = asyncHandler(async (req, res) => {
        const patient = await reportService.registerPatient(req.body);
        return createdResponse(res, patient, 'Patient registered successfully');
    });

    getPatients = asyncHandler(async (req, res) => {
        const patients = await reportService.getPatients(req.query.search);
        return successResponse(res, patients, 'Patients fetched');
    });

    getPatientById = asyncHandler(async (req, res) => {
        const patient = await reportService.getPatientById(req.params.id);
        return successResponse(res, patient, 'Patient fetched');
    });

    // ── Report endpoints ──────────────────────────────────────────────────

    createReport = asyncHandler(async (req, res) => {
        const report = await reportService.createReport(req.body);
        return createdResponse(res, report, 'Report created successfully');
    });

    getReports = asyncHandler(async (req, res) => {
        const { search, status } = req.query;
        const reports = await reportService.getReports({ search, status });
        return successResponse(res, reports, 'Reports fetched');
    });

    getReportById = asyncHandler(async (req, res) => {
        const report = await reportService.getReportById(req.params.id);
        return successResponse(res, report, 'Report fetched');
    });

    enterResults = asyncHandler(async (req, res) => {
        const report = await reportService.enterResults(req.params.id, req.body.results);
        return successResponse(res, report, 'Results entered and status calculated');
    });

    updateReport = asyncHandler(async (req, res) => {
        const report = await reportService.updateReport(req.params.id, req.body);
        return successResponse(res, report, 'Report updated successfully');
    });

    downloadPDF = asyncHandler(async (req, res) => {
        const { pdfBuffer, report } = await reportService.getReportPDF(req.params.id);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="report-${report.patient.name}.pdf"`);
        return res.send(pdfBuffer);
    });

    emailReport = asyncHandler(async (req, res) => {
        await reportService.emailReport(req.params.id, req.body.email);
        return successResponse(res, null, 'Report emailed successfully');
    });
}

export const reportController = new ReportController();
