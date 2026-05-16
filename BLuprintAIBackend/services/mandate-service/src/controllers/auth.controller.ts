import { Request, Response } from 'express';
import { z } from 'zod';
import authService from '../services/auth.service';
import { sendSuccess, sendError, sendCreated, sendBadRequest } from '../utils/response';
import { validateBody } from '../middleware/validation.middleware';

// Validation schemas
const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['MIS_MANAGER', 'ACCOUNT_MANAGER', 'COE_LAB_HEAD', 'HEAD_OF_ENGINEERING', 'COE_COORDINATOR']),
  coeScopeIds: z.array(z.string()).optional(),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

const googleAuthSchema = z.object({
  credential: z.string().min(1, 'Google credential is required'),
});

class AuthController {
  /**
   * Register a new user
   * POST /auth/register
   */
  register = [
    validateBody(registerSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const result = await authService.register(req.body);
        sendCreated(res, result, 'User registered successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Login with email and password
   * POST /auth/login
   */
  login = [
    validateBody(loginSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const result = await authService.login(req.body);
        sendSuccess(res, result, 200, 'Login successful');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Google OAuth callback
   * POST /auth/google
   */
  googleAuth = [
    validateBody(googleAuthSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        // Note: In production, you would verify the Google credential using Google's library
        // For now, we'll decode the JWT credential from Google
        const { credential } = req.body;

        // Decode the Google JWT (in production, verify with Google)
        const decoded = JSON.parse(Buffer.from(credential.split('.')[1], 'base64').toString());

        const googleUser = {
          name: decoded.name,
          email: decoded.email,
          picture: decoded.picture,
          sub: decoded.sub,
        };

        const result = await authService.googleLogin(googleUser);
        sendSuccess(res, result, 200, 'Google login successful');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Get current user
   * GET /auth/me
   */
  async me(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        sendError(res, 'Not authenticated', 401);
        return;
      }

      const user = await authService.getUserById(req.user.userId);

      if (!user) {
        sendError(res, 'User not found', 404);
        return;
      }

      sendSuccess(res, user);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Refresh access token
   * POST /auth/refresh
   */
  async refresh(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        sendBadRequest(res, 'Refresh token is required');
        return;
      }

      const tokens = await authService.refreshToken(refreshToken);
      sendSuccess(res, tokens, 200, 'Token refreshed successfully');
    } catch (error: any) {
      sendError(res, error.message, error.statusCode || 500);
    }
  }

  /**
   * Logout
   * POST /auth/logout
   */
  async logout(_req: Request, res: Response): Promise<void> {
    // In a stateless JWT system, logout is handled client-side
    // You could implement token blacklisting for additional security
    sendSuccess(res, null, 200, 'Logged out successfully');
  }
}

export default new AuthController();