const mongoose = require('mongoose');
const { Candidate, HiringDrive, CFPEnrollment } = require('../src/models');

async function seed() {
  try {
    console.log('Starting seed...');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hiring_drive_db');
    console.log('Connected to MongoDB');

    // Clear existing data
    await Candidate.deleteMany({});
    await HiringDrive.deleteMany({});
    await CFPEnrollment.deleteMany({});

    // COE IDs (should match Mandate Service COEs)
    const coe1Id = '00000000-0000-0000-0000-000000000001';
    const coe2Id = '00000000-0000-0000-0000-000000000002';
    const coe3Id = '00000000-0000-0000-0000-000000000003';

    // Create Hiring Drives
    const drive1 = await HiringDrive.create({
      coeId: coe1Id,
      driveName: 'Campus Drive 2024 - Batch 1',
      date: new Date('2024-06-15'),
      venue: 'Main Campus, Bangalore',
      techCovered: ['Java', 'Python', 'React', 'Node.js'],
      coordinatorId: '00000000-0000-0000-0000-000000000004',
      status: 'completed',
    });

    const drive2 = await HiringDrive.create({
      coeId: coe2Id,
      driveName: 'Campus Drive 2024 - Batch 2',
      date: new Date('2024-07-20'),
      venue: 'Tech Park, Hyderabad',
      techCovered: ['Java', 'Spring Boot', 'AWS'],
      coordinatorId: '00000000-0000-0000-0000-000000000004',
      status: 'completed',
    });

    const drive3 = await HiringDrive.create({
      coeId: coe3Id,
      driveName: 'Campus Drive 2024 - Batch 3',
      date: new Date('2024-08-10'),
      venue: 'Corporate Office, Chennai',
      techCovered: ['Python', 'Django', 'Data Science'],
      coordinatorId: '00000000-0000-0000-0000-000000000004',
      status: 'planned',
    });

    console.log('Created Hiring Drives:', { drive1: drive1._id, drive2: drive2._id, drive3: drive3._id });

    // Create Candidates
    const candidates = [];

    for (let i = 1; i <= 20; i++) {
      const status = i <= 5 ? 'Selected' : i <= 10 ? 'Proposed' : i <= 15 ? 'Mapped' : 'Selected';
      const candidate = await Candidate.create({
        coeId: i <= 10 ? coe1Id : i <= 15 ? coe2Id : coe3Id,
        name: `Candidate ${i}`,
        email: `candidate${i}@example.com`,
        phone: `+123456789${i.toString().padStart(2, '0')}`,
        graduationYear: 2024,
        stream: i % 3 === 0 ? 'Computer Science' : i % 3 === 1 ? 'Information Technology' : 'Electronics',
        skills: i % 2 === 0 ? ['Java', 'Spring Boot', 'PostgreSQL'] : ['Python', 'Django', 'AWS'],
        cgpa: 7 + (i % 3) * 0.5,
        status,
        externalKey: `EXT-${i.toString().padStart(5, '0')}`,
        availabilityDate: new Date('2024-06-01'),
      });
      candidates.push(candidate);
    }

    console.log(`Created ${candidates.length} candidates`);

    // Create CFP Enrollments for selected candidates
    const requirementIds = [
      '00000000-0000-0000-0000-000000000101',
      '00000000-0000-0000-0000-000000000102',
    ];

    for (let i = 0; i < 5; i++) {
      await CFPEnrollment.create({
        candidateId: candidates[i]._id.toString(),
        coeId: candidates[i].coeId,
        requirementId: requirementIds[i % 2],
        startedAt: new Date(),
        status: 'started',
      });
    }

    console.log('Created CFP Enrollments for 5 candidates');

    console.log('Seed completed successfully!');
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

seed();