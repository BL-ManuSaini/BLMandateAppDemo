import { Candidate, HiringDrive, CFPEnrollment } from '../models';

interface DashboardStats {
  overview: {
    totalCandidates: number;
    totalHiringDrives: number;
    upcomingDrives: number;
    activeEnrollments: number;
  };
  candidates: {
    byStatus: Record<string, number>;
    byCOE: Record<string, number>;
    recentActivity: Array<{
      id: string;
      name: string;
      status: string;
      createdAt: string;
    }>;
  };
  hiringDrives: {
    byStatus: Record<string, number>;
    upcoming: Array<{
      id: string;
      driveName: string;
      date: string;
      venue?: string;
    }>;
  };
  cfpEnrollments: {
    total: number;
    byStatus: Record<string, number>;
    byCOE: Record<string, number>;
  };
}

interface CandidateInsights {
  total: number;
  selected: number;
  proposed: number;
  mapped: number;
  inCFP: number;
  loiSent: number;
  loiSigned: number;
  dropped: number;
  conversionRate: number;
  byGraduationYear: Record<string, number>;
  byStream: Record<string, number>;
}

class DashboardService {
  /**
   * Get comprehensive dashboard statistics
   */
  async getDashboardStats(): Promise<DashboardStats> {
    // Get candidate stats
    const [totalCandidates, candidatesByStatus, candidatesByCOE] = await Promise.all([
      Candidate.countDocuments(),
      Candidate.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Candidate.aggregate([{ $group: { _id: '$coeId', count: { $sum: 1 } } }]),
    ]);

    // Get hiring drive stats
    const now = new Date();
    const [totalDrives, drivesByStatus, upcomingDrives] = await Promise.all([
      HiringDrive.countDocuments(),
      HiringDrive.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      HiringDrive.find({
        date: { $gte: now },
        status: 'planned',
      })
        .sort({ date: 1 })
        .limit(5)
        .lean(),
    ]);

    // Get CFP enrollment stats
    const [totalEnrollments, enrollmentsByStatus, enrollmentsByCOE] = await Promise.all([
      CFPEnrollment.countDocuments(),
      CFPEnrollment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      CFPEnrollment.aggregate([{ $group: { _id: '$coeId', count: { $sum: 1 } } }]),
    ]);

    // Get recent candidate activity
    const recentActivity = await Candidate.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('id name status createdAt')
      .lean();

    return {
      overview: {
        totalCandidates,
        totalHiringDrives: totalDrives,
        upcomingDrives: upcomingDrives.length,
        activeEnrollments: totalEnrollments,
      },
      candidates: {
        byStatus: candidatesByStatus.reduce(
          (acc: Record<string, number>, item: any) => ({
            ...acc,
            [item._id]: item.count,
          }),
          {}
        ),
        byCOE: candidatesByCOE.reduce(
          (acc: Record<string, number>, item: any) => ({
            ...acc,
            [item._id]: item.count,
          }),
          {}
        ),
        recentActivity: recentActivity.map((c: any) => ({
          id: c._id.toString(),
          name: c.name,
          status: c.status,
          createdAt: c.createdAt.toISOString(),
        })),
      },
      hiringDrives: {
        byStatus: drivesByStatus.reduce(
          (acc: Record<string, number>, item: any) => ({
            ...acc,
            [item._id]: item.count,
          }),
          {}
        ),
        upcoming: upcomingDrives.map((d: any) => ({
          id: d._id.toString(),
          driveName: d.driveName,
          date: d.date.toISOString(),
          venue: d.venue,
        })),
      },
      cfpEnrollments: {
        total: totalEnrollments,
        byStatus: enrollmentsByStatus.reduce(
          (acc: Record<string, number>, item: any) => ({
            ...acc,
            [item._id]: item.count,
          }),
          {}
        ),
        byCOE: enrollmentsByCOE.reduce(
          (acc: Record<string, number>, item: any) => ({
            ...acc,
            [item._id]: item.count,
          }),
          {}
        ),
      },
    };
  }

  /**
   * Get candidate insights
   */
  async getCandidateInsights(): Promise<CandidateInsights> {
    const [total, byStatus, byGradYear, byStream] = await Promise.all([
      Candidate.countDocuments(),
      Candidate.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Candidate.aggregate([{ $group: { _id: '$graduationYear', count: { $sum: 1 } } }]),
      Candidate.aggregate([{ $group: { _id: '$stream', count: { $sum: 1 } } }]),
    ]);

    const statusMap: Record<string, number> = byStatus.reduce(
      (acc, item: any) => ({
        ...acc,
        [item._id]: item.count,
      }),
      {}
    );

    const selected = statusMap['Selected'] || 0;
    const proposed = statusMap['Proposed'] || 0;
    const mapped = statusMap['Mapped'] || 0;
    const inCFP = statusMap['CFP Started'] || 0;
    const loiSent = statusMap['LOI Sent'] || 0;
    const loiSigned = statusMap['LOI Signed'] || 0;
    const dropped = statusMap['Dropped'] || 0;

    // Conversion rate: Selected / Total candidates who were mapped or further
    const conversionRate = mapped > 0 ? ((selected / mapped) * 100) : 0;

    return {
      total,
      selected,
      proposed,
      mapped,
      inCFP,
      loiSent,
      loiSigned,
      dropped,
      conversionRate: Math.round(conversionRate * 100) / 100,
      byGraduationYear: byGradYear.reduce(
        (acc: Record<string, number>, item: any) => ({
          ...acc,
          [item._id]: item.count,
        }),
        {}
      ),
      byStream: byStream.reduce(
        (acc: Record<string, number>, item: any) => ({
          ...acc,
          [item._id]: item.count,
        }),
        {}
      ),
    };
  }

  /**
   * Get candidates by skills breakdown
   */
  async getCandidatesBySkills(limit: number = 20) {
    const result = await Candidate.aggregate([
      { $unwind: '$skills' },
      { $group: { _id: '$skills', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: limit },
    ]);

    return result.map((item) => ({
      skill: item._id,
      count: item.count,
    }));
  }

  /**
   * Get hiring drive performance
   */
  async getHiringDrivePerformance() {
    const drives = await HiringDrive.find({ status: 'completed' })
      .sort({ date: -1 })
      .limit(10)
      .lean();

    return drives.map((drive: any) => ({
      id: drive._id.toString(),
      driveName: drive.driveName,
      date: drive.date.toISOString(),
      venue: drive.venue,
      techCovered: drive.techCovered,
    }));
  }

  /**
   * Get COE performance summary
   */
  async getCOEPerformance() {
    // Get candidates by COE
    const candidatesByCOE = await Candidate.aggregate([
      { $group: { _id: '$coeId', total: { $sum: 1 } } },
    ]);

    // Get hiring drives by COE
    const drivesByCOE = await HiringDrive.aggregate([
      { $group: { _id: '$coeId', total: { $sum: 1 } } },
    ]);

    // Merge data
    const coeMap = new Map<string, { candidates: number; drives: number }>();

    candidatesByCOE.forEach((item: any) => {
      coeMap.set(item._id, { candidates: item.total, drives: 0 });
    });

    drivesByCOE.forEach((item: any) => {
      const existing = coeMap.get(item._id);
      if (existing) {
        existing.drives = item.total;
      } else {
        coeMap.set(item._id, { candidates: 0, drives: item.total });
      }
    });

    return Array.from(coeMap.entries()).map(([coeId, data]) => ({
      coeId,
      totalCandidates: data.candidates,
      totalDrives: data.drives,
    }));
  }
}

export default new DashboardService();