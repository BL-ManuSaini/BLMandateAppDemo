import { PrismaClient } from '@prisma/client';
import config from './index';

const prisma = new PrismaClient({
  log: config.nodeEnv === 'development'
    ? ['query', 'info', 'warn', 'error']
    : ['error'],
});

// Handle connection events
prisma.$connect()
  .then(() => {
    console.log('✅ PostgreSQL connected successfully');
  })
  .catch((error) => {
    console.error('❌ PostgreSQL connection error:', error);
    process.exit(1);
  });

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  console.log('PostgreSQL connection closed');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  console.log('PostgreSQL connection closed');
  process.exit(0);
});

export default prisma;