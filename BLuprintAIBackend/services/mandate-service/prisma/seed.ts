import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';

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

  const client3 = await prisma.client.create({
    data: {
      id: uuidv4(),
      name: 'Global Services Ltd',
      shortCode: 'GSL',
      accountOwnerId: accountManager.id,
      tags: ['enterprise', 'consulting'],
      status: 'active',
    },
  });

  console.log('Created Clients:', { client1: client1.id, client2: client2.id, client3: client3.id });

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

  const mandate2 = await prisma.mandate.create({
    data: {
      id: uuidv4(),
      clientId: client2.id,
      companyName: 'Tech Solutions',
      shortName: 'TECH',
      mandateType: 'FTE',
      contractRef: 'CON-2024-002',
      startDate: new Date('2024-03-01'),
      locations: ['Chennai'],
      status: 'active',
      createdBy: misManager.id,
    },
  });

  console.log('Created Mandates:', { mandate1: mandate1.id, mandate2: mandate2.id });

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

  const req2 = await prisma.requirement.create({
    data: {
      id: uuidv4(),
      mandateId: mandate1.id,
      companyName: 'Acme Corp',
      requirementCode: 'REQ-00002',
      techStack: 'React, Node.js, MongoDB',
      intakeType: 'FTE',
      expLevel: 'Mid-Level',
      location: 'Hyderabad',
      openPositions: 10,
      filledPositions: 2,
      status: 'active',
      targetCoeIds: [coe1.id],
    },
  });

  const req3 = await prisma.requirement.create({
    data: {
      id: uuidv4(),
      mandateId: mandate2.id,
      companyName: 'Tech Solutions',
      requirementCode: 'REQ-00003',
      techStack: 'Python, Django, AWS',
      intakeType: 'FTE',
      expLevel: 'Fresher',
      location: 'Chennai',
      openPositions: 15,
      filledPositions: 0,
      status: 'active',
      targetCoeIds: [coe3.id],
    },
  });

  console.log('Created Requirements:', { req1: req1.id, req2: req2.id, req3: req3.id });

  // Create Sample Mappings
  const mapping1 = await prisma.mapping.create({
    data: {
      id: uuidv4(),
      requirementId: req1.id,
      status: 'Draft',
      createdBy: coeLabHead.id,
      currentOwnerRole: 'COE_LAB_HEAD',
      notes: 'Initial mapping for Java positions',
    },
  });

  console.log('Created Mappings:', { mapping1: mapping1.id });

  // Create Sample Notification
  await prisma.notification.create({
    data: {
      id: uuidv4(),
      userId: coeCoordinator.id,
      type: 'MAPPING_SUBMITTED',
      message: 'New mapping has been submitted for review',
      linkTo: '/mappings/' + mapping1.id,
      read: false,
    },
  });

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