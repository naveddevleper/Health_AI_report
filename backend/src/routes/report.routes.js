import { Router } from 'express';
import { ReportController } from '../controllers/report.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate, reportIdValidation } from '../middleware/validation.js';

const router = Router();

/**
 * @swagger
 * /api/reports/upload:
 *   post:
 *     summary: Upload a PDF or image report
 *     security:
 *       - bearerAuth: []
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - in: formData
 *         name: file
 *         type: file
 *         required: true
 *       - in: formData
 *         name: title
 *         type: string
 *       - in: formData
 *         name: targetLanguage
 *         type: string
 *     responses:
 *       201:
 *         description: Report uploaded and processed
 */
router.post('/upload', authenticate, ReportController.uploadMiddleware(), ReportController.upload);

router.get('/', authenticate, ReportController.list);
router.get('/:id', authenticate, validate(reportIdValidation), ReportController.getById);
router.delete('/:id', authenticate, validate(reportIdValidation), ReportController.delete);
router.get('/:id/conversation', authenticate, validate(reportIdValidation), ReportController.conversationHistory);
router.post('/:id/conversation', authenticate, validate(reportIdValidation), ReportController.addConversationMessage);

export default router;
