import 'dotenv/config';
import { PrismaClient, Rarity } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const samplePlayers = [
  { name: 'Lionel Messi', position: 'RW', nationality: 'Argentina', league: 'MLS', club: 'Inter Miami', rating: 93, pace: 85, shooting: 92, passing: 91, dribbling: 95, defending: 35, physical: 65, rarity: 'ICON' as Rarity },
  { name: 'Cristiano Ronaldo', position: 'ST', nationality: 'Portugal', league: 'Saudi Pro', club: 'Al Nassr', rating: 91, pace: 84, shooting: 93, passing: 82, dribbling: 87, defending: 35, physical: 77, rarity: 'ICON' as Rarity },
  { name: 'Kylian Mbappé', position: 'ST', nationality: 'France', league: 'La Liga', club: 'Real Madrid', rating: 91, pace: 97, shooting: 89, passing: 80, dribbling: 92, defending: 39, physical: 77, rarity: 'HERO' as Rarity },
  { name: 'Erling Haaland', position: 'ST', nationality: 'Norway', league: 'Premier League', club: 'Man City', rating: 91, pace: 89, shooting: 92, passing: 65, dribbling: 80, defending: 45, physical: 88, rarity: 'HERO' as Rarity },
  { name: 'Kevin De Bruyne', position: 'CAM', nationality: 'Belgium', league: 'Premier League', club: 'Man City', rating: 91, pace: 76, shooting: 86, passing: 93, dribbling: 88, defending: 64, physical: 78, rarity: 'INFORM' as Rarity },
  { name: 'Virgil van Dijk', position: 'CB', nationality: 'Netherlands', league: 'Premier League', club: 'Liverpool', rating: 90, pace: 77, shooting: 60, passing: 71, dribbling: 72, defending: 91, physical: 86, rarity: 'INFORM' as Rarity },
  { name: 'Mohamed Salah', position: 'RW', nationality: 'Egypt', league: 'Premier League', club: 'Liverpool', rating: 89, pace: 90, shooting: 87, passing: 81, dribbling: 90, defending: 45, physical: 75, rarity: 'SPECIAL' as Rarity },
  { name: 'Robert Lewandowski', position: 'ST', nationality: 'Poland', league: 'La Liga', club: 'Barcelona', rating: 89, pace: 78, shooting: 91, passing: 79, dribbling: 86, defending: 44, physical: 82, rarity: 'SPECIAL' as Rarity },
  { name: 'Luka Modrić', position: 'CM', nationality: 'Croatia', league: 'La Liga', club: 'Real Madrid', rating: 88, pace: 74, shooting: 76, passing: 89, dribbling: 90, defending: 72, physical: 65, rarity: 'SPECIAL' as Rarity },
  { name: 'Thibaut Courtois', position: 'GK', nationality: 'Belgium', league: 'La Liga', club: 'Real Madrid', rating: 90, pace: 50, shooting: 45, passing: 75, dribbling: 55, defending: 88, physical: 85, rarity: 'RARE' as Rarity },
  { name: 'Alisson Becker', position: 'GK', nationality: 'Brazil', league: 'Premier League', club: 'Liverpool', rating: 89, pace: 51, shooting: 48, passing: 79, dribbling: 60, defending: 90, physical: 83, rarity: 'RARE' as Rarity },
  { name: 'Joshua Kimmich', position: 'CDM', nationality: 'Germany', league: 'Bundesliga', club: 'Bayern Munich', rating: 88, pace: 70, shooting: 70, passing: 86, dribbling: 83, defending: 84, physical: 79, rarity: 'RARE' as Rarity },
  { name: 'Bruno Fernandes', position: 'CAM', nationality: 'Portugal', league: 'Premier League', club: 'Man United', rating: 88, pace: 75, shooting: 85, passing: 89, dribbling: 84, defending: 69, physical: 77, rarity: 'RARE' as Rarity },
  { name: 'Son Heung-min', position: 'LW', nationality: 'South Korea', league: 'Premier League', club: 'Tottenham', rating: 87, pace: 88, shooting: 87, passing: 82, dribbling: 86, defending: 43, physical: 72, rarity: 'RARE' as Rarity },
  { name: 'Bernardo Silva', position: 'CAM', nationality: 'Portugal', league: 'Premier League', club: 'Man City', rating: 88, pace: 80, shooting: 76, passing: 86, dribbling: 91, defending: 59, physical: 73, rarity: 'RARE' as Rarity },
  { name: 'Harry Kane', position: 'ST', nationality: 'England', league: 'Bundesliga', club: 'Bayern Munich', rating: 90, pace: 68, shooting: 91, passing: 83, dribbling: 83, defending: 47, physical: 83, rarity: 'INFORM' as Rarity },
  { name: 'Trent Alexander-Arnold', position: 'RB', nationality: 'England', league: 'Premier League', club: 'Liverpool', rating: 87, pace: 76, shooting: 66, passing: 86, dribbling: 79, defending: 76, physical: 71, rarity: 'RARE' as Rarity },
  { name: 'Rúben Dias', position: 'CB', nationality: 'Portugal', league: 'Premier League', club: 'Man City', rating: 88, pace: 62, shooting: 50, passing: 68, dribbling: 70, defending: 88, physical: 85, rarity: 'RARE' as Rarity },
  { name: 'Casemiro', position: 'CDM', nationality: 'Brazil', league: 'Premier League', club: 'Man United', rating: 87, pace: 62, shooting: 70, passing: 75, dribbling: 72, defending: 86, physical: 88, rarity: 'COMMON' as Rarity },
  { name: 'Pedri', position: 'CM', nationality: 'Spain', league: 'La Liga', club: 'Barcelona', rating: 85, pace: 67, shooting: 69, passing: 84, dribbling: 87, defending: 60, physical: 61, rarity: 'COMMON' as Rarity },
  { name: 'Phil Foden', position: 'LW', nationality: 'England', league: 'Premier League', club: 'Man City', rating: 85, pace: 82, shooting: 80, passing: 83, dribbling: 87, defending: 56, physical: 61, rarity: 'COMMON' as Rarity },
  { name: 'Vinícius Júnior', position: 'LW', nationality: 'Brazil', league: 'La Liga', club: 'Real Madrid', rating: 89, pace: 95, shooting: 83, passing: 78, dribbling: 90, defending: 29, physical: 61, rarity: 'SPECIAL' as Rarity },
  { name: 'Jude Bellingham', position: 'CM', nationality: 'England', league: 'La Liga', club: 'Real Madrid', rating: 87, pace: 75, shooting: 79, passing: 78, dribbling: 83, defending: 78, physical: 78, rarity: 'INFORM' as Rarity },
  { name: 'Bukayo Saka', position: 'RW', nationality: 'England', league: 'Premier League', club: 'Arsenal', rating: 86, pace: 82, shooting: 76, passing: 81, dribbling: 85, defending: 47, physical: 70, rarity: 'COMMON' as Rarity },
  { name: 'Declan Rice', position: 'CDM', nationality: 'England', league: 'Premier League', club: 'Arsenal', rating: 86, pace: 68, shooting: 66, passing: 75, dribbling: 73, defending: 85, physical: 82, rarity: 'COMMON' as Rarity },
];

