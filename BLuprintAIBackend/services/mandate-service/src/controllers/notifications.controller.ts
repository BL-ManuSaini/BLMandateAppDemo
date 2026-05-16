import { Request, Response } from 'express';
import { z } from 'zod';
import notificationService from '../services/notifications.service';
import { sendSuccess, sendCreated, sendError, sendNotFound } from '../utils/response';
import { validateBody, validateQuery } from '../middleware/validation.middleware';
import { NotificationType } from 'shared';

// Validation schemas
const createNotificationSchema = z.object({
  userId: z.string().uuid('User ID must be a valid UUID'),
  type: z.nativeEnum(NotificationType),
  message: z.string().min(1, 'Message is required'),
  linkTo: z.string().optional(),
});

const filterQuerySchema = z.object({
  userId: z.string().uuid().optional(),
  type: z.nativeEnum(NotificationType).optional(),
  read: z.enum(['true', 'false']).optional(),
});

class NotificationsController {
  /**
   * List all notifications
   * GET /notifications
   */
  list = [
    validateQuery(filterQuerySchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { userId, type, read } = req.query as any;
        const filter: any = { userId, type };
        if (read !== undefined) {
          filter.read = read === 'true';
        }
        const notifications = await notificationService.findAll(filter);
        sendSuccess(res, notifications);
      } catch (error: any) {
        sendError(res, error.message, 500);
      }
    },
  ];

  /**
   * Get notification by ID
   * GET /notifications/:id
   */
  async get(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const notification = await notificationService.findById(id);

      if (!notification) {
        sendNotFound(res, 'Notification not found');
        return;
      }

      sendSuccess(res, notification);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Create notification
   * POST /notifications
   */
  create = [
    validateBody(createNotificationSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const notification = await notificationService.create(req.body);
        sendCreated(res, notification, 'Notification created successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Mark notification as read
   * PATCH /notifications/:id/read
   */
  async markAsRead(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const notification = await notificationService.markAsRead(id);

      if (!notification) {
        sendNotFound(res, 'Notification not found');
        return;
      }

      sendSuccess(res, notification, 200, 'Notification marked as read');
    } catch (error: any) {
      sendError(res, error.message, error.statusCode || 500);
    }
  }

  /**
   * Mark all notifications as read for user
   * PATCH /notifications/user/:userId/read-all
   */
  async markAllAsRead(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      await notificationService.markAllAsRead(userId);
      sendSuccess(res, { success: true }, 200, 'All notifications marked as read');
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Delete notification
   * DELETE /notifications/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await notificationService.delete(id);
      sendSuccess(res, null, 200, 'Notification deleted successfully');
    } catch (error: any) {
      sendError(res, error.message, error.statusCode || 500);
    }
  }

  /**
   * Get notifications by user
   * GET /notifications/user/:userId
   */
  async getByUser(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const unreadOnly = req.query.unreadOnly === 'true';
      const notifications = await notificationService.findByUserId(userId, unreadOnly);
      sendSuccess(res, notifications);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get unread count for user
   * GET /notifications/user/:userId/unread-count
   */
  async getUnreadCount(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const result = await notificationService.getUnreadCount(userId);
      sendSuccess(res, result);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get notification statistics
   * GET /notifications/stats
   */
  async getStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await notificationService.getStats();
      sendSuccess(res, stats);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }
}

export default new NotificationsController();