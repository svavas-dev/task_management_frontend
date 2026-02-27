import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import ReactDOM from "react-dom";
import { CreateProjectModalProps } from "./types";

const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  teamName,
  setTeamName,
  projectTitle,
  setProjectTitle,
  projectCategory,
  setProjectCategory,
  isCreating,
  handleCreateProjectSubmit,
}) => {
  if (!isOpen) return null;

  // Use createPortal to render directly in document.body
  return ReactDOM.createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(4px)'
          }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            style={{
              backgroundColor: 'white',
              backgroundImage: 'linear-gradient(to bottom right, white, #FAF0E6)',
              borderRadius: '1rem',
              padding: '1.5rem',
              width: '100%',
              maxWidth: '28rem',
              border: '1px solid rgba(139, 69, 19, 0.2)',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              position: 'relative',
              zIndex: 10000
            }}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-[#8B4513]">
                Create New Project
              </h3>
              <button
                onClick={onClose}
                className="p-2 hover:bg-[#8B4513]/10 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-[#8B4513]" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#8B4513] mb-2">
                  Team Name
                </label>
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full px-4 py-3 bg-[#FAF0E6] border border-[#8B4513]/30 rounded-xl focus:ring-2 focus:ring-[#8B4513] focus:border-transparent transition-all"
                  placeholder="Enter your team name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#8B4513] mb-2">
                  Project Title
                </label>
                <input
                  type="text"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  className="w-full px-4 py-3 bg-[#FAF0E6] border border-[#8B4513]/30 rounded-xl focus:ring-2 focus:ring-[#8B4513] focus:border-transparent transition-all"
                  placeholder="What are you building?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#8B4513] mb-2">
                  Project Category
                </label>
                <select
                  value={projectCategory}
                  onChange={(e) => setProjectCategory(e.target.value)}
                  className="w-full px-4 py-3 bg-[#FAF0E6] border border-[#8B4513]/30 rounded-xl focus:ring-2 focus:ring-[#8B4513] focus:border-transparent transition-all"
                  style={{ position: 'relative', zIndex: 10001 }}
                >
                  <option value="">Select category</option>
                  <option value="Software">Software</option>
                  <option value="Hardware">Hardware</option>
                  <option value="IoT">IoT</option>
                  <option value="Hardware+Iot">Hardware + IoT</option>
                  <option value="Software+IoT">Software + IoT</option>
                  <option value="Hardware+Software+Iot">
                    Hardware + Software + IoT
                  </option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-3 bg-[#8B4513]/10 text-[#8B4513] font-medium rounded-xl hover:bg-[#8B4513]/20 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateProjectSubmit}
                disabled={
                  !teamName.trim() ||
                  !projectTitle.trim() ||
                  !projectCategory ||
                  isCreating
                }
                className="flex-1 px-4 py-3 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white font-medium rounded-xl hover:shadow-lg hover:shadow-[#8B4513]/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Project"
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default CreateProjectModal;