// @/pages/FormBuilder/components/FormFolderModal.tsx

import { useState } from "react";
import { createPortal } from "react-dom";
import { Folder, FolderPlus, X, Check } from "lucide-react";
import toast from "react-hot-toast";

interface FormFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  formTitle: string;
  currentFolder?: string;
  onSelectFolder: (folderName: string) => void;
}

export default function FormFolderModal({
  isOpen,
  onClose,
  formTitle,
  currentFolder = "My Drive",
  onSelectFolder,
}: FormFolderModalProps) {
  const [folders, setFolders] = useState<string[]>([
    "My Drive",
    "Quizzes & Assignments",
    "Customer Feedback",
    "Workplace Surveys",
  ]);
  const [selectedFolder, setSelectedFolder] = useState<string>(currentFolder);
  const [newFolderName, setNewFolderName] = useState("");
  const [creatingFolder, setCreatingFolder] = useState(false);

  if (!isOpen) return null;

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    if (folders.includes(newFolderName.trim())) {
      toast.error("Folder already exists");
      return;
    }
    setFolders([...folders, newFolderName.trim()]);
    setSelectedFolder(newFolderName.trim());
    setNewFolderName("");
    setCreatingFolder(false);
    toast.success("Folder created");
  };

  return createPortal(
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-stone-200 overflow-hidden text-stone-800">
        {/* Header */}
        <div className="p-4 border-b border-stone-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Folder className="w-5 h-5 text-amber-500 fill-amber-400" />
            <h2 className="text-sm font-bold text-stone-900">Move to folder</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-stone-700 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          <p className="text-xs text-stone-500">
            Select a folder for <span className="font-semibold text-stone-800">'{formTitle}'</span>
          </p>

          <div className="max-h-48 overflow-y-auto space-y-1 pr-1 border border-stone-200 rounded-xl p-2 bg-stone-50">
            {folders.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setSelectedFolder(f)}
                className={`w-full p-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                  selectedFolder === f
                    ? "bg-[#673AB7] text-white"
                    : "hover:bg-stone-200/60 text-stone-700"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Folder className={`w-4 h-4 ${selectedFolder === f ? "text-white" : "text-amber-500"}`} />
                  <span>{f}</span>
                </div>
                {selectedFolder === f && <Check className="w-4 h-4" />}
              </button>
            ))}
          </div>

          {/* New folder creation */}
          {creatingFolder ? (
            <form onSubmit={handleCreateFolder} className="flex gap-2">
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Folder name..."
                className="flex-1 p-1.5 bg-white border border-stone-300 rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#673AB7]"
                autoFocus
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-[#673AB7] text-white text-xs font-bold rounded-lg cursor-pointer"
              >
                Create
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setCreatingFolder(true)}
              className="text-xs font-bold text-[#673AB7] hover:underline flex items-center gap-1.5 cursor-pointer pt-1"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Create new folder</span>
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 border-t border-stone-100 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectFolder(selectedFolder);
              onClose();
              toast.success(`Form moved to ${selectedFolder}`);
            }}
            className="px-4 py-1.5 bg-[#673AB7] hover:bg-[#5E35B1] text-white text-xs font-bold rounded-lg shadow-2xs cursor-pointer"
          >
            Move here
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
