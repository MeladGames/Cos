import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { listingId, amount } = body;

    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
      include: {
        bids: {
          orderBy: {
            amount: 'desc',
          },
          take: 1,
        },
      },
    });

    if (!listing || listing.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Listing not found or not active' },
        { status: 404 }
      );
    }

    if (listing.sellerId === session.user.id) {
      return NextResponse.json(
        { error: 'Cannot bid on your own listing' },
        { status: 400 }
      );
    }

    if (amount <= listing.currentPrice) {
      return NextResponse.json(
        { error: 'Bid must be higher than current price' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user || user.coins < amount) {
      return NextResponse.json(
        { error: 'Insufficient coins' },
        { status: 400 }
      );
    }

    const bid = await prisma.$transaction(async (tx) => {
      await tx.listing.update({
        where: { id: listingId },
        data: { currentPrice: amount },
      });

      return tx.bid.create({
        data: {
          listingId,
          bidderId: session.user.id,
          amount,
        },
      });
    });

    return NextResponse.json({ bid }, { status: 201 });
  } catch (error) {
    console.error('Error placing bid:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
