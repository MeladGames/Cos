import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const squad = await prisma.squad.findFirst({
      where: {
        id: params.id,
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

    if (!squad) {
      return NextResponse.json({ error: 'Squad not found' }, { status: 404 });
    }

    return NextResponse.json({ squad });
  } catch (error) {
    console.error('Error fetching squad:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { slots } = body;

    const squad = await prisma.squad.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!squad) {
      return NextResponse.json({ error: 'Squad not found' }, { status: 404 });
    }

    await prisma.$transaction(
      slots.map((slot: { id: string; userCardId: string | null }) =>
        prisma.squadSlot.update({
          where: { id: slot.id },
          data: { userCardId: slot.userCardId },
        })
      )
    );

    const updatedSquad = await prisma.squad.findUnique({
      where: { id: params.id },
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

    return NextResponse.json({ squad: updatedSquad });
  } catch (error) {
    console.error('Error updating squad:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const squad = await prisma.squad.findFirst({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!squad) {
      return NextResponse.json({ error: 'Squad not found' }, { status: 404 });
    }

    await prisma.squad.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting squad:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
