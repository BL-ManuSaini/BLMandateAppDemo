import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { NotFoundError } from '../middleware/error.middleware';

interface CreateClientInput {
  name: string;
  shortCode?: string;
  accountOwner?: string;
  tags?: string[];
  status?: string;
}

interface UpdateClientInput {
  name?: string;
  shortCode?: string;
  accountOwner?: string;
  tags?: string[];
  status?: string;
}

interface ClientFilter {
  search?: string;
  status?: string;
}

class ClientService {
  /**
   * Get all clients with filtering
   */
  async findAll(filter: ClientFilter = {}) {
    const where: any = {};

    if (filter.status) {
      where.status = filter.status;
    }

    if (filter.search) {
      where.OR = [
        { name: { contains: filter.search, mode: 'insensitive' } },
        { shortCode: { contains: filter.search, mode: 'insensitive' } },
      ];
    }

    const clients = await prisma.client.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    return clients.map((client) => ({
      id: client.id,
      name: client.name,
      shortCode: client.shortCode,
      accountOwner: client.accountOwnerId, // Map to match frontend
      tags: client.tags,
      status: client.status,
      createdAt: client.createdAt.toISOString(),
      updatedAt: client.updatedAt.toISOString(),
    }));
  }

  /**
   * Get client by ID
   */
  async findById(id: string) {
    const client = await prisma.client.findUnique({
      where: { id },
    });

    if (!client) {
      return null;
    }

    return {
      id: client.id,
      name: client.name,
      shortCode: client.shortCode,
      accountOwner: client.accountOwnerId,
      tags: client.tags,
      status: client.status,
      createdAt: client.createdAt.toISOString(),
      updatedAt: client.updatedAt.toISOString(),
    };
  }

  /**
   * Create client
   */
  async create(input: CreateClientInput) {
    const client = await prisma.client.create({
      data: {
        id: uuidv4(),
        name: input.name,
        shortCode: input.shortCode || input.name.substring(0, 3).toUpperCase(),
        accountOwnerId: input.accountOwner,
        tags: input.tags || [],
        status: input.status || 'active',
      },
    });

    return this.findById(client.id);
  }

  /**
   * Update client
   */
  async update(id: string, input: UpdateClientInput) {
    const client = await prisma.client.findUnique({
      where: { id },
    });

    if (!client) {
      throw new NotFoundError('Client not found');
    }

    await prisma.client.update({
      where: { id },
      data: {
        name: input.name,
        shortCode: input.shortCode,
        accountOwnerId: input.accountOwner,
        tags: input.tags,
        status: input.status,
      },
    });

    return this.findById(id);
  }

  /**
   * Delete client
   */
  async delete(id: string) {
    const client = await prisma.client.findUnique({
      where: { id },
    });

    if (!client) {
      throw new NotFoundError('Client not found');
    }

    // Soft delete - set status to inactive
    await prisma.client.update({
      where: { id },
      data: { status: 'inactive' },
    });

    return true;
  }
}

export default new ClientService();