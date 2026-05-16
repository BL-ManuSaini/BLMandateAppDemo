const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Create COEs
  const coe1 = await prisma.cOE.create({
    data: {
      id: uuidv4(),
      name: 'COE Bangalore',
      location: 'Bangalore, Karnataka',
      spoc: 'Rajesh Kumar',
      studentsCount: 500,
    },
  });

  const coe2 = await prisma.cOE.create({
    data: {
      id: uuidv4(),
      name: 'COE Hyderabad',
      location: 'Hyderabad, Telangana',
      spoc: 'Priya Sharma',
      studentsCount: 350,
    },
  });

  const coe3 = await prisma.cOE.create({
    data: {
      id: uuidv4(),
      name: 'COE Chennai',
      location: 'Chennai, Tamil Nadu',
      spoc: 'Arun Prakash',
      studentsCount: 400,
    },
  });

  console.log('Created COEs:', { coe1: coe1.id, coe2: coe2.id, coe3: coe3.id });

  // Create Users
  const passwordHash = await bcrypt.hash('Password123!', 10);

  const misManager = await prisma.user.create({
    data: {
      id: uuidv4(),
      name: 'Admin User',
      email: 'admin@bluprint.ai',
      passwordHash,
      role: 'MIS_MANAGER',
      status: 'active',
    },
  });

  const accountManager = await prisma.user.create({
    data: {
      id: uuidv4(),
      name: 'Account Manager',
      email: 'account@bluprint.ai',
      passwordHash,
      role: 'ACCOUNT_MANAGER',
      status: 'active',
    },
  });

  const coeLabHead = await prisma.user.create({
    data: {
      id: uuidv4(),
      name: 'COE Lab Head',
      email: 'labhead@bluprint.ai',
      passwordHash,
      role: 'COE_LAB_HEAD',
      status: 'active',
    },
  });

  const coeCoordinator = await prisma.user.create({
    data: {
      id: uuidv4(),
      name: 'COE Coordinator',
      email: 'coordinator@bluprint.ai',
      passwordHash,
      role: 'COE_COORDINATOR',
      status: 'active',
    },
  });

  const headOfEng = await prisma.user.create({
    data: {
      id: uuidv4(),
      name: 'Head of Engineering',
      email: 'headeng@bluprint.ai',
      passwordHash,
      role: 'HEAD_OF_ENGINEERING',
      status: 'active',
    },
  });

  console.log('Created Users:', {
    misManager: misManager.id,
    accountManager: accountManager.id,
    coeLabHead: coeLabHead.id,
    coeCoordinator: coeCoordinator.id,
    headOfEng: headOfEng.id,
  });

  // Create User COE Scopes
  await prisma.userCOEScope.create({
    data: { userId: coeLabHead.id, coeId: coe1.id },
  });

  await prisma.userCOEScope.create({
    data: { userId: coeCoordinator.id, coeId: coe1.id },
  });

  // Create Clients
  const client1 = await prisma.client.create({
    data: {
      id: uuidv4(),
      name: 'Acme Corporation',
      shortCode: 'ACME',
      accountOwnerId: accountManager.id,
      tags: ['enterprise', 'technology', 'priority'],
      status: 'active',
    },
  });

  const client2 = await prisma.client.create({
    data: {
      id: uuidv4(),
      name: 'Tech Solutions Inc',
      shortCode: 'TECH',
      accountOwnerId: accountManager.id,
      tags: ['mid-market', 'fintech'],
      status: 'active',
    },
  });

  console.log('Created Clients:', { client1: client1.id, client2: client2.id });

  // Create Mandates
  const mandate1 = await prisma.mandate.create({
    data: {
      id: uuidv4(),
      clientId: client1.id,
      companyName: 'Acme Corp',
      shortName: 'ACME',
      mandateType: 'FTE',
      contractRef: 'CON-2024-001',
      startDate: new Date('2024-01-01'),
      onboardingDate: new Date('2024-02-01'),
      locations: ['Bangalore', 'Hyderabad'],
      notes: 'Priority mandate for 2024',
      status: 'active',
      createdBy: misManager.id,
    },
  });

  console.log('Created Mandates:', { mandate1: mandate1.id });

  // Create Requirements
  const req1 = await prisma.requirement.create({
    data: {
      id: uuidv4(),
      mandateId: mandate1.id,
      companyName: 'Acme Corp',
      requirementCode: 'REQ-00001',
      techStack: 'Java, Spring Boot, PostgreSQL',
      intakeType: 'FTE',
      expLevel: 'Fresher',
      location: 'Bangalore',
      onboardingDate: new Date('2024-03-01'),
      openPositions: 20,
      filledPositions: 5,
      status: 'active',
      targetCoeIds: [coe1.id, coe2.id],
    },
  });

  console.log('Created Requirements:', { req1: req1.id });

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });