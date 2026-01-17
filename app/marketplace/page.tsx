'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NavBar } from '@/components/nav-bar';

export default function MarketplacePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      loadListings();
    }
  }, [session]);

  const loadListings = () => {
    fetch('/api/marketplace/listings')
      .then((r) => r.json())
      .then((data) => setListings(data.listings || []));
  };

  const handleBuyNow = async (listingId: string) => {
    setLoading(true);

    try {
      const res = await fetch('/api/marketplace/buy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ listingId }),
      });

      const data = await res.json();

      if (res.ok) {
        alert('Card purchased successfully!');
        loadListings();
      } else {
        alert(data.error || 'Failed to purchase card');
      }
    } catch (error) {
      alert('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getRarityColor = (rarity: string) => {
    const colors: { [key: string]: string } = {
      COMMON: 'border-gray-400',
      RARE: 'border-blue-400',
      SPECIAL: 'border-purple-400',
      INFORM: 'border-red-400',
      ICON: 'border-yellow-400',
      HERO: 'border-pink-400',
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
          <h1 className="text-4xl font-bold text-white mb-2">Marketplace</h1>
          <p className="text-purple-200">Buy and sell player cards</p>
        </div>

        {listings.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-12 border border-purple-500/30 text-center">
            <p className="text-purple-200 text-xl">No listings available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {listings.map((listing) => (
              <div
                key={listing.id}
                className={`bg-white/10 backdrop-blur-lg rounded-lg p-4 border-2 ${getRarityColor(
                  listing.playerCard.rarity
                )}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs px-2 py-1 bg-white/20 rounded text-white">
                    {listing.playerCard.rarity}
                  </span>
                  <span className="text-2xl font-bold text-white">
                    {listing.playerCard.rating}
                  </span>
                </div>
                
                <div className="mb-3">
                  <h3 className="text-xl font-bold text-white">
                    {listing.playerCard.name}
                  </h3>
                  <p className="text-sm text-purple-200">
                    {listing.playerCard.position} • {listing.playerCard.club}
                  </p>
                  <p className="text-xs text-purple-300">
                    Seller: {listing.seller.name || 'Unknown'}
                  </p>
                </div>

                <div className="space-y-2 mb-4">
                  {listing.buyNowPrice && (
                    <div className="flex justify-between text-sm">
                      <span className="text-purple-200">Buy Now:</span>
                      <span className="text-white font-bold">
                        🪙 {listing.buyNowPrice.toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-purple-200">Current Bid:</span>
                    <span className="text-white font-bold">
                      🪙 {listing.currentPrice.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-xs text-purple-300">
                    Ends: {new Date(listing.endTime).toLocaleDateString()}
                  </div>
                </div>

                {listing.buyNowPrice && (
                  <button
                    onClick={() => handleBuyNow(listing.id)}
                    disabled={loading}
                    className="w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50"
                  >
                    {loading ? 'Processing...' : 'Buy Now'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
