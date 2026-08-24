import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, ExternalLink } from 'lucide-react';
import { useAppStore } from '@/stores/chatAppStore';

export default function MediaViewerModal() {
  const { activeImageModal, setActiveImageModal } = useAppStore();

  if (!activeImageModal) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
        {/* Dark Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setActiveImageModal(null)}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative max-w-4xl max-h-[90vh] flex flex-col items-center z-10"
        >
          {/* Action Bar */}
          <div className="w-full flex items-center justify-between pb-3 text-white">
            <span className="text-xs font-semibold text-gray-300 truncate max-w-sm">
              {activeImageModal.filename || 'Image Preview'}
            </span>
            <div className="flex items-center gap-2">
              <a
                href={activeImageModal.url}
                target="_blank"
                rel="noreferrer"
                download={activeImageModal.filename || 'download'}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors flex items-center gap-1.5 text-xs font-medium"
                title="Download / Open Full"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Download</span>
              </a>
              <a
                href={activeImageModal.url}
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Open in new tab"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                onClick={() => setActiveImageModal(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Image */}
          <div className="relative rounded-2xl overflow-hidden bg-black/50 border border-white/10 shadow-2xl max-h-[80vh] flex items-center justify-center">
            <img
              src={activeImageModal.url}
              alt={activeImageModal.filename || 'Preview'}
              className="max-h-[80vh] max-w-full object-contain select-none"
            />
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
