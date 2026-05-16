import { HiringDrive } from '../models/hiring-drive.model';
import { DriveStatus } from 'shared';

interface CreateHiringDriveInput {
  coeId: string;
  driveName: string;
  date: string;
  venue?: string;
  techCovered?: string[];
  coordinatorId?: string;
  notes?: string;
  status?: DriveStatus;
}

interface UpdateHiringDriveInput {
  driveName?: string;
  date?: string;
  venue?: string;
  techCovered?: string[];
  coordinatorId?: string;
  notes?: string;
  status?: DriveStatus;
}

interface HiringDriveFilter {
  search?: string;
  status?: DriveStatus;
  coeId?: string;
  fromDate?: string;
  toDate?: string;
}

class HiringDriveService {
  /**
   * Get all hiring drives with filtering
   */
  async findAll(filter: HiringDriveFilter = {}) {
    const query: any = {};

    if (filter.status) {
      query.status = filter.status;
    }

    if (filter.coeId) {
      query.coeId = filter.coeId;
    }

    if (filter.fromDate || filter.toDate) {
      query.date = {};
      if (filter.fromDate) {
        query.date.$gte = new Date(filter.fromDate);
      }
      if (filter.toDate) {
        query.date.$lte = new Date(filter.toDate);
      }
    }

    if (filter.search) {
      query.$or = [
        { driveName: { $regex: filter.search, $options: 'i' } },
        { venue: { $regex: filter.search, $options: 'i' } },
      ];
    }

    const drives = await HiringDrive.find(query)
      .sort({ date: -1 })
      .lean();

    return drives.map((drive) => this.toResponse(drive));
  }

  /**
   * Get hiring drive by ID
   */
  async findById(id: string) {
    const drive = await HiringDrive.findById(id).lean();

    if (!drive) {
      return null;
    }

    return this.toResponse(drive);
  }

  /**
   * Create hiring drive
   */
  async create(input: CreateHiringDriveInput) {
    const drive = await HiringDrive.create({
      coeId: input.coeId,
      driveName: input.driveName,
      date: new Date(input.date),
      venue: input.venue,
      techCovered: input.techCovered || [],
      coordinatorId: input.coordinatorId,
      notes: input.notes,
      status: input.status || DriveStatus.PLANNED,
    });

    return this.findById(drive._id.toString());
  }

  /**
   * Update hiring drive
   */
  async update(id: string, input: UpdateHiringDriveInput) {
    const drive = await HiringDrive.findById(id);

    if (!drive) {
      throw new Error('Hiring drive not found');
    }

    const updateData: any = {};

    if (input.driveName) updateData.driveName = input.driveName;
    if (input.date) updateData.date = new Date(input.date);
    if (input.venue !== undefined) updateData.venue = input.venue;
    if (input.techCovered) updateData.techCovered = input.techCovered;
    if (input.coordinatorId !== undefined) updateData.coordinatorId = input.coordinatorId;
    if (input.notes !== undefined) updateData.notes = input.notes;
    if (input.status) updateData.status = input.status;

    await HiringDrive.findByIdAndUpdate(id, updateData);

    return this.findById(id);
  }

  /**
   * Delete hiring drive
   */
  async delete(id: string) {
    const drive = await HiringDrive.findById(id);

    if (!drive) {
      throw new Error('Hiring drive not found');
    }

    await HiringDrive.findByIdAndDelete(id);
    return true;
  }

  /**
   * Get hiring drives by COE ID
   */
  async findByCoeId(coeId: string) {
    return this.findAll({ coeId });
  }

  /**
   * Get upcoming drives
   */
  async getUpcoming(limit: number = 10) {
    const now = new Date();
    const drives = await HiringDrive.find({
      date: { $gte: now },
      status: DriveStatus.PLANNED,
    })
      .sort({ date: 1 })
      .limit(limit)
      .lean();

    return drives.map((drive) => this.toResponse(drive));
  }

  /**
   * Get hiring drive statistics
   */
  async getStats() {
    const total = await HiringDrive.countDocuments();
    const byStatus = await HiringDrive.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const byCoe = await HiringDrive.aggregate([
      {
        $group: {
          _id: '$coeId',
          count: { $sum: 1 },
        },
      },
    ]);

    return {
      total,
      byStatus: byStatus.reduce(
        (acc, item) => ({
          ...acc,
          [item._id]: item.count,
        }),
        {}
      ),
      byCoe: byCoe.reduce(
        (acc, item) => ({
          ...acc,
          [item._id]: item.count,
        }),
        {}
      ),
    };
  }

  /**
   * Transform document to response format
   */
  private toResponse(drive: any) {
    return {
      id: drive._id.toString(),
      coeId: drive.coeId,
      driveName: drive.driveName,
      date: drive.date.toISOString(),
      venue: drive.venue,
      techCovered: drive.techCovered,
      coordinatorId: drive.coordinatorId,
      notes: drive.notes,
      status: drive.status,
      createdAt: drive.createdAt.toISOString(),
      updatedAt: drive.updatedAt.toISOString(),
    };
  }
}

export default new HiringDriveService();