const samplePacks = [
  {
    name: 'Bronze Pack',
    description: 'Basic pack with 5 cards',
    price: 500,
    currency: 'COINS',
    cardCount: 5,
    rareCount: 0,
  },
  {
    name: 'Silver Pack',
    description: 'Standard pack with 7 cards including 1 rare',
    price: 1000,
    currency: 'COINS',
    cardCount: 7,
    rareCount: 1,
  },
  {
    name: 'Gold Pack',
    description: 'Premium pack with 12 cards including 3 rares',
    price: 2500,
    currency: 'COINS',
    cardCount: 12,
    rareCount: 3,
  },
  {
    name: 'Ultimate Pack',
    description: 'Elite pack with 20 cards including 10 rares',
    price: 100,
    currency: 'PREMIUM',
    cardCount: 20,
    rareCount: 10,
  },
];

async function main() {
  console.log('Seeding database...');

  console.log('Creating player cards...');
  for (const player of samplePlayers) {
    await prisma.playerCard.create({
      data: player,
    });
  }

  console.log('Creating packs...');
  for (const pack of samplePacks) {
    await prisma.pack.create({
      data: pack,
    });
  }

  console.log('Creating current season...');
  const currentDate = new Date();
  const endDate = new Date(currentDate);
  endDate.setMonth(endDate.getMonth() + 3);

  await prisma.season.create({
    data: {
      name: 'Season 1',
      number: 1,
      startDate: currentDate,
      endDate: endDate,
      isActive: true,
    },
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
