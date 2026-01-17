import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const position = searchParams.get('position');
    const rarity = searchParams.get('rarity');
    const minRating = searchParams.get('minRating');
    const maxRating = searchParams.get('maxRating');

    const where: any = {};

    if (position) where.position = position;
    if (rarity) where.rarity = rarity;
    if (minRating || maxRating) {
      where.rating = {};
      if (minRating) where.rating.gte = parseInt(minRating);
      if (maxRating) where.rating.lte = parseInt(maxRating);
    }

    const cards = await prisma.playerCard.findMany({
      where,
      orderBy: {
        rating: 'desc',
      },
    });

    return NextResponse.json({ cards });
  } catch (error) {
    console.error('Error fetching cards:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      name,
      position,
      nationality,
      league,
      club,
      rating,
      pace,
      shooting,
      passing,
      dribbling,
      defending,
      physical,
      rarity,
      imageUrl,
    } = body;

    const card = await prisma.playerCard.create({
      data: {
        name,
        position,
        nationality,
        league,
        club,
        rating,
        pace,
        shooting,
        passing,
        dribbling,
        defending,
        physical,
        rarity,
        imageUrl,
      },
    });

    return NextResponse.json({ card }, { status: 201 });
  } catch (error) {
    console.error('Error creating card:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
