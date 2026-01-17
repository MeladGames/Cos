import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

function simulateMatch(homeRating: number, awayRating: number) {
  const homeAdvantage = 5;
  const adjustedHomeRating = homeRating + homeAdvantage;
  
  const totalRating = adjustedHomeRating + awayRating;
  const homeWinChance = adjustedHomeRating / totalRating;
  
  let homeScore = 0;
  let awayScore = 0;
  
  const totalGoals = Math.floor(Math.random() * 6) + 1;
  
  for (let i = 0; i < totalGoals; i++) {
    if (Math.random() < homeWinChance) {
      homeScore++;
    } else {
      awayScore++;
    }
  }
  
  const events = [];
  const totalEvents = homeScore + awayScore;
  
  for (let i = 0; i < totalEvents; i++) {
    const minute = Math.floor(Math.random() * 90) + 1;
    const isHome = i < homeScore;
    
    events.push({
      minute,
      type: 'GOAL',
      teamSide: isHome ? 'HOME' : 'AWAY',
    });
  }
  
  events.sort((a, b) => a.minute - b.minute);
  
  return { homeScore, awayScore, events };
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const match = await prisma.match.findUnique({
      where: { id: params.id },
      include: {
        homeSquad: {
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
        },
        awaySquad: {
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
        },
      },
    });

    if (!match) {
      return NextResponse.json({ error: 'Match not found' }, { status: 404 });
    }

    if (match.homeUserId !== session.user.id && match.awayUserId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (match.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Match already simulated' },
        { status: 400 }
      );
    }

    const homeRating = match.homeSquad.rating || 75;
    const awayRating = match.awaySquad.rating || 75;

    const { homeScore, awayScore, events } = simulateMatch(homeRating, awayRating);

    let winnerId = null;
    if (homeScore > awayScore) winnerId = match.homeUserId;
    if (awayScore > homeScore) winnerId = match.awayUserId;

    const baseReward = 100;
    const winBonus = 50;
    const rewardCoins = winnerId === match.homeUserId ? baseReward + winBonus : baseReward;

    const updatedMatch = await prisma.$transaction(async (tx) => {
      const updated = await tx.match.update({
        where: { id: params.id },
        data: {
          homeScore,
          awayScore,
          winnerId,
          status: 'COMPLETED',
          completedAt: new Date(),
          rewardCoins,
        },
      });

      await Promise.all(
        events.map((event) =>
          tx.matchEvent.create({
            data: {
              matchId: params.id,
              ...event,
            },
          })
        )
      );

      if (winnerId === session.user.id) {
        await tx.user.update({
          where: { id: session.user.id },
          data: {
            coins: { increment: rewardCoins },
            experience: { increment: 50 },
          },
        });

        await tx.transaction.create({
          data: {
            userId: session.user.id,
            type: 'MATCH_REWARD',
            amount: rewardCoins,
            description: 'Match victory reward',
          },
        });
      } else if (winnerId) {
        await tx.user.update({
          where: { id: winnerId },
          data: {
            coins: { increment: rewardCoins },
            experience: { increment: 50 },
          },
        });
      }

      return updated;
    });

    return NextResponse.json({ match: updatedMatch });
  } catch (error) {
    console.error('Error simulating match:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
