'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export function NavBar() {
  const { data: session } = useSession();
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    if (session) {
      fetch('/api/user/profile')
        .then((res) => res.json())
        .then((data) => setUserProfile(data.user));
    }
  }, [session]);

  return (
    <nav className="bg-white/10 backdrop-blur-lg border-b border-purple-500/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/dashboard" className="text-2xl font-bold text-white">
              FUT Game
            </Link>
            <div className="ml-10 flex items-baseline space-x-4">
              <Link
                href="/dashboard"
                className="text-purple-200 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
              >
                Dashboard
              </Link>
              <Link
                href="/cards"
                className="text-purple-200 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
              >
                My Cards
              </Link>
              <Link
                href="/squads"
                className="text-purple-200 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
              >
                Squads
              </Link>
              <Link
                href="/marketplace"
                className="text-purple-200 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
              >
                Marketplace
              </Link>
              <Link
                href="/packs"
                className="text-purple-200 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
              >
                Packs
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {userProfile && (
              <>
                <div className="flex items-center space-x-3 text-sm">
                  <div className="bg-yellow-500/20 px-3 py-1 rounded-full border border-yellow-500/50">
                    <span className="text-yellow-300 font-bold">
                      🪙 {userProfile.coins.toLocaleString()}
                    </span>
                  </div>
                  <div className="bg-purple-500/20 px-3 py-1 rounded-full border border-purple-500/50">
                    <span className="text-purple-300 font-bold">
                      💎 {userProfile.premiumCoins.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-purple-200">
                    Level {userProfile.level}
                  </div>
                </div>
              </>
            )}
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="bg-red-500/20 hover:bg-red-500/30 text-red-300 px-4 py-2 rounded-md text-sm font-medium border border-red-500/50"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
