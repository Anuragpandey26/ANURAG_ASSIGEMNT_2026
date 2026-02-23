import PDFDocument from 'pdfkit';
import { generateBarcode } from './barcode.util.js';

/**
 * Generates a pathology report PDF as a Buffer.
 * @param {Object} reportData - Fully populated report with patient, doctor, items
 * @returns {Promise<Buffer>}
 */
export const generateReportPDF = async (reportData) => {
    const { patient, doctor, reportItems, barcode, createdAt, notes } = reportData;

    // Generate barcode image on-the-fly if needed
    let barcodeBuffer = null;
    if (barcode) {
        const barcodeBase64 = await generateBarcode(barcode);
        const base64Data = barcodeBase64.replace(/^data:image\/png;base64,/, '');
        barcodeBuffer = Buffer.from(base64Data, 'base64');
    }

    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 50 });
        const buffers = [];

        doc.on('data', (chunk) => buffers.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', reject);

        // ── Header ─────────────────────────────────────────────────────────
        doc.fontSize(22).font('Helvetica-Bold').text('PATHOLOGY REPORT', { align: 'center' });
        doc.fontSize(10).font('Helvetica').text('PathLab Diagnostics Center', { align: 'center' });
        doc.moveDown(0.5);
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);

        // ── Patient & Doctor Info ──────────────────────────────────────────
        doc.fontSize(10).font('Helvetica-Bold').text('Patient Information', { underline: true });
        doc.font('Helvetica').moveDown(0.3);
        doc.text(`Name: ${patient.name}    Age: ${patient.age} yrs    Gender: ${patient.gender}`);
        doc.text(`Phone: ${patient.phone}    Email: ${patient.email || 'N/A'}`);
        doc.text(`Address: ${patient.address || 'N/A'}`);
        doc.moveDown(0.5);

        doc.font('Helvetica-Bold').text('Referring Doctor:', { continued: true });
        doc.font('Helvetica').text(` Dr. ${doctor.name} (${doctor.specialization})`);
        doc.text(`Report Date: ${new Date(createdAt).toLocaleString('en-IN')}`);
        doc.moveDown(0.5);

        // ── Barcode ────────────────────────────────────────────────────────
        if (barcodeBuffer) {
            doc.image(barcodeBuffer, 400, doc.y - 60, { width: 120, height: 40 });
        }

        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);

        // ── Test Results Table ─────────────────────────────────────────────
        doc.font('Helvetica-Bold').fontSize(11).text('Test Results');
        doc.moveDown(0.3);

        // Table header
        const col = { test: 50, result: 270, unit: 340, range: 400, status: 490 };
        doc.fontSize(9).font('Helvetica-Bold');
        doc.text('TEST NAME', col.test, doc.y);
        doc.text('RESULT', col.result, doc.y - doc.currentLineHeight());
        doc.text('UNIT', col.unit, doc.y - doc.currentLineHeight());
        doc.text('NORMAL RANGE', col.range, doc.y - doc.currentLineHeight());
        doc.text('STATUS', col.status, doc.y - doc.currentLineHeight());
        doc.moveDown(0.3);
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.3);

        // Table rows
        doc.font('Helvetica').fontSize(9);
        for (const item of reportItems) {
            const { test, result, status, unit } = item;
            const statusColor = status === 'NORMAL' ? '#2ecc71' : '#e74c3c';
            const y = doc.y;

            doc.fillColor('black').text(test.name, col.test, y, { width: 200 });
            doc.text(result !== null ? String(result) : 'Pending', col.result, y);
            doc.text(unit || test.unit, col.unit, y);
            doc.text(`${test.normalRangeMin} - ${test.normalRangeMax}`, col.range, y);
            doc.fillColor(statusColor).text(status || 'Pending', col.status, y);
            doc.fillColor('black').moveDown(0.5);
        }

        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);

        // ── Notes ──────────────────────────────────────────────────────────
        if (notes) {
            doc.font('Helvetica-Bold').text('Notes:', 50);
            doc.font('Helvetica').text(notes);
            doc.moveDown(0.5);
        }

        // ── Footer ─────────────────────────────────────────────────────────
        doc.fontSize(8).fillColor('#888888')
            .text('This report is computer generated and does not require a physical signature.', 50, doc.y, {
                align: 'center',
                width: 500,
            });

        doc.end();
    });
};
