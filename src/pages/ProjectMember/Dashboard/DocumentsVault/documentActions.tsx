// @/pages/ProjectMember/Dashboard/DocumentsTab/documentActions.tsx
import React from "react";
import { motion } from "framer-motion";
import { FolderUp, Shield, Lock, FileCheck } from "lucide-react";
import { DocumentActionsProps } from "@/pages/ProjectMember/Dashboard/DocumentsVault/types";

// Premium dashboard colors matching the dashboard index
const colors = {
  primary: "#993300",
  primaryLight: "#CC4400",
  primaryBg: "rgba(153, 51, 0, 0.04)",
  accentWarm: "#F59E0B",
  border: "#E5E7EB",
};

const DocumentActions: React.FC<DocumentActionsProps> = ({
  setShowUploadDocumentModal,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="rounded-3xl p-6 bg-white border border-gray-150 shadow-sm flex flex-col justify-between h-full relative overflow-hidden group"
    >
      {/* Decorative subtle background grid glow */}
      <div className="absolute -right-20 -top-20 w-64 h-64 bg-orange-100/30 rounded-full blur-3xl pointer-events-none z-0" />

      <div className="z-10 flex-grow flex flex-col justify-between">
        {/* Header Section */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-orange-50 flex items-center justify-center text-[#993300] shadow-inner border border-orange-100/40">
              <Shield size={20} className="animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-black text-gray-900 tracking-tight">
                Vault Upload Terminal
              </h3>
              <p className="text-[11px] text-gray-500 font-bold uppercase tracking-wider">
                Asset Ingestion & Security
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[9px] font-black tracking-wider uppercase bg-emerald-50 text-emerald-700 border border-emerald-100">
            Secure Connection
          </span>
        </div>

        {/* Security / Info Indicators */}
        <div className="mb-6 space-y-3 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
          <div className="flex items-center gap-2.5">
            <Lock size={13} className="text-gray-400 flex-shrink-0" />
            <span className="text-[10px] text-gray-500 font-semibold leading-normal">
              All files are stored in a fully encrypted repository workspace.
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <FileCheck size={13} className="text-gray-400 flex-shrink-0" />
            <span className="text-[10px] text-gray-500 font-semibold leading-normal">
              Automatic MIME validation check for PDFs, Docs, Sheets, and Images.
            </span>
          </div>
        </div>
      </div>

      {/* Vault Dropzone Terminal */}
      <div className="z-10 w-full">
        <p className="text-xs font-black text-gray-700 mb-3 flex items-center gap-1.5">
          <span className="w-1.5 h-3 rounded bg-orange-500" />
          Ingestion Point
        </p>
        <motion.div
          whileHover={{ scale: 1.01, borderColor: colors.primaryLight }}
          whileTap={{ scale: 0.99 }}
          onClick={() => setShowUploadDocumentModal(true)}
          className="rounded-2xl p-7 text-center cursor-pointer transition-all border-2 border-dashed border-gray-200 bg-orange-50/10 hover:bg-orange-50/30 relative overflow-hidden"
          style={{ borderColor: "rgba(153, 51, 0, 0.15)" }}
        >
          {/* Ambient light ring behind icon */}
          <div className="w-14 h-14 rounded-full bg-orange-50 flex items-center justify-center mx-auto mb-3.5 shadow-inner border border-orange-100">
            <FolderUp size={24} className="text-[#993300]" />
          </div>
          <p className="text-sm font-black text-gray-800">
            Upload Document
          </p>
          <p className="text-[11px] text-gray-400 font-bold mt-1.5 max-w-[280px] mx-auto leading-normal">
            Drag & drop files here or click to browse. Supported formats: PDF, Word, Excel, JPG, PNG (Max 50MB).
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default DocumentActions;
