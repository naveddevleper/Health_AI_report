import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate, registerValidation, loginValidation, googleLoginValidation } from '../middleware/validation.js';

const router = Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               fullName:
 *                 type: string
 *     responses:
 *       201:
 *         description: User created
 */
router.post('/register', validate(registerValidation), AuthController.register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login with email and password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Authenticated user
 */
router.post('/login', validate(loginValidation), AuthController.login);
router.post('/refresh', AuthController.refreshToken);
router.get('/verify-email/:token', AuthController.verifyEmail);
router.post('/forgot-password', AuthController.forgotPassword);
router.post('/reset-password', AuthController.resetPassword);

/**
 * @swagger
 * /api/auth/google:
 *   post:
 *     summary: Login with Google token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               token:
 *                 type: string
 *     responses:
 *       200:
 *         description: Authenticated user
 */
router.post('/google', validate(googleLoginValidation), AuthController.googleLogin);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get current authenticated user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user info
 */
router.get('/me', authenticate, (req, res) => res.json(req.user));
router.get('/admin', authenticate, authorize('ADMIN'), (req, res) => res.json({ message: 'Admin access granted', user: req.user }));
router.get('/doctor', authenticate, authorize('DOCTOR', 'ADMIN'), (req, res) => res.json({ message: 'Doctor access granted', user: req.user }));

export default router;
