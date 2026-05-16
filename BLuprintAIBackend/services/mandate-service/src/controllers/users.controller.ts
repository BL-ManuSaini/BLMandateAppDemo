import { Request, Response } from 'express';
import { z } from 'zod';
import userService from '../services/users.service';
import { sendSuccess, sendCreated, sendError, sendNotFound } from '../utils/response';
import { validateBody, validateQuery } from '../middleware/validation.middleware';

// Validation schemas
const createUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email format'),
  role: z.enum(['MIS_MANAGER', 'ACCOUNT_MANAGER', 'COE_LAB_HEAD', 'HEAD_OF_ENGINEERING', 'COE_COORDINATOR']),
  coeScopeIds: z.array(z.string()).optional(),
});

const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  role: z.enum(['MIS_MANAGER', 'ACCOUNT_MANAGER', 'COE_LAB_HEAD', 'HEAD_OF_ENGINEERING', 'COE_COORDINATOR']).optional(),
  status: z.enum(['active', 'inactive']).optional(),
  coeScopeIds: z.array(z.string()).optional(),
});

const filterQuerySchema = z.object({
  role: z.string().optional(),
  status: z.string().optional(),
  search: z.string().optional(),
});

class UsersController {
  /**
   * Get current user profile
   * GET /users/me
   */
  async getCurrentUser(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user?.userId) {
        sendError(res, 'Authentication required', 401);
        return;
      }
      const user = await userService.findById(req.user.userId);

      if (!user) {
        sendNotFound(res, 'User not found');
        return;
      }

      sendSuccess(res, user);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * List all users
   * GET /users
   */
  list = [
    validateQuery(filterQuerySchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { role, status, search } = req.query as any;
        const users = await userService.findAll({ role, status, search });
        sendSuccess(res, users);
      } catch (error: any) {
        sendError(res, error.message, 500);
      }
    },
  ];

  /**
   * Get user by ID
   * GET /users/:id
   */
  async get(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const user = await userService.findById(id);

      if (!user) {
        sendNotFound(res, 'User not found');
        return;
      }

      sendSuccess(res, user);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Create a new user
   * POST /users
   */
  create = [
    validateBody(createUserSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const user = await userService.create(req.body);
        sendCreated(res, user, 'User created successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Update user
   * PATCH /users/:id
   */
  update = [
    validateBody(updateUserSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const user = await userService.update(id, req.body);

        if (!user) {
          sendNotFound(res, 'User not found');
          return;
        }

        sendSuccess(res, user, 200, 'User updated successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Delete user (soft delete)
   * DELETE /users/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await userService.delete(id);
      sendSuccess(res, null, 200, 'User deactivated successfully');
    } catch (error: any) {
      sendError(res, error.message, error.statusCode || 500);
    }
  }
}

export default new UsersController();