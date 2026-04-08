// components/UserProfileModal.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { X, Mail, MapPin, Github, Linkedin, Globe, UserPlus } from 'lucide-react';
import { colors } from '../constants/colors';
import { SearchUser } from '../types';
import { generateAvatarColor, getInitials } from '../utils/helpers';

interface UserProfileModalProps {
  user: SearchUser | null;
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (user: SearchUser) => void;
  showSelectButton?: boolean;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  user, isOpen, onClose, onSelect, showSelectButton = false
}) => {
  if (!isOpen || !user) return null;

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60]" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }} transition={{ type: "spring", duration: 0.3 }}
        className="fixed inset-0 flex items-center justify-center z-[60] p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          style={{ border: `1px solid ${colors.border}` }}>
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center" style={{ borderColor: colors.divider }}>
            <h3 className="text-lg font-bold" style={{ color: colors.textPrimary }}>User Profile</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} style={{ color: colors.textSecondary }} /></button>
          </div>

          <div className="p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-20 h-20 rounded-xl flex items-center justify-center text-white font-bold text-2xl"
                style={{ backgroundColor: generateAvatarColor(user.fullName || user.username) }}>
                {getInitials(user.fullName || user.username)}</div>
              <div className="flex-1"><h4 className="text-xl font-bold" style={{ color: colors.textPrimary }}>{user.fullName || user.username}</h4>
                <p className="text-sm mt-1" style={{ color: colors.textSecondary }}><span className="px-2 py-0.5 rounded" style={{ backgroundColor: colors.highlight }}>@{user.username}</span></p></div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="flex items-center gap-2 p-3 rounded-lg" style={{ backgroundColor: colors.background }}>
                <Mail size={14} style={{ color: colors.textTertiary }} /><span className="text-sm" style={{ color: colors.textSecondary }}>{user.email}</span></div>
              {user.location && <div className="flex items-center gap-2 p-3 rounded-lg" style={{ backgroundColor: colors.background }}>
                <MapPin size={14} style={{ color: colors.textTertiary }} /><span className="text-sm" style={{ color: colors.textSecondary }}>{user.location}</span></div>}
            </div>

            {user.bio && (<div className="mb-6"><h5 className="text-sm font-medium mb-2" style={{ color: colors.textTertiary }}>About</h5>
              <p className="text-sm p-4 rounded-lg" style={{ backgroundColor: colors.background, color: colors.textSecondary }}>{user.bio}</p></div>)}

            {user.skills && user.skills.length > 0 && (<div className="mb-6"><h5 className="text-sm font-medium mb-2" style={{ color: colors.textTertiary }}>Skills</h5>
              <div className="flex flex-wrap gap-2">{user.skills.map((skill, idx) => (
                <span key={idx} className="px-3 py-1.5 text-xs rounded-lg" style={{ backgroundColor: colors.highlight, color: colors.textSecondary }}>{skill}</span>
              ))}</div></div>)}

            {(user.github || user.linkedin || user.portfolio) && (<div className="mb-6"><h5 className="text-sm font-medium mb-2" style={{ color: colors.textTertiary }}>Links</h5>
              <div className="space-y-2">
                {user.github && <a href={user.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: colors.background }}>
                  <Github size={14} style={{ color: colors.textTertiary }} /><span className="text-sm" style={{ color: colors.textSecondary }}>GitHub</span></a>}
                {user.linkedin && <a href={user.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: colors.background }}>
                  <Linkedin size={14} style={{ color: colors.textTertiary }} /><span className="text-sm" style={{ color: colors.textSecondary }}>LinkedIn</span></a>}
                {user.portfolio && <a href={user.portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: colors.background }}>
                  <Globe size={14} style={{ color: colors.textTertiary }} /><span className="text-sm" style={{ color: colors.textSecondary }}>Portfolio</span></a>}
              </div></div>)}

            {showSelectButton && onSelect && (<button onClick={() => { onSelect(user); onClose(); }}
              className="w-full px-4 py-3 rounded-xl text-sm font-medium text-white transition-all flex items-center justify-center gap-2"
              style={{ background: colors.gradientPrimary }}><UserPlus size={16} /> Select User</button>)}
          </div>
        </div>
      </motion.div>
    </>
  );
};