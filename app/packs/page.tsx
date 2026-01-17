'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NavBar } from '@/components/nav-bar';

export default function PacksPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [packs, setPacks] = useState<any[]>([]);
  const [opening, setOpening] = useState(false);
  const [pulledCards, setPulledCards] = useState<any[] | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetch('/api/packs')
        .then((r) => r.json())
        .then((data) => setPacks(data.packs || []));
      
      fetch('/api/user/profile')
        .then((r) => r.json())
        .then((data) => setUserProfile(data.user));
    }
  }, [session]);

  const handleOpenPack = async (packId: string) => {
    setOpening(true);
    setPulledCards(null);

    try {
      const res = await fetch('/api/packs/open', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ packId }),
      });

      const data = await res.json();

      if (res.ok) {
        setPulledCards(data.cards);
        fetch('/api/user/profile')
          .then((r) => r.json())
          .then((data) => setUserProfile(data.user));
      } else {
        alert(data.error || 'Failed to open pack');
      }
    } catch (error) {
      alert('An error occurred');
    } finally {
      setOpening(false);
    }
  };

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

  if (pulledCards) {
    return (
      <div className="min-h-screen">
        <NavBar />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-4">Pack Opening!</h1>
            <p className="text-purple-200">Here are your new cards</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
            {pulledCards.map((userCard) => (
              <div
                key={userCard.id}
                className={`rounded-lg p-4 border-2 ${getRarityColor(
                  userCard.playerCard.rarity
                )} animate-pulse`}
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
                  <h3 className="text-lg font-bold text-white">
                    {userCard.playerCard.name}
                  </h3>
                  <p className="text-xs text-purple-200">
                    {userCard.playerCard.position} • {userCard.playerCard.club}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-1 text-xs">
                  <div className="bg-white/10 rounded p-1 text-center">
                    <div className="text-purple-200">PAC</div>
                    <div className="text-white font-bold">{userCard.playerCard.pace}</div>
                  </div>
                  <div className="bg-white/10 rounded p-1 text-center">
                    <div className="text-purple-200">SHO</div>
                    <div className="text-white font-bold">{userCard.playerCard.shooting}</div>
                  </div>
                  <div className="bg-white/10 rounded p-1 text-center">
                    <div className="text-purple-200">PAS</div>
                    <div className="text-white font-bold">{userCard.playerCard.passing}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={() => setPulledCards(null)}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-lg hover:from-purple-600 hover:to-pink-600"
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <NavBar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Card Packs</h1>
          <p className="text-purple-200">Open packs to get new player cards</p>
        </div>

        {packs.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-12 border border-purple-500/30 text-center">
            <p className="text-purple-200 text-xl">No packs available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packs.map((pack) => (
              <div
                key={pack.id}
                className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-purple-500/30"
              >
                <div className="mb-4">
                  <h3 className="text-2xl font-bold text-white mb-2">{pack.name}</h3>
                  <p className="text-purple-200 text-sm">{pack.description}</p>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-purple-200">Cards:</span>
                    <span className="text-white font-bold">{pack.cardCount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-purple-200">Rare Cards:</span>
                    <span className="text-white font-bold">{pack.rareCount}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleOpenPack(pack.id)}
                  disabled={
                    opening ||
                    (pack.currency === 'COINS' && (!userProfile || userProfile.coins < pack.price)) ||
                    (pack.currency === 'PREMIUM' && (!userProfile || userProfile.premiumCoins < pack.price))
                  }
                  className="w-full px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {opening ? 'Opening...' : `Open for ${pack.price} ${pack.currency === 'COINS' ? '🪙' : '💎'}`}
                </button>

                {pack.currency === 'COINS' && userProfile && userProfile.coins < pack.price && (
                  <p className="text-red-400 text-xs mt-2 text-center">Insufficient coins</p>
                )}
                {pack.currency === 'PREMIUM' && userProfile && userProfile.premiumCoins < pack.price && (
                  <p className="text-red-400 text-xs mt-2 text-center">Insufficient premium coins</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
