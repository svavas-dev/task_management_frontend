import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { question: string; options: string[]; allow_multiple: boolean }) => void;
}

export default function PollModal({ isOpen, onClose, onSubmit }: Props) {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [allowMultiple, setAllowMultiple] = useState(false);

  if (!isOpen) return null;

  const handleAddOption = () => {
    if (options.length < 10) {
      setOptions([...options, '']);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validOptions = options.filter(o => o.trim() !== '');
    if (!question.trim() || validOptions.length < 2) return;
    onSubmit({ question, options: validOptions, allow_multiple: allowMultiple });
    setQuestion('');
    setOptions(['', '']);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-surface-900 border border-white/10 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
        >
          <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">Create Poll</h3>
            <button onClick={onClose} className="p-2 hover:bg-surface-800 rounded-full text-surface-400 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-surface-500 uppercase tracking-widest">Question</label>
              <input 
                type="text" 
                value={question} 
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What's on your mind?"
                className="w-full bg-surface-800 border border-white/5 rounded-xl px-4 py-3 text-white placeholder-surface-600 focus:outline-none focus:border-brand-500 transition-colors"
                autoFocus
              />
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-surface-500 uppercase tracking-widest">Options</label>
              {options.map((option, idx) => (
                <div key={idx} className="flex gap-2">
                  <input 
                    type="text" 
                    value={option} 
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    placeholder={`Option ${idx + 1}`}
                    className="flex-1 bg-surface-800 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-white placeholder-surface-600 focus:outline-none focus:border-brand-500 transition-colors"
                  />
                  {options.length > 2 && (
                    <button 
                      type="button" 
                      onClick={() => handleRemoveOption(idx)}
                      className="p-2.5 text-surface-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              {options.length < 10 && (
                <button 
                  type="button" 
                  onClick={handleAddOption}
                  className="w-full flex items-center justify-center gap-2 py-2.5 border border-dashed border-white/10 rounded-xl text-surface-500 hover:text-brand-400 hover:border-brand-500/50 transition-all text-sm font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Add Option
                </button>
              )}
            </div>

            <div className="flex items-center justify-between p-4 bg-surface-800/50 rounded-2xl border border-white/5">
              <div>
                <p className="text-sm font-bold text-white">Multiple Answers</p>
                <p className="text-xs text-surface-500">Allow users to select more than one option</p>
              </div>
              <button 
                type="button"
                onClick={() => setAllowMultiple(!allowMultiple)}
                className={`w-12 h-6 rounded-full transition-colors relative ${allowMultiple ? 'bg-brand-500' : 'bg-surface-700'}`}
              >
                <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${allowMultiple ? 'translate-x-6' : 'translate-x-0'}`} />
              </button>
            </div>

            <div className="pt-2">
              <button 
                type="submit" 
                disabled={!question.trim() || options.filter(o => o.trim() !== '').length < 2}
                className="w-full bg-brand-600 hover:bg-brand-500 disabled:opacity-30 text-white font-bold py-4 rounded-2xl shadow-xl shadow-brand-600/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                Create Poll
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
