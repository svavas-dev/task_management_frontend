// @/pages/FormBuilder/components/FormMediaModal.tsx

import { useState } from "react";
import { createPortal } from "react-dom";
import { X, Link as LinkIcon, Upload, Image as ImageIcon, Video as VideoIcon } from "lucide-react";
import toast from "react-hot-toast";

interface FormMediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  mediaType: "image" | "video" | "header_image";
  onSelectMedia: (url: string) => void;
}

export default function FormMediaModal({
  isOpen,
  onClose,
  mediaType,
  onSelectMedia,
}: FormMediaModalProps) {
  const [activeTab, setActiveTab] = useState<"url" | "device">("url");
  const [urlInput, setUrlInput] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  if (!isOpen) return null;

  const isVideo = mediaType === "video";
  const title =
    mediaType === "header_image"
      ? "Insert Header Image"
      : isVideo
      ? "Insert Video"
      : "Insert Image";

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) {
      toast.error("Please enter a valid URL");
      return;
    }
    onSelectMedia(urlInput.trim());
    onClose();
    toast.success(`${title} added!`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size exceeds 10MB limit");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setPreviewUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleDeviceConfirm = () => {
    if (!previewUrl) {
      toast.error("Please select a file to upload");
      return;
    }
    onSelectMedia(previewUrl);
    onClose();
    toast.success(`${title} uploaded!`);
  };

  return createPortal(
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-stone-200 overflow-hidden text-stone-800">
        {/* Header */}
        <div className="p-4 border-b border-stone-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isVideo ? (
              <VideoIcon className="w-5 h-5 text-[#673AB7]" />
            ) : (
              <ImageIcon className="w-5 h-5 text-[#673AB7]" />
            )}
            <h2 className="text-base font-bold text-stone-900">{title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-stone-700 rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2 Tabs: "By URL" | "Upload from Device" */}
        <div className="flex border-b border-stone-200 bg-stone-50/50 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("url")}
            className={`flex-1 py-3 border-b-2 flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              activeTab === "url"
                ? "border-[#673AB7] text-[#673AB7] font-bold bg-white"
                : "border-transparent text-stone-600 hover:text-stone-900"
            }`}
          >
            <LinkIcon className="w-4 h-4" />
            <span>By URL</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("device")}
            className={`flex-1 py-3 border-b-2 flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              activeTab === "device"
                ? "border-[#673AB7] text-[#673AB7] font-bold bg-white"
                : "border-transparent text-stone-600 hover:text-stone-900"
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Upload from Device</span>
          </button>
        </div>

        {/* Tab 1: By URL */}
        {activeTab === "url" && (
          <form onSubmit={handleUrlSubmit} className="p-6 space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">
                {isVideo ? "YouTube / Video Embed URL" : "Image URL"}
              </label>
              <input
                type="text"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  setPreviewUrl(e.target.value);
                }}
                placeholder={
                  isVideo
                    ? "https://www.youtube.com/embed/..."
                    : "https://images.unsplash.com/photo-..."
                }
                className="w-full p-2.5 bg-white border border-stone-300 rounded-lg text-xs outline-none focus:border-[#673AB7]"
                autoFocus
              />
            </div>

            {/* URL Live Preview */}
            {previewUrl && (
              <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl space-y-2 text-center">
                <span className="text-[11px] font-bold text-stone-500 block">Preview</span>
                {isVideo ? (
                  <iframe
                    src={
                      previewUrl.includes("watch?v=")
                        ? previewUrl.replace("watch?v=", "embed/")
                        : previewUrl
                    }
                    title="Video Preview"
                    className="w-full aspect-video rounded-lg border-0"
                  />
                ) : (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="max-h-48 mx-auto rounded-lg object-contain border border-stone-200"
                    onError={() => toast.error("Could not load image preview")}
                  />
                )}
              </div>
            )}

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#673AB7] hover:bg-[#5E35B1] text-white text-xs font-bold rounded-lg shadow-2xs cursor-pointer"
              >
                Insert
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Upload from Device */}
        {activeTab === "device" && (
          <div className="p-6 space-y-4">
            <label className="border-2 border-dashed border-stone-300 hover:border-[#673AB7] rounded-xl p-8 flex flex-col items-center justify-center gap-3 bg-stone-50/60 hover:bg-stone-50 cursor-pointer transition-colors">
              <Upload className="w-8 h-8 text-[#673AB7]" />
              <div className="text-center">
                <p className="text-xs font-bold text-stone-800">
                  Click to browse or drag & drop file
                </p>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  {isVideo ? "MP4, WebM up to 10MB" : "PNG, JPG, WebP up to 10MB"}
                </p>
              </div>
              <input
                type="file"
                accept={isVideo ? "video/*" : "image/*"}
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {/* Device File Preview */}
            {previewUrl && (
              <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl space-y-2 text-center">
                <span className="text-[11px] font-bold text-stone-500 block">Selected File</span>
                {isVideo ? (
                  <video src={previewUrl} controls className="max-h-48 mx-auto rounded-lg" />
                ) : (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="max-h-48 mx-auto rounded-lg object-contain border border-stone-200"
                  />
                )}
              </div>
            )}

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeviceConfirm}
                disabled={!previewUrl}
                className="px-5 py-2 bg-[#673AB7] hover:bg-[#5E35B1] disabled:opacity-40 text-white text-xs font-bold rounded-lg shadow-2xs cursor-pointer"
              >
                Upload & Insert
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
