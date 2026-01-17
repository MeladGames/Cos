'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NavBar } from '@/components/nav-bar';

export default function SquadsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [squads, setSquads] = useState<any[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newSquadName, setNewSquadName] = useState('');
  const [newSquadFormation, setNewSquadFormation] = useState('4-3-3');
  const [selectedSquad, setSelectedSquad] = useState<any>(null);
  const [userCards, setUserCards] = useState<any[]>([]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      loadSquads();
      fetch('/api/cards/user')
        .then((r) => r.json())
        .then((data) => setUserCards(data.cards || []));
    }
  }, [session]);

  const loadSquads = () => {
    fetch('/api/squads')
      .then((r) => r.json())
      .then((data) => setSquads(data.squads || []));
  };

  const handleCreateSquad = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch('/api/squads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newSquadName,
          formation: newSquadFormation,
        }),
      });

      if (res.ok) {
        loadSquads();
        setShowCreate(false);
        setNewSquadName('');
      }
    } catch (error) {
      alert('Failed to create squad');
    }
  };

  const handleDeleteSquad = async (squadId: string) => {
    if (!confirm('Are you sure you want to delete this squad?')) return;

    try {
      const res = await fetch(`/api/squads/${squadId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        loadSquads();
        if (selectedSquad?.id === squadId) {
          setSelectedSquad(null);
        }
      }
    } catch (error) {
      alert('Failed to delete squad');
    }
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
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-white">My Squads</h1>
          <button
            onClick={() => setShowCreate(true)}
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-lg hover:from-purple-600 hover:to-pink-600"
          >
            Create Squad
          </button>
        </div>

        {showCreate && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-slate-800 rounded-lg p-6 max-w-md w-full mx-4 border border-purple-500/30">
              <h2 className="text-2xl font-bold text-white mb-4">Create New Squad</h2>
              <form onSubmit={handleCreateSquad} className="space-y-4">
                <div>
                  <label className="block text-purple-200 mb-2">Squad Name</label>
                  <input
                    type="text"
                    value={newSquadName}
                    onChange={(e) => setNewSquadName(e.target.value)}
                    className="w-full px-4 py-2 bg-white/5 border border-purple-500/30 rounded-lg text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-purple-200 mb-2">Formation</label>
                  <select
                    value={newSquadFormation}
                    onChange={(e) => setNewSquadFormation(e.target.value)}
                    className="w-full px-4 py-2 bg-white/5 border border-purple-500/30 rounded-lg text-white"
                  >
                    <option value="4-3-3">4-3-3</option>
                    <option value="4-4-2">4-4-2</option>
                    <option value="3-5-2">3-5-2</option>
                    <option value="4-2-3-1">4-2-3-1</option>
                  </select>
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-purple-500 text-white font-bold rounded-lg hover:bg-purple-600"
                  >
                    Create
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreate(false)}
                    className="flex-1 px-4 py-2 bg-white/10 text-white font-bold rounded-lg hover:bg-white/20"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {squads.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-lg rounded-lg p-12 border border-purple-500/30 text-center">
            <p className="text-purple-200 text-xl mb-4">No squads yet</p>
            <p className="text-purple-300 mb-6">Create your first squad to get started!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {squads.map((squad) => (
              <div
                key={squad.id}
                className="bg-white/10 backdrop-blur-lg rounded-lg p-6 border border-purple-500/30"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">{squad.name}</h3>
                    <p className="text-purple-200 text-sm">Formation: {squad.formation}</p>
                  </div>
                  {squad.isActive && (
                    <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded">
                      Active
                    </span>
                  )}
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-purple-200">Rating:</span>
                    <span className="text-white font-bold">{squad.rating || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-purple-200">Chemistry:</span>
                    <span className="text-white font-bold">{squad.chemistry || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-purple-200">Players:</span>
                    <span className="text-white font-bold">
                      {squad.slots.filter((s: any) => s.userCard).length}/11
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedSquad(squad)}
                    className="flex-1 px-4 py-2 bg-purple-500 text-white text-sm font-bold rounded-lg hover:bg-purple-600"
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleDeleteSquad(squad.id)}
                    className="px-4 py-2 bg-red-500/20 text-red-300 text-sm font-bold rounded-lg hover:bg-red-500/30"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedSquad && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-slate-800 rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-purple-500/30">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white">{selectedSquad.name}</h2>
                  <p className="text-purple-200">Formation: {selectedSquad.formation}</p>
                </div>
                <button
                  onClick={() => setSelectedSquad(null)}
                  className="text-white hover:text-purple-300 text-2xl"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedSquad.slots.map((slot: any) => (
                  <div
                    key={slot.id}
                    className="bg-white/5 rounded-lg p-4 border border-purple-500/20"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-purple-200 font-bold">{slot.position}</span>
                      <span className="text-purple-300 text-sm">Slot {slot.slotNumber}</span>
                    </div>
                    {slot.userCard ? (
                      <div className="text-white">
                        <div className="font-bold">{slot.userCard.playerCard.name}</div>
                        <div className="text-sm text-purple-200">
                          {slot.userCard.playerCard.rating} OVR
                        </div>
                      </div>
                    ) : (
                      <div className="text-purple-400 text-sm">Empty</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
