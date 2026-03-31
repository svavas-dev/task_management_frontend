// src/pages/FunctionalMentor/Dashboard/OnboardingFlow/NICTagging.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Tag, 
  Search, 
  Plus, 
  X, 
  CheckCircle2, 
  ChevronRight
} from 'lucide-react';

interface NICTaggingProps {
  colors: any;
  onComplete: (tags: string[]) => void;
}

const NICTagging: React.FC<NICTaggingProps> = ({ colors, onComplete }) => {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const availableTags = [
    "FinTech", "HealthTech", "EdTech", "SaaS", "DeepTech", "AI/ML", 
    "BlockChain", "CleanTech", "PropTech", "Logistics", "ConsumerTech", "AgriTech"
  ];

  const handleToggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else if (selectedTags.length < 5) {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="mb-8 text-center">
         <div className="inline-flex p-3 rounded-2xl mb-4" style={{ backgroundColor: `${colors.desertSaddle}15` }}>
            <Tag className="w-8 h-8 font-bold" style={{ color: colors.desertSaddle }} />
         </div>
         <h2 className="text-2xl font-bold" style={{ color: colors.espresso }}>NIC Industry Tagging</h2>
         <p className="text-sm mt-1" style={{ color: colors.weatheredSaddle }}>Tag your expertise to help us match you with relevant projects.</p>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border space-y-8" style={{ borderColor: `${colors.weatheredSaddle}15` }}>
        
        {/* Selected Tags Display */}
        <div className="space-y-3">
           <div className="flex justify-between items-center">
              <label className="text-xs font-bold uppercase tracking-widest" style={{ color: colors.weatheredSaddle }}>Selected Tags ({selectedTags.length}/5)</label>
              <button 
                onClick={() => setSelectedTags([])}
                className="text-[10px] font-bold hover:underline" style={{ color: colors.desertSaddle }}
              >
                Clear All
              </button>
           </div>
           <div className="flex flex-wrap gap-2 min-h-[40px] p-3 rounded-xl border-2 border-dashed" style={{ borderColor: `${colors.weatheredSaddle}20`, backgroundColor: colors.beige }}>
              {selectedTags.length === 0 ? (
                <p className="text-[10px] italic flex items-center" style={{ color: colors.weatheredSaddle }}>
                   Select up to 5 industry tags...
                </p>
              ) : (
                selectedTags.map(tag => (
                  <motion.span 
                    layoutId={tag}
                    key={tag} 
                    className="px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm flex items-center space-x-2 transition-all hover:scale-105"
                    style={{ backgroundColor: colors.espresso, color: colors.cream }}
                  >
                    <span>{tag}</span>
                    <button onClick={() => handleToggleTag(tag)} className="hover:text-red-300">
                       <X className="w-3.5 h-3.5" />
                    </button>
                  </motion.span>
                ))
              )}
           </div>
        </div>

        {/* Search & Suggestions */}
        <div className="space-y-4">
           <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: colors.weatheredSaddle }} />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search industries (e.g. AI, FinTech)..."
                className="w-full pl-11 pr-4 py-3 rounded-xl border focus:outline-none focus:ring-1"
                style={{ backgroundColor: colors.cream, borderColor: `${colors.weatheredSaddle}10` }}
              />
           </div>

           <div className="flex flex-wrap gap-2">
              {availableTags.filter(t => t.toLowerCase().includes(searchQuery.toLowerCase())).map(tag => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    disabled={isSelected || (selectedTags.length >= 5)}
                    onClick={() => handleToggleTag(tag)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all border-2 ${isSelected ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md hover:scale-105 active:scale-95'}`}
                    style={{ 
                      backgroundColor: isSelected ? `${colors.weatheredSaddle}10` : 'white', 
                      borderColor: isSelected ? colors.weatheredSaddle : `${colors.weatheredSaddle}20`,
                      color: isSelected ? colors.weatheredSaddle : colors.espresso
                    }}
                  >
                    {isSelected ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    <span>{tag}</span>
                  </button>
                );
              })}
           </div>
        </div>

        {/* Completion Button */}
        <div className="pt-6 border-t flex items-center justify-between" style={{ borderColor: `${colors.weatheredSaddle}10` }}>
           <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span className="text-[10px] font-bold" style={{ color: colors.weatheredSaddle }}>Industry Alignment Guaranteed</span>
           </div>
           <button 
             disabled={selectedTags.length === 0}
             onClick={() => onComplete(selectedTags)}
             className="px-10 py-3 rounded-xl font-bold shadow-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50 flex items-center space-x-2"
             style={{ backgroundColor: colors.desertSaddle, color: colors.cream }}
           >
             <span>Finish Onboarding</span>
             <ChevronRight className="w-4 h-4" />
           </button>
        </div>
      </div>
    </div>
  );
};

export default NICTagging;
