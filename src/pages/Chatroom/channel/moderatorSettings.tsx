import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '@/stores/chatAppStore';
import { useAuthStore } from '@/stores/chatAuthStore';
import * as api from '@/services/chat.service';
import type { ChannelMember, ChannelRole, ChannelPermissions } from '@/types/chatroom';
import { DEFAULT_ROLE_PERMISSIONS } from '@/types/chatroom';
import {
  Shield, Crown, X, ChevronLeft,
  UserMinus, Copy,
  Loader2, Lock, Users, Ban,
  Info,
  Save
} from 'lucide-react';
import toast from 'react-hot-toast';

type Tab = 'overview' | 'members' | 'roles' | 'permissions' | 'invites' | 'bans';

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
  
  // Local state for channel edits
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
      setMembers(membersData);
      setEditName(channelData.name);
      setEditDesc(channelData.description || '');
    } catch {
      toast.error('Failed to load channel data');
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
      toast.success('Channel updated successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (member: ChannelMember, newRole: ChannelRole) => {
    if (!currentChannel) return;
    try {
      await api.updateMemberRole(currentChannel.id, member.user_id, newRole);
      setMembers(prev => prev.map(m => m.id === member.id ? { ...m, role: newRole } : m));
      toast.success(`Role updated for @${(member as any).user?.username}`);
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to update role');
    }
  };

  const handleKick = async (member: ChannelMember) => {
    if (!currentChannel) return;
    if (!window.confirm(`Are you sure you want to remove @${(member as any).user?.username}?`)) return;
    try {
      await api.removeMember(currentChannel.id, member.user_id);
      setMembers(prev => prev.filter(m => m.id !== member.id));
      toast.success('Member removed');
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to remove member');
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

  const myMembership = members.find(m => m.user_id === user?.id);
  const myRole = myMembership?.role || currentChannel?.role || 'member';
  const isOwner = myRole === 'owner' || currentChannel?.owner_id === user?.id;
  const isAdmin = isOwner || myRole === 'admin';

  if (loading && !currentChannel) {
    return (
      <div className="h-screen flex items-center justify-center bg-surface-950">
        <Loader2 className="w-10 h-10 animate-spin text-brand-500" />
      </div>
    );
  }

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: Info },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'roles', label: 'Roles', icon: Shield },
    { id: 'permissions', label: 'Permissions', icon: Lock },
    { id: 'invites', label: 'Invites', icon: Copy },
    { id: 'bans', label: 'Bans', icon: Ban },
  ];

  return (
    <div className="fixed inset-0 z-[100] bg-surface-950 flex overflow-hidden animate-fade-in">
      {/* Sidebar */}
      <div className="w-[280px] bg-surface-900/50 border-r border-white/5 flex flex-col pt-12 pb-6 px-4 overflow-y-auto custom-scrollbar">
        <div className="px-4 mb-8">
           <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-xl mb-3">
              {currentChannel?.name.charAt(0).toUpperCase()}
           </div>
           <h2 className="text-lg font-black text-white truncate">{currentChannel?.name}</h2>
           <p className="text-[10px] font-bold text-surface-500 uppercase tracking-widest mt-1">Moderator Settings</p>
        </div>

        <div className="space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(`/messages/channel/${channelId}/moderator-settings/${item.id}`)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === item.id 
                  ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20' 
                  : 'text-surface-400 hover:bg-surface-800 hover:text-surface-100'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-auto pt-6 border-t border-white/5 px-2">
           <button 
             onClick={handleBack}
             className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold text-red-400 hover:bg-red-500/10 transition-all"
           >
              <X className="w-4 h-4" />
              Exit Settings
           </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 bg-surface-950 flex flex-col min-w-0">
        <div className="h-16 px-8 border-b border-white/5 flex items-center gap-4 bg-surface-950/50 backdrop-blur-md z-20">
          <button onClick={handleBack} className="p-2 rounded-lg text-surface-400 hover:text-white hover:bg-surface-800 transition-all">
             <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="h-6 w-px bg-white/5 mx-2" />
          <h1 className="heading-lg capitalize">{activeTab}</h1>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar pt-8 pb-20 px-8 md:px-12 lg:px-20 max-w-5xl mx-auto w-full">
           {activeTab === 'overview' && (
             <div className="animate-slide-up space-y-8">
                <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-6">
                   <div>
                      <label className="text-[10px] font-black text-surface-500 uppercase tracking-widest mb-2 block">Channel Name</label>
                      <input 
                        value={editName} 
                        onChange={e => setEditName(e.target.value)}
                        className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-500 transition-all font-bold"
                      />
                   </div>
                   <div>
                      <label className="text-[10px] font-black text-surface-500 uppercase tracking-widest mb-2 block">Channel Description</label>
                      <textarea 
                        value={editDesc} 
                        onChange={e => setEditDesc(e.target.value)}
                        rows={4}
                        className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-500 transition-all resize-none"
                        placeholder="What's this channel about?"
                      />
                   </div>
                   <div className="flex justify-end">
                      <button 
                        onClick={handleSaveChannel}
                        disabled={saving || !editName.trim()}
                        className="btn-primary py-2.5 px-8 flex items-center gap-2"
                      >
                         {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                         Save Changes
                      </button>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="glass-card p-6 rounded-2xl border border-white/5">
                      <h4 className="text-sm font-bold text-white mb-2">Member Count</h4>
                      <div className="flex items-end gap-2">
                         <span className="text-4xl font-black text-brand-400">{members.length}</span>
                         <span className="text-surface-500 font-medium pb-1">Users</span>
                      </div>
                   </div>
                   <div className="glass-card p-6 rounded-2xl border border-white/5">
                      <h4 className="text-sm font-bold text-white mb-2">Channel Type</h4>
                      <div className="flex items-center gap-2">
                         <Lock className="w-5 h-5 text-amber-500" />
                         <span className="text-lg font-bold text-white">Private Community</span>
                      </div>
                   </div>
                </div>
             </div>
           )}

           {activeTab === 'members' && (
             <div className="animate-slide-up space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                   <p className="text-surface-400 text-sm">Manage roles and access for all members in <b>{currentChannel?.name}</b>.</p>
                   <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                      <input 
                        type="text" 
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Search members..."
                        className="pl-9 pr-4 py-2 bg-surface-900 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-brand-500 transition-all w-full md:w-64"
                      />
                   </div>
                </div>

                <div className="space-y-2">
                   {members
                     .filter(m => (m as any).user?.username.toLowerCase().includes(searchQuery.toLowerCase()) || (m as any).user?.display_name.toLowerCase().includes(searchQuery.toLowerCase()))
                     .sort((a, b) => {
                        const roles = ['owner', 'admin', 'moderator', 'co-moderator', 'member', 'guest'];
                        return roles.indexOf(a.role) - roles.indexOf(b.role);
                     })
                     .map((m) => (
                      <div key={m.id} className="flex items-center justify-between p-4 rounded-2xl bg-surface-900/50 border border-white/5 hover:bg-surface-900 transition-all group">
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-12 rounded-full bg-surface-800 border border-white/5 flex items-center justify-center text-white font-bold overflow-hidden shadow-lg">
                              {(m as any).user?.avatar_url ? <img src={(m as any).user.avatar_url} className="w-full h-full object-cover" /> : (m as any).user?.display_name.charAt(0).toUpperCase()}
                           </div>
                           <div>
                              <div className="flex items-center gap-2">
                                 <span className="font-bold text-white">{(m as any).user?.display_name}</span>
                                 <span className="text-xs text-surface-500 font-medium">@{(m as any).user?.username}</span>
                                 {m.role === 'owner' && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                              </div>
                              <p className="text-[10px] font-black uppercase tracking-widest text-surface-500">{m.role}</p>
                           </div>
                        </div>

                        <div className="flex items-center gap-3">
                           {isOwner && m.role !== 'owner' && (
                             <select 
                               value={m.role}
                               onChange={(e) => handleRoleChange(m, e.target.value as ChannelRole)}
                               className="bg-surface-950 border border-white/5 rounded-lg px-3 py-1.5 text-xs text-surface-300 focus:outline-none focus:border-brand-500 transition-all cursor-pointer"
                             >
                                <option value="admin">Admin</option>
                                <option value="moderator">Moderator</option>
                                <option value="co-moderator">Co-Moderator</option>
                                <option value="member">Member</option>
                                <option value="guest">Guest</option>
                             </select>
                           )}
                           {isAdmin && m.role !== 'owner' && m.user_id !== user?.id && (
                             <button 
                               onClick={() => handleKick(m)}
                               className="p-2 text-surface-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                               title="Kick Member"
                             >
                                <UserMinus className="w-5 h-5" />
                             </button>
                           )}
                        </div>
                      </div>
                   ))}
                </div>
             </div>
           )}

           {activeTab === 'roles' && (
             <div className="animate-slide-up space-y-6">
                <p className="text-surface-400 text-sm">Roles allow you to group members and assign specific permissions to them.</p>
                <div className="grid grid-cols-1 gap-4">
                   {Object.keys(rolePermissions).map((role) => (
                     <div key={role} className="glass-card p-6 rounded-2xl border border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                           <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${role === 'owner' ? 'bg-amber-500/10 text-amber-500' : 'bg-brand-500/10 text-brand-500'}`}>
                              <Shield className="w-6 h-6" />
                           </div>
                           <div>
                              <h4 className="font-bold text-white capitalize">{role}</h4>
                              <p className="text-xs text-surface-500">{members.filter(m => m.role === role).length} Members with this role</p>
                           </div>
                        </div>
                        <button 
                          onClick={() => navigate(`/messages/channel/${channelId}/moderator-settings/permissions`)}
                          className="btn-secondary py-1.5 px-4 text-xs"
                        >
                           Edit Permissions
                        </button>
                     </div>
                   ))}
                </div>
             </div>
           )}

           {activeTab === 'permissions' && (
             <div className="animate-slide-up space-y-8">
                <div className="flex items-center justify-between">
                   <p className="text-surface-400 text-sm">Customize what each role can and cannot do within this channel.</p>
                   <button className="btn-primary py-2 px-6 text-sm flex items-center gap-2">
                      <Save className="w-4 h-4" />
                      Save Permissions
                   </button>
                </div>

                <div className="space-y-12">
                   {Object.keys(rolePermissions).filter(r => r !== 'owner').map((role) => (
                     <div key={role} className="glass-card p-0 rounded-2xl border border-white/5 overflow-hidden">
                        <div className="px-6 py-4 bg-surface-900 border-b border-white/5 flex items-center justify-between">
                           <h4 className="font-black text-sm uppercase tracking-widest text-white">{role} Permissions</h4>
                           <span className="text-[10px] font-bold text-surface-500">EXCLUDING OWNER</span>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                           {Object.keys(rolePermissions[role as ChannelRole]).map((perm) => (
                             <div key={perm} className="flex items-center justify-between">
                                <div>
                                   <p className="text-sm font-bold text-surface-200 capitalize">{perm.replace('can_', '').replace(/_/g, ' ')}</p>
                                   <p className="text-[10px] text-surface-500">Allow users with this role to {perm.replace('can_', '').replace(/_/g, ' ')}</p>
                                </div>
                                <Toggle 
                                  enabled={rolePermissions[role as ChannelRole][perm as keyof ChannelPermissions]} 
                                  onChange={() => handleTogglePermission(role as ChannelRole, perm as keyof ChannelPermissions)} 
                                />
                             </div>
                           ))}
                        </div>
                     </div>
                   ))}
                </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (val: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
        enabled ? 'bg-brand-500' : 'bg-surface-700'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          enabled ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

function Search({ className }: { className?: string }) {
   return (
      <svg className={className} width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
         <path d="M7.33333 12.6667C10.2789 12.6667 12.6667 10.2789 12.6667 7.33333C12.6667 4.38781 10.2789 2 7.33333 2C4.38781 2 2 4.38781 2 7.33333C2 10.2789 4.38781 12.6667 7.33333 12.6667Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
         <path d="M14 14L11.1 11.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
   );
}
