import { useState } from 'react';
import { X, Plus, Trash2, BarChart2 } from 'lucide-react';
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
    onSubmit({ question: question.trim(), options: validOptions, allow_multiple: allowMultiple });
    setQuestion('');
    setOptions(['', '']);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-white border border-gray-200 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl z-50 flex flex-col"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#993300]/10 flex items-center justify-center text-[#993300]">
                <BarChart2 className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-gray-900">Create a Poll</h3>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-gray-200/60 rounded-xl text-gray-400 hover:text-gray-700 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Question</label>
              <input 
                type="text" 
                value={question} 
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What would you like to ask the team?"
                className="w-full bg-[#FAF8F5] border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#993300] focus:ring-1 focus:ring-[#993300] transition-colors font-medium"
                autoFocus
              />
            </div>

            <div className="space-y-2.5">
              <label className="text-xs font-bold text-gray-700">Poll Options</label>
              {options.map((option, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <span className="text-xs font-bold text-gray-400 w-4">{idx + 1}.</span>
                  <input 
                    type="text" 
                    value={option} 
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    placeholder={`Option ${idx + 1}`}
                    className="flex-1 bg-[#FAF8F5] border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#993300] transition-colors"
                  />
                  {options.length > 2 && (
                    <button 
                      type="button" 
                      onClick={() => handleRemoveOption(idx)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
              {options.length < 8 && (
                <button 
                  type="button" 
                  onClick={handleAddOption}
                  className="w-full flex items-center justify-center gap-1.5 py-2 border border-dashed border-gray-300 rounded-xl text-gray-500 hover:text-[#993300] hover:border-[#993300] hover:bg-[#993300]/5 transition-all text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Option
                </button>
              )}
            </div>

            <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
              <div>
                <p className="text-xs font-bold text-gray-800">Allow Multiple Choices</p>
                <p className="text-[11px] text-gray-500">Members can vote for multiple options</p>
              </div>
              <button 
                type="button"
                onClick={() => setAllowMultiple(!allowMultiple)}
                className={`w-11 h-6 rounded-full transition-colors relative ${allowMultiple ? 'bg-[#993300]' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${allowMultiple ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>

            <div className="pt-2">
              <button 
                type="submit" 
                disabled={!question.trim() || options.filter(o => o.trim() !== '').length < 2}
                className="w-full bg-[#993300] hover:bg-[#7F2A00] disabled:opacity-40 text-white font-bold py-2.5 rounded-xl shadow-sm transition-all text-xs"
              >
                Launch Poll
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
