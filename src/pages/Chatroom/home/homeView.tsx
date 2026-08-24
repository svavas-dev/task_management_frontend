import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/stores/chatAppStore';
import * as api from '@/services/chat.service';
import type { Channel as Workspace } from '@/types/chatroom';
import { Loader2, Plus, Users, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

export default function HomeView() {
  const navigate = useNavigate();
  const { 
    setChannels: setStoreChannels,
    setCurrentChannel, 
    setCurrentGroup, 
    setCurrentConversationId,
    setCreateChannelModalOpen
  } = useAppStore();

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const isFetchingRef = useRef(false);

  useEffect(() => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    fetchWorkspaces();
  }, []);

  const fetchWorkspaces = async () => {
    setLoading(true);
    try {
      const list = await api.getChannels();
      setWorkspaces(list || []);
      setStoreChannels(list || []);
    } catch {
      toast.error('Failed to load workspaces', { id: 'failed-to-load-spaces' });
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  };

  const handleOpenWorkspace = (ws: Workspace) => {
    setCurrentChannel(ws);
    setCurrentGroup(null);
    setCurrentConversationId(null);
    navigate(`/messages/channel/${ws.id}`);
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen bg-[#F9FAFB]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#993300]" />
          <p className="text-xs font-semibold text-gray-500">Loading workspaces...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center min-h-screen bg-[#F9FAFB] p-6 sm:p-12 overflow-y-auto">
      <div className="w-full max-w-5xl flex flex-col items-center justify-center my-auto animate-fade-in">
        {/* Hub Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#993300]/10 text-[#993300] text-xs font-bold mb-3">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Workspace Chat Launchpad</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            Select Your Team Workspace
          </h1>
          <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto leading-relaxed">
            Collaborate in real-time across your project workspaces with channels, announcements, and direct messages.
          </p>
        </div>

        {workspaces.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center text-center p-10 bg-white border border-gray-200 rounded-3xl shadow-sm max-w-md w-full">
            <div className="w-16 h-16 rounded-2xl bg-[#993300]/10 flex items-center justify-center text-[#993300] mb-4">
              <MessageSquare className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-1">No Workspaces Found</h2>
            <p className="text-xs text-gray-500 leading-relaxed mb-6">
              You haven't joined any chat workspaces yet. Create your first workspace to start collaborating.
            </p>
            <button
              onClick={() => setCreateChannelModalOpen(true)}
              className="w-full py-2.5 px-5 bg-[#993300] hover:bg-[#7F2A00] text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Workspace
            </button>
          </div>
        ) : (
          /* Workspace Cards Grid */
          <div className="flex flex-wrap items-center justify-center gap-6 w-full">
            {workspaces.map((ws) => {
              const initial = ws.name.charAt(0).toUpperCase();
              const memberCount = (ws as any).member_count || 1;
              const role = (ws as any).role || 'Member';

              return (
                <div
                  key={ws.id}
                  onClick={() => handleOpenWorkspace(ws)}
                  className="group flex flex-col items-center text-center justify-between p-6 w-60 h-60 bg-white border border-gray-200 hover:border-[#993300] rounded-3xl shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer select-none"
                >
                  {/* Top Initials Badge */}
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#993300] to-[#CC4400] text-white font-black text-xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                    {initial}
                  </div>

                  {/* Workspace Title & Role */}
                  <div className="my-auto px-2 w-full">
                    <h3 className="font-bold text-sm text-gray-900 group-hover:text-[#993300] transition-colors truncate">
                      {ws.name}
                    </h3>
                    <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF8F5] text-[#993300] border border-gray-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span className="uppercase tracking-wider">{role}</span>
                    </div>
                  </div>

                  {/* Card Bottom Meta */}
                  <div className="w-full pt-3 border-t border-gray-100 flex items-center justify-center gap-1.5 text-xs text-gray-400 font-medium">
                    <Users className="w-3.5 h-3.5 text-[#993300]" />
                    <span>{memberCount} {memberCount === 1 ? 'member' : 'members'}</span>
                  </div>
                </div>
              );
            })}

            {/* "+ Create Workspace" Card */}
            <div
              onClick={() => setCreateChannelModalOpen(true)}
              className="group flex flex-col items-center justify-center text-center p-6 w-60 h-60 bg-white/70 border-2 border-dashed border-gray-300 hover:border-[#993300] hover:bg-white rounded-3xl shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-200 cursor-pointer select-none"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#993300]/10 flex items-center justify-center text-[#993300] group-hover:bg-[#993300] group-hover:text-white transition-all mb-3">
                <Plus className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xs text-gray-900 group-hover:text-[#993300] transition-colors">
                New Workspace
              </h3>
              <p className="text-[10px] text-gray-400 mt-0.5">
                Create a chat space
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
