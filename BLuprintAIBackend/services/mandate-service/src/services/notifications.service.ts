import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { NotificationType } from 'shared';

interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  message: string;
  linkTo?: string;
}

interface NotificationFilter {
  userId?: string;
  type?: NotificationType;
  read?: boolean;
}

class NotificationService {
  /**
   * Get all notifications with filtering
   */
  async findAll(filter: NotificationFilter = {}) {
    const where: any = {};

    if (filter.userId) {
      where.userId = filter.userId;
    }

    if (filter.type) {
      where.type = filter.type;
    }

    if (filter.read !== undefined) {
      where.read = filter.read;
    }

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return notifications.map((notification) => ({
      id: notification.id,
      userId: notification.userId,
      type: notification.type as NotificationType,
      message: notification.message,
      read: notification.read,
      linkTo: notification.linkTo,
      createdAt: notification.createdAt.toISOString(),
    }));
  }

  /**
   * Get notification by ID
   */
  async findById(id: string) {
    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      return null;
    }

    return {
      id: notification.id,
      userId: notification.userId,
      type: notification.type as NotificationType,
      message: notification.message,
      read: notification.read,
      linkTo: notification.linkTo,
      createdAt: notification.createdAt.toISOString(),
    };
  }

  /**
   * Create notification
   */
  async create(input: CreateNotificationInput) {
    const notification = await prisma.notification.create({
      data: {
        id: uuidv4(),
        userId: input.userId,
        type: input.type,
        message: input.message,
        linkTo: input.linkTo,
        read: false,
      },
    });

    return this.findById(notification.id);
  }

  /**
   * Mark notification as read
   */
  async markAsRead(id: string) {
    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      throw new Error('Notification not found');
    }

    await prisma.notification.update({
      where: { id },
      data: { read: true },
    });

    return this.findById(id);
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(userId: string) {
    await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });

    return { success: true };
  }

  /**
   * Delete notification
   */
  async delete(id: string) {
    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      throw new Error('Notification not found');
    }

    await prisma.notification.delete({
      where: { id },
    });

    return true;
  }

  /**
   * Get notifications by user
   */
  async findByUserId(userId: string, unreadOnly: boolean = false) {
    const where: any = { userId };

    if (unreadOnly) {
      where.read = false;
    }

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return notifications.map((notification) => ({
      id: notification.id,
      userId: notification.userId,
      type: notification.type as NotificationType,
      message: notification.message,
      read: notification.read,
      linkTo: notification.linkTo,
      createdAt: notification.createdAt.toISOString(),
    }));
  }

  /**
   * Get unread count for a user
   */
  async getUnreadCount(userId: string) {
    const count = await prisma.notification.count({
      where: { userId, read: false },
    });

    return { count };
  }

  /**
   * Get notification statistics
   */
  async getStats() {
    const total = await prisma.notification.count();
    const unread = await prisma.notification.count({
      where: { read: false },
    });

    const byType = await prisma.notification.groupBy({
      by: ['type'],
      _count: true,
    });

    return {
      total,
      unread,
      read: total - unread,
      byType: byType.reduce(
        (acc, item) => ({
          ...acc,
          [item.type]: item._count,
        }),
        {}
      ),
    };
  }
}

export default new NotificationService();