import prisma from '../config/database';
import hiringDriveClient from './hiring-drive-client.service';
import { MandateStatus, RequirementStatus, LOIStatus } from 'shared';

interface DashboardStats {
  overview: {
    totalMandates: number;
    activeMandates: number;
    totalRequirements: number;
    activeRequirements: number;
    totalCandidates: number;
    totalCOEs: number;
    totalClients: number;
  };
  mandates: {
    byStatus: Record<string, number>;
    recent: Array<{
      id: string;
      companyName: string;
      status: string;
      createdAt: string;
    }>;
  };
  requirements: {
    byStatus: Record<string, number>;
    openPositions: number;
    filledPositions: number;
    fillRate: number;
  };
  candidates: {
    total: number;
    byStatus: Record<string, number>;
    byCOE: Record<string, number>;
  };
  lois: {
    total: number;
    signed: number;
    pending: number;
    signRate: number;
  };
}

interface LOIInsights {
  sent: number;
  signed: number;
  pending: number;
  acknowledged: number;
  signRate: number;
  byRequirement: Array<{
    requirementId: string;
    requirementCode: string;
    total: number;
    signed: number;
  }>;
  recentActivity: Array<{
    id: string;
    candidateId: string;
    status: string;
    createdAt: string;
  }>;
}

class DashboardService {
  /**
   * Get comprehensive dashboard statistics
   */
  async getDashboardStats(): Promise<DashboardStats> {
    // Get mandate stats
    const [totalMandates, mandatesByStatus, recentMandates] = await Promise.all([
      prisma.mandate.count(),
      prisma.mandate.groupBy({ by: ['status'], _count: true }),
      prisma.mandate.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { id: true, companyName: true, status: true, createdAt: true },
      }),
    ]);

    // Get requirement stats
    const [totalRequirements, requirementsByStatus, positionsAgg] = await Promise.all([
      prisma.requirement.count(),
      prisma.requirement.groupBy({ by: ['status'], _count: true }),
      prisma.requirement.aggregate({
        _sum: { openPositions: true, filledPositions: true },
      }),
    ]);

    // Get COE stats
    const totalCOEs = await prisma.cOE.count();

    // Get Client stats
    const totalClients = await prisma.client.count({
      where: { status: 'active' },
    });

    // Get LOI stats
    const [totalLOIs, loisByStatus, signedLOIs] = await Promise.all([
      prisma.lOI.count(),
      prisma.lOI.groupBy({ by: ['status'], _count: true }),
      prisma.lOI.count({ where: { signedAt: { not: null } } }),
    ]);

    // Get candidate stats from Hiring Drive Service
    const candidateStats = await hiringDriveClient.getCandidateStats();

    // Calculate active counts
    const activeMandates = mandatesByStatus
      .filter((m) => m.status === MandateStatus.ACTIVE)
      .reduce((acc, m) => acc + m._count, 0);

    const activeRequirements = requirementsByStatus
      .filter((r) => r.status === RequirementStatus.ACTIVE)
      .reduce((acc, r) => acc + r._count, 0);

    const totalOpenPositions = positionsAgg._sum.openPositions || 0;
    const totalFilledPositions = positionsAgg._sum.filledPositions || 0;
    const fillRate = totalOpenPositions > 0 ? (totalFilledPositions / totalOpenPositions) * 100 : 0;

    const pendingLOIs = loisByStatus
      .filter((l) => l.status === LOIStatus.PENDING || l.status === LOIStatus.SENT)
      .reduce((acc, l) => acc + l._count, 0);
    const loiSignRate = totalLOIs > 0 ? (signedLOIs / totalLOIs) * 100 : 0;

    return {
      overview: {
        totalMandates,
        activeMandates,
        totalRequirements,
        activeRequirements,
        totalCandidates: candidateStats?.total || 0,
        totalCOEs,
        totalClients,
      },
      mandates: {
        byStatus: mandatesByStatus.reduce(
          (acc, m) => ({ ...acc, [m.status]: m._count }),
          {}
        ),
        recent: recentMandates.map((m) => ({
          id: m.id,
          companyName: m.companyName,
          status: m.status,
          createdAt: m.createdAt.toISOString(),
        })),
      },
      requirements: {
        byStatus: requirementsByStatus.reduce(
          (acc, r) => ({ ...acc, [r.status]: r._count }),
          {}
        ),
        openPositions: totalOpenPositions,
        filledPositions: totalFilledPositions,
        fillRate: Math.round(fillRate * 100) / 100,
      },
      candidates: {
        total: candidateStats?.total || 0,
        byStatus: candidateStats?.byStatus || {},
        byCOE: candidateStats?.byCoe || {},
      },
      lois: {
        total: totalLOIs,
        signed: signedLOIs,
        pending: pendingLOIs,
        signRate: Math.round(loiSignRate * 100) / 100,
      },
    };
  }

  /**
   * Get LOI insights
   */
  async getLOIInsights(): Promise<LOIInsights> {
    const [totalLOIs, loisByStatus, signedLOIs, acknowledgedLOIs] = await Promise.all([
      prisma.lOI.count(),
      prisma.lOI.groupBy({ by: ['status'], _count: true }),
      prisma.lOI.count({ where: { status: LOIStatus.SIGNED } }),
      prisma.lOI.count({ where: { status: LOIStatus.ACKNOWLEDGED } }),
    ]);

    const sentLOIs = loisByStatus
      .filter((l) => l.status === LOIStatus.SENT)
      .reduce((acc, l) => acc + l._count, 0);

    const pendingLOIs = loisByStatus
      .filter((l) => l.status === LOIStatus.PENDING)
      .reduce((acc, l) => acc + l._count, 0);

    const signRate = totalLOIs > 0 ? ((signedLOIs + acknowledgedLOIs) / totalLOIs) * 100 : 0;

    // Get LOIs by requirement
    const loisByRequirement = await prisma.lOI.groupBy({
      by: ['requirementId'],
      _count: true,
      where: { requirementId: { not: null } },
    });

    const requirementIds = loisByRequirement
      .map((l) => l.requirementId)
      .filter((id): id is string => id !== null);

    const requirements = await prisma.requirement.findMany({
      where: { id: { in: requirementIds } },
      select: { id: true, requirementCode: true },
    });

    const requirementMap = new Map(requirements.map((r) => [r.id, r.requirementCode]));

    // Get signed LOIs by requirement
    const signedByRequirement = await prisma.lOI.groupBy({
      by: ['requirementId'],
      _count: true,
      where: {
        requirementId: { in: requirementIds },
        status: { in: [LOIStatus.SIGNED, LOIStatus.ACKNOWLEDGED] },
      },
    });

    const signedMap = new Map(signedByRequirement.map((s) => [s.requirementId, s._count]));

    const byRequirement = loisByRequirement.map((l) => ({
      requirementId: l.requirementId || '',
      requirementCode: requirementMap.get(l.requirementId!) || 'Unknown',
      total: l._count,
      signed: signedMap.get(l.requirementId) || 0,
    }));

    // Get recent activity
    const recentActivity = await prisma.lOI.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        candidateId: true,
        status: true,
        createdAt: true,
      },
    });

    return {
      sent: sentLOIs,
      signed: signedLOIs,
      pending: pendingLOIs,
      acknowledged: acknowledgedLOIs,
      signRate: Math.round(signRate * 100) / 100,
      byRequirement,
      recentActivity: recentActivity.map((l) => ({
        id: l.id,
        candidateId: l.candidateId,
        status: l.status,
        createdAt: l.createdAt.toISOString(),
      })),
    };
  }

  /**
   * Get mandate count by client
   */
  async getMandatesByClient() {
    const mandatesByClient = await prisma.mandate.groupBy({
      by: ['clientId'],
      _count: true,
      where: { status: MandateStatus.ACTIVE },
    });

    const clientIds = mandatesByClient
      .map((m) => m.clientId)
      .filter((id): id is string => id !== null);

    const clients = await prisma.client.findMany({
      where: { id: { in: clientIds } },
      select: { id: true, name: true, shortCode: true },
    });

    const clientMap = new Map(clients.map((c) => [c.id, c]));

    return mandatesByClient.map((m) => ({
      clientId: m.clientId,
      clientName: m.clientId ? clientMap.get(m.clientId)?.name : 'Unknown',
      clientShortCode: m.clientId ? clientMap.get(m.clientId)?.shortCode : 'UNK',
      count: m._count,
    }));
  }

  /**
   * Get requirements by tech stack
   */
  async getRequirementsByTechStack() {
    const requirementsByTech = await prisma.requirement.groupBy({
      by: ['techStack'],
      _count: true,
      where: { status: RequirementStatus.ACTIVE },
    });

    return requirementsByTech.map((r) => ({
      techStack: r.techStack,
      count: r._count,
    }));
  }

  /**
   * Get mapping pipeline summary
   */
  async getMappingPipelineSummary() {
    const [totalMappings, byStatus, withLineItems] = await Promise.all([
      prisma.mapping.count(),
      prisma.mapping.groupBy({ by: ['status'], _count: true }),
      prisma.mapping.count({
        where: { lineItems: { some: {} } },
      }),
    ]);

    return {
      total: totalMappings,
      withCandidates: withLineItems,
      withoutCandidates: totalMappings - withLineItems,
      byStatus: byStatus.reduce(
        (acc, m) => ({ ...acc, [m.status]: m._count }),
        {}
      ),
    };
  }
}

export default new DashboardService();