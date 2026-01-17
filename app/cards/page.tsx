'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NavBar } from '@/components/nav-bar';

export default function CardsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [cards, setCards] = useState<any[]>([]);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetch('/api/cards/user')
        .then((r) => r.json())
        .then((data) => setCards(data.cards || []));
    }
  }, [session]);

  const filteredCards = cards.filter((card) => {
    if (filter === 'ALL') return true;
    return card.playerCard.rarity === filter;
  });

  const getRarityColor = (rarity: string) => {
    const colors: { [key: string]: string } = {
      COMMON: 'border-gray-400 bg-gray-500/20',
      RARE: 'border-blue-400 bg-blue-500/20',
      SPECIAL: 'border-purple-400 bg-purple-500/20',
      INFORM: 'border-red-400 bg-red-500/20',
      ICON: 'border-yellow-400 bg-yellow-500/20',
      HERO: 'border-pink-400 bg-pink-500/20',
    };
    return colors[rarity] || colors.COMMON;
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen">
        <NavBar />
        <div className="flex items-center justify-center h-96">
          <div className="text-white text-2xl">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <NavBar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">My Cards</h1>
          <div className="flex flex-wrap gap-2">
            {['ALL', 'COMMON', 'RARE', 'SPECIAL', 'INFORM', 'ICON', 'HERO'].map((rarity) => (
              <button
                key={rarity}
                onClick={() => setFilter(rarity)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  filter === rarity
                    ? 'bg-purple-500 text-white'
                    : 'bg-white/10 text-purple-200 hover:bg-white/20'
                }`}
              >
                {rarity}
              </button>
            ))}
          </div>
        </div>

        <div className="text-purple-200 mb-4">
          Showing {filteredCards.length} of {cards.length} cards
        </div>

        {filteredCards.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-12 border border-purple-500/30 text-center">
            <p className="text-purple-200 text-xl mb-4">No cards found</p>
            <a
              href="/packs"
              className="inline-block px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-lg hover:from-purple-600 hover:to-pink-600"
            >
              Open Packs
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCards.map((userCard) => (
              <div
                key={userCard.id}
                className={`rounded-lg p-4 border-2 ${getRarityColor(
                  userCard.playerCard.rarity
                )}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs px-2 py-1 bg-white/20 rounded text-white">
                    {userCard.playerCard.rarity}
                  </span>
                  <span className="text-2xl font-bold text-white">
                    {userCard.playerCard.rating}
                  </span>
                </div>
                
                <div className="mb-3">
                  <h3 className="text-xl font-bold text-white">
                    {userCard.playerCard.name}
                  </h3>
                  <p className="text-sm text-purple-200">
                    {userCard.playerCard.position} • {userCard.playerCard.club}
                  </p>
                  <p className="text-xs text-purple-300">
                    {userCard.playerCard.nationality}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="bg-white/10 rounded p-2 text-center">
                    <div className="text-purple-200">PAC</div>
                    <div className="text-white font-bold">{userCard.playerCard.pace}</div>
                  </div>
                  <div className="bg-white/10 rounded p-2 text-center">
                    <div className="text-purple-200">SHO</div>
                    <div className="text-white font-bold">{userCard.playerCard.shooting}</div>
                  </div>
                  <div className="bg-white/10 rounded p-2 text-center">
                    <div className="text-purple-200">PAS</div>
                    <div className="text-white font-bold">{userCard.playerCard.passing}</div>
                  </div>
                  <div className="bg-white/10 rounded p-2 text-center">
                    <div className="text-purple-200">DRI</div>
                    <div className="text-white font-bold">{userCard.playerCard.dribbling}</div>
                  </div>
                  <div className="bg-white/10 rounded p-2 text-center">
                    <div className="text-purple-200">DEF</div>
                    <div className="text-white font-bold">{userCard.playerCard.defending}</div>
                  </div>
                  <div className="bg-white/10 rounded p-2 text-center">
                    <div className="text-purple-200">PHY</div>
                    <div className="text-white font-bold">{userCard.playerCard.physical}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
