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
    const { listingId } = body;

    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
    });

    if (!listing || listing.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Listing not found or not active' },
        { status: 404 }
      );
    }

    if (!listing.buyNowPrice) {
      return NextResponse.json(
        { error: 'This listing does not have a buy now price' },
        { status: 400 }
      );
    }

    if (listing.sellerId === session.user.id) {
      return NextResponse.json(
        { error: 'Cannot buy your own listing' },
        { status: 400 }
      );
    }

    const buyer = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!buyer || buyer.coins < listing.buyNowPrice) {
      return NextResponse.json(
        { error: 'Insufficient coins' },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: session.user.id },
        data: { coins: { decrement: listing.buyNowPrice! } },
      });

      await tx.user.update({
        where: { id: listing.sellerId },
        data: { coins: { increment: listing.buyNowPrice! } },
      });

      const newUserCard = await tx.userCard.create({
        data: {
          userId: session.user.id,
          playerCardId: listing.playerCardId,
        },
        include: {
          playerCard: true,
        },
      });

      await tx.listing.update({
        where: { id: listingId },
        data: { status: 'SOLD' },
      });

      await tx.transaction.create({
        data: {
          userId: session.user.id,
          type: 'CARD_PURCHASE',
          amount: -listing.buyNowPrice!,
          listingId,
          description: `Bought card from marketplace`,
        },
      });

      await tx.transaction.create({
        data: {
          userId: listing.sellerId,
          type: 'CARD_SALE',
          amount: listing.buyNowPrice!,
          listingId,
          description: `Sold card on marketplace`,
        },
      });

      return newUserCard;
    });

    return NextResponse.json({ card: result });
  } catch (error) {
    console.error('Error buying card:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
