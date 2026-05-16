import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { NotFoundError } from '../middleware/error.middleware';

interface CreateCOEInput {
  name: string;
  location?: string;
  spoc?: string;
  studentsCount?: number;
}

interface UpdateCOEInput {
  name?: string;
  location?: string;
  spoc?: string;
  studentsCount?: number;
}

class COEService {
  /**
   * Get all COEs
   */
  async findAll() {
    const coes = await prisma.cOE.findMany({
      orderBy: { name: 'asc' },
    });

    return coes.map((coe) => ({
      id: coe.id,
      name: coe.name,
      location: coe.location,
      spoc: coe.spoc,
      studentsCount: coe.studentsCount,
      createdAt: coe.createdAt.toISOString(),
      updatedAt: coe.updatedAt.toISOString(),
    }));
  }

  /**
   * Get COE by ID
   */
  async findById(id: string) {
    const coe = await prisma.cOE.findUnique({
      where: { id },
    });

    if (!coe) {
      return null;
    }

    return {
      id: coe.id,
      name: coe.name,
      location: coe.location,
      spoc: coe.spoc,
      studentsCount: coe.studentsCount,
      createdAt: coe.createdAt.toISOString(),
      updatedAt: coe.updatedAt.toISOString(),
    };
  }

  /**
   * Create COE
   */
  async create(input: CreateCOEInput) {
    const coe = await prisma.cOE.create({
      data: {
        id: uuidv4(),
        name: input.name,
        location: input.location,
        spoc: input.spoc,
        studentsCount: input.studentsCount || 0,
      },
    });

    return this.findById(coe.id);
  }

  /**
   * Update COE
   */
  async update(id: string, input: UpdateCOEInput) {
    const coe = await prisma.cOE.findUnique({
      where: { id },
    });

    if (!coe) {
      throw new NotFoundError('COE not found');
    }

    await prisma.cOE.update({
      where: { id },
      data: {
        name: input.name,
        location: input.location,
        spoc: input.spoc,
        studentsCount: input.studentsCount,
      },
    });

    return this.findById(id);
  }

  /**
   * Delete COE
   */
  async delete(id: string) {
    const coe = await prisma.cOE.findUnique({
      where: { id },
    });

    if (!coe) {
      throw new NotFoundError('COE not found');
    }

    await prisma.cOE.delete({
      where: { id },
    });

    return true;
  }
}

export default new COEService();