import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { NotFoundError, BadRequestError } from '../middleware/error.middleware';
import type { UserRole } from 'shared';

interface CreateUserInput {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  coeScopeIds?: string[];
}

interface UpdateUserInput {
  name?: string;
  role?: UserRole;
  status?: 'active' | 'inactive';
  coeScopeIds?: string[];
}

interface UserFilter {
  role?: string;
  status?: string;
  search?: string;
}

class UserService {
  /**
   * Get all users with filtering
   */
  async findAll(filter: UserFilter = {}) {
    const where: any = {};

    if (filter.role) {
      where.role = filter.role;
    }

    if (filter.status) {
      where.status = filter.status;
    }

    if (filter.search) {
      where.OR = [
        { name: { contains: filter.search, mode: 'insensitive' } },
        { email: { contains: filter.search, mode: 'insensitive' } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      include: {
        coeScopes: {
          select: { coeId: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      avatar: user.avatar,
      coeScopeIds: user.coeScopes.map((s) => s.coeId),
      createdAt: user.createdAt.toISOString(),
    }));
  }

  /**
   * Get user by ID
   */
  async findById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        coeScopes: {
          select: { coeId: true },
        },
      },
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      avatar: user.avatar,
      coeScopeIds: user.coeScopes.map((s) => s.coeId),
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }

  /**
   * Create a new user (admin only)
   */
  async create(input: CreateUserInput) {
    // Check if email exists
    const existing = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });

    if (existing) {
      throw new BadRequestError('User with this email already exists');
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        id: uuidv4(),
        name: input.name,
        email: input.email.toLowerCase(),
        role: input.role,
        status: 'active',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(input.name)}&background=0A84D0&color=fff`,
      },
    });

    // Assign COE scopes if provided
    if (input.coeScopeIds && input.coeScopeIds.length > 0) {
      await prisma.userCOEScope.createMany({
        data: input.coeScopeIds.map((coeId) => ({
          userId: user.id,
          coeId,
        })),
      });
    }

    return this.findById(user.id);
  }

  /**
   * Update user
   */
  async update(id: string, input: UpdateUserInput) {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Update user fields
    await prisma.user.update({
      where: { id },
      data: {
        name: input.name,
        role: input.role,
        status: input.status,
      },
    });

    // Update COE scopes if provided
    if (input.coeScopeIds !== undefined) {
      // Delete existing scopes
      await prisma.userCOEScope.deleteMany({
        where: { userId: id },
      });

      // Create new scopes
      if (input.coeScopeIds.length > 0) {
        await prisma.userCOEScope.createMany({
          data: input.coeScopeIds.map((coeId) => ({
            userId: id,
            coeId,
          })),
        });
      }
    }

    return this.findById(id);
  }

  /**
   * Delete user (soft delete - set status to inactive)
   */
  async delete(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    await prisma.user.update({
      where: { id },
      data: { status: 'inactive' },
    });

    return true;
  }
}

export default new UserService();