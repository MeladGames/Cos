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

    const squads = await prisma.squad.findMany({
      where: {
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
          orderBy: {
            slotNumber: 'asc',
          },
        },
      },
    });

    return NextResponse.json({ squads });
  } catch (error) {
    console.error('Error fetching squads:', error);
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
    const { name, formation } = body;

    const formationMap: { [key: string]: string[] } = {
      '4-3-3': ['GK', 'LB', 'CB', 'CB', 'RB', 'CM', 'CM', 'CM', 'LW', 'ST', 'RW'],
      '4-4-2': ['GK', 'LB', 'CB', 'CB', 'RB', 'LM', 'CM', 'CM', 'RM', 'ST', 'ST'],
      '3-5-2': ['GK', 'CB', 'CB', 'CB', 'LM', 'CDM', 'CM', 'CDM', 'RM', 'ST', 'ST'],
      '4-2-3-1': ['GK', 'LB', 'CB', 'CB', 'RB', 'CDM', 'CDM', 'CAM', 'CAM', 'CAM', 'ST'],
    };

    const positions = formationMap[formation] || formationMap['4-3-3'];

    const squad = await prisma.squad.create({
      data: {
        userId: session.user.id,
        name,
        formation,
        slots: {
          create: positions.map((position, index) => ({
            position,
            slotNumber: index + 1,
          })),
        },
      },
      include: {
        slots: {
          orderBy: {
            slotNumber: 'asc',
          },
        },
      },
    });

    return NextResponse.json({ squad }, { status: 201 });
  } catch (error) {
    console.error('Error creating squad:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
