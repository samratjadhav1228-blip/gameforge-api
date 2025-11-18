// backend/prisma/seed.js

import { PrismaClient } from '@prisma/client';
import { gamesData } from './games-data.js';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');
  
  // Clear the database tables before seeding (useful for redeployment)
  await prisma.game.deleteMany({});
  
  for (const data of gamesData) {
    // Note: The tags property is automatically handled by Prisma
    const game = await prisma.game.create({
      data: data,
    });
    console.log(`Created game with id: ${game.id} - ${game.title}`);
  }
  
  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });