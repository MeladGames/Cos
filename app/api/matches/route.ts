import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const matches = await prisma.match.findMany({
      where: {
        OR: [
          { homeUserId: session.user.id },
          { awayUserId: session.user.id },
        ],
      },
      include: {
        homeUser: {
          select: {
            id: true,
            name: true,
          },
        },
        awayUser: {
          select: {
            id: true,
            name: true,
          },
        },
        homeSquad: true,
        awaySquad: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ matches });
  } catch (error) {
    console.error('Error fetching matches:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { squadId } = body;

    const squad = await prisma.squad.findFirst({
      where: {
        id: squadId,
        userId: session.user.id,
      },
      include: {
        slots: {
          include: {
            userCard: {
              include: {
                playerCard: true,
              },
            },
          },
        },
      },
    });

    if (!squad) {
      return NextResponse.json({ error: 'Squad not found' }, { status: 404 });
    }

    const filledSlots = squad.slots.filter((slot) => slot.userCard);
    if (filledSlots.length < 11) {
      return NextResponse.json(
        { error: 'Squad must have 11 players' },
        { status: 400 }
      );
    }

    const otherUsers = await prisma.user.findMany({
      where: {
        id: { not: session.user.id },
      },
      include: {
        squads: {
          where: {
            isActive: true,
          },
          take: 1,
        },
      },
    });

    const opponentsWithSquads = otherUsers.filter(
      (u) => u.squads.length > 0
    );

    if (opponentsWithSquads.length === 0) {
      return NextResponse.json(
        { error: 'No opponents available' },
        { status: 400 }
      );
    }

    const opponent =
      opponentsWithSquads[
        Math.floor(Math.random() * opponentsWithSquads.length)
      ];

    const match = await prisma.match.create({
      data: {
        homeUserId: session.user.id,
        awayUserId: opponent.id,
        homeSquadId: squadId,
        awaySquadId: opponent.squads[0].id,
        status: 'PENDING',
      },
      include: {
        homeUser: {
          select: {
            id: true,
            name: true,
          },
        },
        awayUser: {
          select: {
            id: true,
            name: true,
          },
        },
        homeSquad: true,
        awaySquad: true,
      },
    });

    return NextResponse.json({ match }, { status: 201 });
  } catch (error) {
    console.error('Error creating match:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
