import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

function getRandomRarity(): string {
  const rand = Math.random();
  if (rand < 0.02) return 'ICON';
  if (rand < 0.05) return 'HERO';
  if (rand < 0.10) return 'INFORM';
  if (rand < 0.25) return 'SPECIAL';
  if (rand < 0.50) return 'RARE';
  return 'COMMON';
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { packId } = body;

    const pack = await prisma.pack.findUnique({
      where: { id: packId },
    });

    if (!pack) {
      return NextResponse.json({ error: 'Pack not found' }, { status: 404 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (pack.currency === 'COINS' && user.coins < pack.price) {
      return NextResponse.json(
        { error: 'Insufficient coins' },
        { status: 400 }
      );
    }

    if (pack.currency === 'PREMIUM' && user.premiumCoins < pack.price) {
      return NextResponse.json(
        { error: 'Insufficient premium coins' },
        { status: 400 }
      );
    }

    const allCards = await prisma.playerCard.findMany();
    const pulledCards = [];

    for (let i = 0; i < pack.cardCount; i++) {
      const rarity = i < pack.rareCount ? getRandomRarity() : 'COMMON';
      const cardsOfRarity = allCards.filter((c) => c.rarity === rarity);
      
      if (cardsOfRarity.length > 0) {
        const randomCard =
          cardsOfRarity[Math.floor(Math.random() * cardsOfRarity.length)];
        pulledCards.push(randomCard);
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: session.user.id },
        data: {
          coins:
            pack.currency === 'COINS'
              ? { decrement: pack.price }
              : user.coins,
          premiumCoins:
            pack.currency === 'PREMIUM'
              ? { decrement: pack.price }
              : user.premiumCoins,
        },
      });

      await tx.packOpening.create({
        data: {
          userId: session.user.id,
          packId: pack.id,
        },
      });

      const userCards = await Promise.all(
        pulledCards.map((card) =>
          tx.userCard.create({
            data: {
              userId: session.user.id,
              playerCardId: card.id,
            },
            include: {
              playerCard: true,
            },
          })
        )
      );

      await tx.transaction.create({
        data: {
          userId: session.user.id,
          type: 'PACK_PURCHASE',
          amount: -pack.price,
          currency: pack.currency,
          description: `Opened ${pack.name}`,
        },
      });

      return userCards;
    });

    return NextResponse.json({ cards: result });
  } catch (error) {
    console.error('Error opening pack:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
