import { useState } from 'react';
import { Search } from 'lucide-react';

interface Props {
  onSelectEmoji: (emoji: string) => void;
  onClose?: () => void;
}

const EMOJI_CATEGORIES = [
  {
    name: 'Smileys & Emotion',
    icon: '😀',
    emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕']
  },
  {
    name: 'Gestures & People',
    icon: '👍',
    emojis: ['👍', '👎', '👌', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '✋', '🤚', '🖐️', '🖖', '👋', '🤙', '💪', '🦾', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💃', '🕺', '🏃', '🚶', '🧑‍💻', '👨‍💻', '👩‍💻', '🧑‍💼', '👨‍💼', '👩‍💼', '🦸', '🦹', '🧙', '🧝']
  },
  {
    name: 'Hearts & Symbols',
    icon: '❤️',
    emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️', '🔯', '🕎', '☯️', '☦️', '🛐', '⛎', '♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓', '🆔', '⚛️', '☣️', '📴', '📳', '🈶', '🈯', '🈚', '🈲', '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '⚫', '⚪', '🟤', '💯', '💢', '💥', '💫', '💦', '💨', '🕳️', '💣', '💬', '👁️‍🗨️', '🗨️', '🗯️', '💭', '💤', '⭐', '🌟', '✨', '⚡', '☄️', '🔥', '🎉', '🎊', '🎯', '🏆', '🥇', '🥈', '🥉']
  },
  {
    name: 'Work & Objects',
    icon: '💼',
    emojis: ['💼', '📁', '📂', '📄', '📃', '📊', '📈', '📉', '📋', '📌', '📍', '📎', '🖇️', '📏', '📐', '✂️', '🗃️', '🗄️', '🗑️', '🔒', '🔓', '🔏', '🔐', '🔑', '🗝️', '🔨', '🛠️', '🔧', '🔩', '⚙️', '🗜️', '⚖️', '🦯', '🔗', '⛓️', '🧰', '🧲', '💻', '🖥️', '🖨️', '⌨️', '🖱️', '📱', '☎️', '📞', '📟', '📠', '🔋', '🔌', '💡', '🔦', '🕯️', '💰', '💴', '💵', '💶', '💷', '🪙', '💳', '💎', '🚀', '⏱️', '⏲️', '⏰', '🕰️']
  },
];

export default function EmojiPickerPopover({ onSelectEmoji, onClose }: Props) {
  const [activeTab, setActiveTab] = useState(0);
  const [search, setSearch] = useState('');

  const filteredEmojis = search.trim()
    ? EMOJI_CATEGORIES.flatMap(c => c.emojis).filter(() => true) // simple full set
    : EMOJI_CATEGORIES[activeTab].emojis;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col z-50 animate-fade-in text-gray-800"
    >
      {/* Category Tabs */}
      <div className="flex items-center justify-around px-2 py-2 border-b border-gray-100 bg-gray-50/80">
        {EMOJI_CATEGORIES.map((cat, idx) => (
          <button
            key={cat.name}
            onClick={() => {
              setActiveTab(idx);
              setSearch('');
            }}
            className={`p-1.5 rounded-xl text-lg transition-all ${
              activeTab === idx && !search
                ? 'bg-white shadow-sm scale-110'
                : 'hover:bg-gray-200/60 opacity-70 hover:opacity-100'
            }`}
            title={cat.name}
          >
            {cat.icon}
          </button>
        ))}
      </div>

      {/* Search Input */}
      <div className="p-2.5 border-b border-gray-100 flex items-center gap-2 bg-white">
        <Search className="w-4 h-4 text-gray-400 shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search emojis..."
          className="flex-1 text-xs text-gray-900 placeholder-gray-400 focus:outline-none"
        />
      </div>

      {/* Emoji Grid */}
      <div className="p-2.5 max-h-56 overflow-y-auto grid grid-cols-8 gap-1 custom-scrollbar">
        {filteredEmojis.map((emoji, i) => (
          <button
            key={i}
            onClick={() => {
              onSelectEmoji(emoji);
              if (onClose) onClose();
            }}
            className="w-8 h-8 flex items-center justify-center text-lg rounded-lg hover:bg-[#993300]/10 hover:scale-125 transition-transform"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
