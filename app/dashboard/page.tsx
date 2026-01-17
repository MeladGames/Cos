'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NavBar } from '@/components/nav-bar';
import Link from 'next/link';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [recentMatches, setRecentMatches] = useState<any[]>([]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      Promise.all([
        fetch('/api/user/profile').then((r) => r.json()),
        fetch('/api/cards/user').then((r) => r.json()),
        fetch('/api/matches').then((r) => r.json()),
        fetch('/api/squads').then((r) => r.json()),
      ]).then(([profile, cards, matches, squads]) => {
        setStats({
          profile: profile.user,
          totalCards: cards.cards?.length || 0,
          totalMatches: matches.matches?.length || 0,
          totalSquads: squads.squads?.length || 0,
        });
        setRecentMatches(matches.matches?.slice(0, 5) || []);
      });
    }
  }, [session]);

  if (status === 'loading' || !stats) {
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
          <h1 className="text-4xl font-bold text-white mb-2">
            Welcome back, {stats.profile.name || 'Player'}!
          </h1>
          <p className="text-purple-200">
            Ready to build your ultimate team?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-purple-500/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-sm">Total Cards</p>
                <p className="text-3xl font-bold text-white">{stats.totalCards}</p>
              </div>
              <div className="text-4xl">🎴</div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-purple-500/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-sm">Squads</p>
                <p className="text-3xl font-bold text-white">{stats.totalSquads}</p>
              </div>
              <div className="text-4xl">⚽</div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-purple-500/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-sm">Matches Played</p>
                <p className="text-3xl font-bold text-white">{stats.totalMatches}</p>
              </div>
              <div className="text-4xl">🏆</div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-purple-500/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-sm">Experience</p>
                <p className="text-3xl font-bold text-white">{stats.profile.experience}</p>
              </div>
              <div className="text-4xl">📈</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-purple-500/30">
            <h2 className="text-2xl font-bold text-white mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link
                href="/packs"
                className="block w-full px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all text-center"
              >
                📦 Open Packs
              </Link>
              <Link
                href="/squads"
                className="block w-full px-4 py-3 bg-white/10 text-white font-bold rounded-lg border border-purple-500/30 hover:bg-white/20 transition-all text-center"
              >
                ⚽ Build Squad
              </Link>
              <Link
                href="/marketplace"
                className="block w-full px-4 py-3 bg-white/10 text-white font-bold rounded-lg border border-purple-500/30 hover:bg-white/20 transition-all text-center"
              >
                💰 Visit Marketplace
              </Link>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-purple-500/30">
            <h2 className="text-2xl font-bold text-white mb-4">Recent Matches</h2>
            {recentMatches.length === 0 ? (
              <p className="text-purple-200 text-center py-8">No matches played yet</p>
            ) : (
              <div className="space-y-3">
                {recentMatches.map((match: any) => (
                  <div
                    key={match.id}
                    className="bg-white/5 rounded-lg p-3 border border-purple-500/20"
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-sm">
                        <span className="text-white font-bold">
                          {match.homeUser.name}
                        </span>
                        <span className="text-purple-200 mx-2">vs</span>
                        <span className="text-white font-bold">
                          {match.awayUser.name}
                        </span>
                      </div>
                      <div className="text-white font-bold">
                        {match.homeScore} - {match.awayScore}
                      </div>
                    </div>
                    <div className="text-xs text-purple-300 mt-1">
                      {match.status}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
