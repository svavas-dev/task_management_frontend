// @/pages/FormBuilder/components/FormFolderModal.tsx

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Folder, FolderPlus, X, Check } from "lucide-react";
import toast from "react-hot-toast";
import { getMyProjects } from "@/services/pis.service";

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
  currentFolder = "",
  onSelectFolder,
}: FormFolderModalProps) {
  const [folders, setFolders] = useState<string[]>(["None (No Folder)"]);
  const [selectedFolder, setSelectedFolder] = useState<string>(currentFolder || "None (No Folder)");
  const [newFolderName, setNewFolderName] = useState("");
  const [creatingFolder, setCreatingFolder] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const loadFolders = async () => {
      let storedFolders: string[] = [];
      try {
        storedFolders = JSON.parse(localStorage.getItem("form_folders") || "[]");
      } catch (e) {
        storedFolders = [];
      }

      let projectFolders: string[] = [];
      try {
        const res = await getMyProjects();
        const rawProjects = res?.data?.data || res?.data || [];
        if (Array.isArray(rawProjects)) {
          projectFolders = rawProjects
            .map((p: any) => p.projectTitle || p.title)
            .filter(Boolean);
        }
      } catch (e) {
        console.warn("Could not fetch project folders:", e);
      }

      const combined = Array.from(
        new Set(["None (No Folder)", ...storedFolders, ...projectFolders])
      );
      setFolders(combined);
    };

    loadFolders();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    const name = newFolderName.trim();
    if (folders.includes(name)) {
      toast.error("Folder already exists");
      return;
    }
    const updated = [...folders, name];
    setFolders(updated);
    try {
      const stored = JSON.parse(localStorage.getItem("form_folders") || "[]");
      if (!stored.includes(name)) {
        stored.push(name);
        localStorage.setItem("form_folders", JSON.stringify(stored));
      }
    } catch (err) {}
    setSelectedFolder(name);
    setNewFolderName("");
    setCreatingFolder(false);
    toast.success("Folder created");
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[999999] bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-stone-200 overflow-hidden text-stone-800"
        onClick={(e) => e.stopPropagation()}
      >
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
