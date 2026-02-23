import { Router } from 'express';
import { reportController } from './report.controller.js';
import { authenticate, authorize } from '../../shared/middleware/auth.js';
import { validate } from '../../shared/middleware/validate.js';
import {
    registerPatientSchema,
    createReportSchema,
    enterResultsSchema,
    emailReportSchema,
    updateReportSchema,
    reportIdSchema,
    patientIdSchema,
} from './report.schema.js';

const router = Router();

// ── Patient ────────────────────────────────────────────────────────────────
router.post('/patients', authenticate, validate(registerPatientSchema), reportController.registerPatient);
router.get('/patients', authenticate, reportController.getPatients);
router.get('/patients/:id', authenticate, validate(patientIdSchema, 'params'), reportController.getPatientById);

// ── Report ─────────────────────────────────────────────────────────────────
router.post('/', authenticate, validate(createReportSchema), reportController.createReport);
router.get('/', authenticate, reportController.getReports);
router.get('/:id', validate(reportIdSchema, 'params'), reportController.getReportById);
router.patch('/:id', authenticate, validate(reportIdSchema, 'params'), validate(updateReportSchema), reportController.updateReport);

// Both roles can enter results (lab technician)
router.put('/:id/results', authenticate, validate(reportIdSchema, 'params'), validate(enterResultsSchema), reportController.enterResults);

// PDF download — both roles
router.get('/:id/pdf', authenticate, validate(reportIdSchema, 'params'), reportController.downloadPDF);

// Email report
router.post('/:id/email', authenticate, validate(reportIdSchema, 'params'), validate(emailReportSchema), reportController.emailReport);

export default router;
