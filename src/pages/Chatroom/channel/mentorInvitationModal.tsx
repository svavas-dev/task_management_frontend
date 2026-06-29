import { useState, useEffect } from 'react';
import * as api from '@/services/chat.service';
import type { Group } from '@/types/chatroom';
import { X, Loader2, Check } from 'lucide-react';
import toast from 'react-hot-toast';

interface MentorInvitationModalProps {
  notification: any | null;
  onClose: (resolved: boolean) => void;
}

export default function MentorInvitationModal({ notification, onClose }: MentorInvitationModalProps) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchingGroups, setFetchingGroups] = useState(false);

  useEffect(() => {
    if (!notification) return;

    let payload: any = null;
    try {
      payload = JSON.parse(notification.body || '{}');
    } catch (e) {
      console.error('Failed to parse notification body:', e);
    }

    if (!payload || !payload.workspaceId) return;

    const fetchGroups = async () => {
      setFetchingGroups(true);
      try {
        const list = await api.getGroups(payload.workspaceId);
        setGroups(list);
        // By default, select all available groups
        setSelectedGroupIds(list.map((g) => g.id));
      } catch (err) {
        console.error('Failed to fetch workspace groups:', err);
        toast.error('Could not load channel groups');
      } finally {
        setFetchingGroups(false);
      }
    };

    fetchGroups();
  }, [notification]);

  if (!notification) return null;

  let payload: any = {};
  try {
    payload = JSON.parse(notification.body || '{}');
  } catch (e) {
    // fallback
  }

  const { mentorName, type, workspaceName } = payload;
  const roleName = type === 'mentor' ? 'Mentor' : 'Advisor';

  const toggleGroup = (groupId: string) => {
    setSelectedGroupIds((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId]
    );
  };

  const handleAccept = async () => {
    setLoading(true);
    try {
      await api.acceptMentorInvitation(notification.id, selectedGroupIds);
      toast.success(`${mentorName} added to the selected groups!`);
      onClose(true);
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to add mentor to channels');
    } finally {
      setLoading(false);
    }
  };

  const handleDecline = async () => {
    setLoading(true);
    try {
      await api.declineMentorInvitation(notification.id);
      toast.success('Invitation declined');
      onClose(true);
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to decline invitation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => onClose(false)}>
      <div className="glass-card w-full max-w-md p-6 shadow-2xl animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-surface-100 flex items-center gap-2">
            <span>New {roleName} Invitation</span>
          </h2>
          <button onClick={() => onClose(false)} className="p-1 text-surface-500 hover:text-surface-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-surface-300">
            <strong>{mentorName}</strong> was added as a project <strong>{roleName.toLowerCase()}</strong> for <strong>{workspaceName || 'your project'}</strong>. 
            Would you like to add them to the chatroom workspace and select which groups they should join?
          </p>

          <div>
            <label className="block text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">
              Select Groups
            </label>

            {fetchingGroups ? (
              <div className="flex items-center justify-center py-6 text-surface-400 text-sm gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
                <span>Loading groups...</span>
              </div>
            ) : groups.length === 0 ? (
              <div className="text-center py-4 text-surface-400 text-sm bg-surface-900/50 rounded-lg">
                No active groups found in this channel.
              </div>
            ) : (
              <div className="max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {groups.map((group) => {
                  const isChecked = selectedGroupIds.includes(group.id);
                  return (
                    <div
                      key={group.id}
                      onClick={() => toggleGroup(group.id)}
                      className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                        isChecked
                          ? 'bg-brand-500/10 border-brand-500/40 text-white'
                          : 'bg-surface-900/40 border-surface-800/80 text-surface-300 hover:bg-surface-950/60'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">#{group.name}</span>
                        {group.description && (
                          <span className="text-xs text-surface-400 mt-0.5 line-clamp-1">
                            {group.description}
                          </span>
                        )}
                      </div>
                      <div className={`w-5 h-5 rounded flex items-center justify-center transition-all ${
                        isChecked ? 'bg-brand-500 text-white' : 'border border-surface-700'
                      }`}>
                        {isChecked && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleDecline}
              disabled={loading}
              className="btn-ghost flex-1 py-2.5 text-sm"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={handleAccept}
              disabled={loading || selectedGroupIds.length === 0 || groups.length === 0}
              className="btn-primary flex-1 py-2.5 text-sm flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Add to Groups'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
