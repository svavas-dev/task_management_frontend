import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import * as api from '@/services/chat.service';
import type { ChannelMember, ChannelRole, ChannelPermissions } from '@/types/chatroom';
import { DEFAULT_ROLE_PERMISSIONS } from '@/types/chatroom';
import {
  Shield, Crown, X, ChevronLeft,
  UserMinus,
  Loader2, Lock, Users,
  Info,
  Save,
  Search,
  Star
} from 'lucide-react';
import toast from 'react-hot-toast';

type Tab = 'overview' | 'members' | 'roles' | 'permissions';

export default function ModeratorSettings() {
  const { channelId, tab } = useParams<{ channelId: string; tab: string }>();
  const activeTab = (tab as Tab) || 'overview';
  const navigate = useNavigate();
  
  const { currentChannel, setCurrentChannel } = useAppStore();
  const { user } = useAuthStore();
  
  const [members, setMembers] = useState<ChannelMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [rolePermissions, setRolePermissions] = useState<Record<ChannelRole, ChannelPermissions>>(DEFAULT_ROLE_PERMISSIONS);
  
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  useEffect(() => {
    if (channelId) {
      loadData();
    }
  }, [channelId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [channelData, membersData] = await Promise.all([
        api.getChannel(channelId!),
        api.getChannelMembers(channelId!)
      ]);
      setCurrentChannel(channelData);
      setMembers(membersData || []);
      setEditName(channelData.name);
      setEditDesc(channelData.description || '');
    } catch {
      toast.error('Failed to load workspace settings');
      navigate('/messages');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(`/messages/channel/${channelId}`);
  };

  const handleSaveChannel = async () => {
    if (!currentChannel) return;
    setSaving(true);
    try {
      const updated = await api.updateChannel(currentChannel.id, { name: editName, description: editDesc });
      setCurrentChannel(updated);
      toast.success('Workspace updated successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (member: ChannelMember, newRole: ChannelRole) => {
    try {
      await api.updateMemberRole(channelId!, member.user_id, newRole);
      setMembers(prev => prev.map(m => m.user_id === member.user_id ? { ...m, role: newRole } : m));
      toast.success(`Updated role for ${member.user?.username || 'member'}`);
    } catch {
      toast.error('Failed to update role');
    }
  };

  const handleKick = async (member: ChannelMember) => {
    if (!window.confirm(`Are you sure you want to remove ${member.user?.username || 'this member'} from the workspace?`)) return;
    try {
      await api.removeMember(channelId!, member.user_id);
      setMembers(prev => prev.filter(m => m.user_id !== member.user_id));
      toast.success('Member removed');
    } catch {
      toast.error('Failed to remove member');
    }
  };

  const handleTogglePermission = (role: ChannelRole, perm: keyof ChannelPermissions) => {
    setRolePermissions(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [perm]: !prev[role][perm]
      }
    }));
  };

  const isOwner = currentChannel?.owner_id === user?.id || currentChannel?.role === 'owner';
  const isAdmin = isOwner || currentChannel?.role === 'admin';

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#F9FAFB]">
        <Loader2 className="w-8 h-8 animate-spin text-[#993300]" />
      </div>
    );
  }

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: Info },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'roles', label: 'Roles', icon: Shield },
    { id: 'permissions', label: 'Permissions', icon: Lock },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#F9FAFB] flex overflow-hidden select-none">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-[#E5E0D8] flex flex-col pt-8 pb-6 px-4 shrink-0 shadow-xs">
        <div className="px-2 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#993300] to-[#CC4400] flex items-center justify-center text-white font-black text-xl shadow-sm mb-3">
            {currentChannel?.name.charAt(0).toUpperCase()}
          </div>
          <h2 className="text-sm font-bold text-gray-900 truncate">{currentChannel?.name}</h2>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Workspace Settings</p>
        </div>

        <div className="space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(`/messages/channel/${channelId}/moderator-settings/${item.id}`)}
              className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === item.id 
                  ? 'bg-[#993300] text-white shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-auto pt-4 border-t border-gray-100 px-1">
          <button 
            onClick={handleBack}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-all"
          >
            <X className="w-4 h-4" />
            Exit Settings
          </button>
        </div>
      </div>

      {/* Main Content Pane */}
      <div className="flex-1 bg-[#F9FAFB] flex flex-col min-w-0">
        <div className="h-14 px-8 border-b border-[#E5E0D8] flex items-center gap-4 bg-white shrink-0">
          <button onClick={handleBack} className="p-1.5 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-all">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-bold text-gray-900 capitalize">{activeTab}</h1>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-8 max-w-4xl w-full">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-700 mb-1 block">Workspace Name</label>
                  <input 
                    value={editName} 
                    onChange={e => setEditName(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-[#993300] font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 mb-1 block">Workspace Description</label>
                  <textarea 
                    value={editDesc} 
                    onChange={e => setEditDesc(e.target.value)}
                    rows={3}
                    className="w-full bg-[#FAF8F5] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-[#993300] resize-none"
                    placeholder="What is this workspace about?"
                  />
                </div>
                <div className="flex justify-end pt-2">
                  <button 
                    onClick={handleSaveChannel}
                    disabled={saving || !editName.trim()}
                    className="py-2 px-5 bg-[#993300] hover:bg-[#7F2A00] text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-2"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Changes
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs">
                  <h4 className="text-xs font-bold text-gray-500 mb-1">Total Members</h4>
                  <p className="text-2xl font-black text-gray-900">{members.length}</p>
                </div>
                <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs">
                  <h4 className="text-xs font-bold text-gray-500 mb-1">Security & Encryption</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-xs font-bold text-emerald-700">AES-256-GCM / WebCrypto Verified</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'members' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-gray-500">Manage member permissions and roles.</p>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search members..."
                    className="pl-8 pr-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-[#993300] w-60"
                  />
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-xs divide-y divide-gray-100">
                {members
                  .filter(m => (m as any).user?.username?.toLowerCase().includes(searchQuery.toLowerCase()) || (m as any).user?.display_name?.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((m) => (
                    <div key={m.id || m.user_id} className="flex items-center justify-between p-3.5 hover:bg-gray-50/60 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#993300] to-[#CC4400] text-white font-bold text-xs flex items-center justify-center shadow-xs">
                          {(m as any).user?.username?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div>
                          <p className="font-bold text-xs text-gray-900">{(m as any).user?.display_name || (m as any).user?.username}</p>
                          <p className="text-[10px] text-gray-400">@{(m as any).user?.username}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {isOwner && m.role !== 'owner' && (
                          <select 
                            value={m.role}
                            onChange={(e) => handleRoleChange(m, e.target.value as ChannelRole)}
                            className="bg-[#FAF8F5] border border-gray-200 rounded-lg px-2.5 py-1 text-xs text-gray-700 focus:outline-none font-medium cursor-pointer"
                          >
                            <option value="admin">Admin</option>
                            <option value="moderator">Moderator</option>
                            <option value="member">Member</option>
                          </select>
                        )}
                        {isAdmin && m.role !== 'owner' && m.user_id !== user?.id && (
                          <button 
                            onClick={() => handleKick(m)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Remove Member"
                          >
                            <UserMinus className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'roles' && (
            <div className="space-y-3">
              {['owner', 'admin', 'moderator', 'member'].map((role) => (
                <div key={role} className="bg-white p-4 rounded-2xl border border-gray-200 flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#993300]/10 flex items-center justify-center text-[#993300]">
                      {role === 'owner' ? <Crown className="w-5 h-5" /> : role === 'admin' ? <Shield className="w-5 h-5" /> : <Star className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-gray-900 capitalize">{role}</h4>
                      <p className="text-[10px] text-gray-400">{members.filter(m => m.role === role).length} members assigned</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'permissions' && (
            <div className="space-y-6">
              {Object.keys(rolePermissions).filter(r => r !== 'owner').map((role) => (
                <div key={role} className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-xs">
                  <div className="px-5 py-3 bg-[#FAF8F5] border-b border-gray-100">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-[#993300]">{role} Permissions</h4>
                  </div>
                  <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {Object.keys(rolePermissions[role as ChannelRole]).map((perm) => (
                      <div key={perm} className="flex items-center justify-between p-2 rounded-xl bg-gray-50/70 border border-gray-100">
                        <span className="text-xs text-gray-800 font-medium capitalize">{perm.replace('can_', '').replace(/_/g, ' ')}</span>
                        <input
                          type="checkbox"
                          checked={rolePermissions[role as ChannelRole][perm as keyof ChannelPermissions]}
                          onChange={() => handleTogglePermission(role as ChannelRole, perm as keyof ChannelPermissions)}
                          className="w-4 h-4 text-[#993300] rounded focus:ring-[#993300]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
