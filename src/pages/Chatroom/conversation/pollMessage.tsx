import type { Poll } from '@/types/chatroom';
import { useAuthStore } from '@/stores/chatAuthStore';
import { useState } from 'react';
import * as api from '@/services/chat.service';
import { Check, BarChart2 } from 'lucide-react';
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
    <div className="mt-2 bg-white border border-gray-200 rounded-2xl p-4 max-w-sm shadow-xs">
      <div className="flex items-center gap-2 mb-3">
        <div className="p-1.5 bg-[#993300]/10 rounded-lg text-[#993300]">
          <BarChart2 className="w-4 h-4" />
        </div>
        <h4 className="font-bold text-gray-900 text-xs">{poll.question}</h4>
      </div>

      <div className="space-y-2">
        {poll.options.map((option) => {
          const voteCount = option.votes?.length || 0;
          const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
          const isVoted = option.votes?.some(v => v.user_id === user?.id);

          return (
            <button
              key={option.id}
              onClick={() => handleVote(option.id)}
              disabled={loading}
              className={`w-full relative rounded-xl border p-2.5 transition-all text-left group overflow-hidden ${
                isVoted 
                  ? 'border-[#993300] bg-[#993300]/5' 
                  : 'border-gray-200 hover:border-gray-300 bg-gray-50/70 hover:bg-gray-100/70'
              }`}
            >
              {/* Progress bar background */}
              <div 
                className={`absolute inset-0 transition-all duration-500 opacity-20 ${
                  isVoted ? 'bg-[#993300]' : 'bg-gray-300'
                }`}
                style={{ width: `${percentage}%` }}
              />

              <div className="relative flex items-center justify-between text-xs font-medium z-10">
                <div className="flex items-center gap-2">
                  <span className={isVoted ? 'font-bold text-[#993300]' : 'text-gray-800'}>
                    {option.text}
                  </span>
                  {isVoted && <Check className="w-3.5 h-3.5 text-[#993300]" />}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500 shrink-0">
                  <span className="font-bold">{percentage}%</span>
                  <span>({voteCount})</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-400 font-bold uppercase tracking-wider">
        <span>{totalVotes} total vote{totalVotes === 1 ? '' : 's'}</span>
        {poll.allow_multiple && <span>Multiple choices</span>}
      </div>
    </div>
  );
}
