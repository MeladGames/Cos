import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'ACTIVE';

    const listings = await prisma.listing.findMany({
      where: {
        status: status as any,
        endTime: {
          gt: new Date(),
        },
      },
      include: {
        playerCard: true,
        seller: {
          select: {
            id: true,
            name: true,
          },
        },
        bids: {
          orderBy: {
            amount: 'desc',
          },
          take: 1,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ listings });
  } catch (error) {
    console.error('Error fetching listings:', error);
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
    const { userCardId, startPrice, buyNowPrice, duration } = body;

    const userCard = await prisma.userCard.findFirst({
      where: {
        id: userCardId,
        userId: session.user.id,
        isListed: false,
      },
    });

    if (!userCard) {
      return NextResponse.json(
        { error: 'Card not found or already listed' },
        { status: 404 }
      );
    }

    const endTime = new Date();
    endTime.setHours(endTime.getHours() + (duration || 24));

    const listing = await prisma.$transaction(async (tx) => {
      await tx.userCard.update({
        where: { id: userCardId },
        data: { isListed: true },
      });

      return tx.listing.create({
        data: {
          sellerId: session.user.id,
          playerCardId: userCard.playerCardId,
          startPrice,
          currentPrice: startPrice,
          buyNowPrice,
          endTime,
        },
        include: {
          playerCard: true,
        },
      });
    });

    return NextResponse.json({ listing }, { status: 201 });
  } catch (error) {
    console.error('Error creating listing:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
