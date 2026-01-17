'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <h1 className="text-6xl font-bold text-white mb-4">
          FUT Game
        </h1>
        <p className="text-2xl text-purple-200 mb-8">
          Build Your Ultimate Football Team
        </p>
        
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-purple-500/30">
            <h3 className="text-xl font-bold text-white mb-2">📦 Open Packs</h3>
            <p className="text-purple-200">
              Collect player cards from different rarities and build your dream team
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-purple-500/30">
            <h3 className="text-xl font-bold text-white mb-2">⚽ Build Squads</h3>
            <p className="text-purple-200">
              Create custom squads with various formations and strategies
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-purple-500/30">
            <h3 className="text-xl font-bold text-white mb-2">🏆 Compete</h3>
            <p className="text-purple-200">
              Battle other players in simulated matches and climb the ranks
            </p>
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <Link
            href="/register"
            className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-lg font-bold rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="px-8 py-4 bg-white/10 backdrop-blur-lg text-white text-lg font-bold rounded-lg border border-purple-500/30 hover:bg-white/20 transition-all"
          >
            Sign In
          </Link>
        </div>

        <div className="mt-12 grid md:grid-cols-2 gap-6 text-left">
          <div className="bg-white/5 backdrop-blur-lg rounded-lg p-6 border border-purple-500/20">
            <h4 className="text-lg font-bold text-purple-300 mb-3">💰 Marketplace</h4>
            <p className="text-purple-200 text-sm">
              Trade cards with other players using coins or real money. Buy low, sell high!
            </p>
          </div>
          
          <div className="bg-white/5 backdrop-blur-lg rounded-lg p-6 border border-purple-500/20">
            <h4 className="text-lg font-bold text-purple-300 mb-3">📈 Progression</h4>
            <p className="text-purple-200 text-sm">
              Level up through seasons, earn rewards, and unlock exclusive content
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
