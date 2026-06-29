import type { Poll } from '@/types/chatroom';
import { useAuthStore } from '@/stores/chatAuthStore';
import { useState } from 'react';
import * as api from '@/services/chat.service';
import { Check, Users } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
  poll: Poll;
}

export default function PollMessage({ poll }: Props) {
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(false);

  // Calculate total votes
  const totalVotes = poll.options.reduce((sum, opt) => sum + (opt.votes?.length || 0), 0);

  const handleVote = async (optionId: string) => {
    if (loading) return;
    try {
      setLoading(true);
      await api.votePoll(poll.id, optionId);
      toast.success('Vote recorded');
    } catch {
      toast.error('Failed to vote');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-2 bg-surface-900/50 border border-white/5 rounded-2xl p-4 max-w-sm">
      <div className="flex items-center gap-2 mb-3">
        <div className="p-1.5 bg-brand-500/10 rounded-lg">
          <Users className="w-4 h-4 text-brand-400" />
        </div>
        <h4 className="font-bold text-white text-sm">{poll.question}</h4>
      </div>

      <div className="space-y-2">
        {poll.options.map((option) => {
          const voteCount = option.votes?.length || 0;
          const percentage = totalVotes > 0 ? (voteCount / totalVotes) * 100 : 0;
          const isVoted = option.votes?.some(v => v.user_id === user?.id);

          return (
            <button
              key={option.id}
              onClick={() => handleVote(option.id)}
              disabled={loading}
              className="w-full relative group"
            >
              <div className="absolute inset-0 bg-surface-800 rounded-xl overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${isVoted ? 'bg-brand-500/20' : 'bg-surface-700/30'}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
              
              <div className="relative px-4 py-2.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className={`font-medium ${isVoted ? 'text-brand-400' : 'text-surface-200'}`}>{option.text}</span>
                  {isVoted && <Check className="w-3 h-3 text-brand-400" />}
                </div>
                <span className="text-xs text-surface-500 font-medium">{voteCount}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-surface-500 font-bold uppercase tracking-widest">
        <span>{totalVotes} total votes</span>
        {poll.allow_multiple && <span>Multiple choices</span>}
      </div>
    </div>
  );
}
