import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { createPortal } from "react-dom";
import {
  X,
  Globe,
  Bell,
  Lock,
  Info,
  Copy,
  Settings,
  HelpCircle,
  Check,
  ChevronDown,
  Link as LinkIcon,
} from "lucide-react";
import toast from "react-hot-toast";

interface Collaborator {
  email: string;
  name?: string;
  role: "Owner" | "Editor" | "Responder";
  isYou?: boolean;
}

export interface FormShareModalProps {
  formTitle: string;
  formId: string;
  isPublished?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
  publishModalOpen?: boolean;
  shareModalOpen?: boolean;
  onClosePublishModal?: () => void;
  onCloseShareModal?: () => void;
  onOpenShareModal?: () => void;
  onConfirmPublish?: () => void;
}

export default function FormShareModal({
  formTitle,
  formId,
  isPublished = false,
  isOpen,
  onClose,
  publishModalOpen = false,
  shareModalOpen,
  onClosePublishModal = () => {},
  onCloseShareModal,
  onOpenShareModal = () => {},
  onConfirmPublish = () => {},
}: FormShareModalProps) {
  const isShareOpen = shareModalOpen !== undefined ? shareModalOpen : (isOpen ?? true);
  const handleCloseShare = onCloseShareModal || onClose || (() => {});
  const { user } = useAuth();

  // State for collaborators list initialized dynamically from active user
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);

  useEffect(() => {
    if (user?.email) {
      setCollaborators([
        {
          email: user.email,
          name: `${user.name || "You"} (you)`,
          role: "Owner",
          isYou: true,
        },
      ]);
    }
  }, [user]);

  // Input for adding new editor collaborators
  const [newEmail, setNewEmail] = useState("");

  // Dropdown states inside Share modal
  const [editorAccess, setEditorAccess] = useState<"Restricted" | "Anyone with the link">("Restricted");
  const [responderAccess, setResponderAccess] = useState<"Anyone with the link" | "Remove link">("Anyone with the link");
  const [editorDropdownOpen, setEditorDropdownOpen] = useState(false);
  const [responderDropdownOpen, setResponderDropdownOpen] = useState(false);

  // Collaborator role dropdown state
  const [activeRoleDropdown, setActiveRoleDropdown] = useState<string | null>(null);

  const handleAddCollaborator = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail || !newEmail.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (collaborators.some((c) => c.email.toLowerCase() === newEmail.toLowerCase())) {
      toast.error("Email already added");
      return;
    }

    setCollaborators([
      ...collaborators,
      { email: newEmail.trim(), role: "Editor" },
    ]);
    toast.success(`Notified ${newEmail} of editor access`);
    setNewEmail("");
  };

  const handleRemoveCollaborator = (email: string) => {
    setCollaborators(collaborators.filter((c) => c.email !== email));
    toast.success("Access removed");
  };

  const publicUrl = `${window.location.origin}/f/${formId}`;

  return (
    <>
      {/* ══════════════════════════════════════════════════════════════
         MODAL 1: "Publish Form" MODAL (Image 1)
         ══════════════════════════════════════════════════════════════ */}
      {publishModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[999999] bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
            onClick={onClosePublishModal}
          >
            <div
              className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-stone-200 overflow-hidden text-stone-800"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Title Header */}
              <div className="p-6 border-b border-stone-100 flex items-center justify-between">
                <h2 className="text-xl font-medium text-stone-900">Publish form</h2>
                <button
                  onClick={onClosePublishModal}
                  className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-6">
                {/* Responders row */}
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-100/70 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-stone-900">Responders</h3>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-stone-600 font-medium">Anyone with the link</span>
                      <button
                        type="button"
                        onClick={() => {
                          onClosePublishModal();
                          onOpenShareModal();
                        }}
                        className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                      >
                        Manage
                      </button>
                    </div>
                  </div>
                </div>

                {/* Notifications row */}
                <div className="flex items-start gap-4 pt-4 border-t border-stone-100">
                  <div className="w-10 h-10 rounded-full bg-stone-100 text-stone-600 flex items-center justify-center shrink-0">
                    <Bell className="w-5 h-5" />
                  </div>
                  <p className="text-xs text-stone-500 font-medium pt-2">
                    Nobody will be notified when publishing the form
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 bg-stone-50 border-t border-stone-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClosePublishModal}
                  className="px-4 py-2 text-xs font-bold text-stone-600 hover:text-stone-900 cursor-pointer"
                >
                  Dismiss
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onConfirmPublish();
                    onClosePublishModal();
                  }}
                  className="px-5 py-2 bg-[#4527A0] hover:bg-[#311B92] text-white text-xs font-bold rounded-lg shadow-sm cursor-pointer"
                >
                  Publish
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ══════════════════════════════════════════════════════════════
         MODAL 2: "Share 'Form Title'" MODAL (Images 2, 3, 4)
         ══════════════════════════════════════════════════════════════ */}
      {isShareOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[999999] bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
            onClick={handleCloseShare}
          >
            <div
              className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-stone-200 overflow-hidden text-stone-800"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-6 pb-4 flex items-center justify-between">
                <h2 className="text-lg font-medium text-stone-900">
                  Share '{formTitle || "Untitled form"}'
                </h2>
                <div className="flex items-center gap-2">
                  <button className="p-1.5 text-stone-400 hover:text-stone-700 rounded-full cursor-pointer">
                    <HelpCircle className="w-4.5 h-4.5" />
                  </button>
                  <button className="p-1.5 text-stone-400 hover:text-stone-700 rounded-full cursor-pointer">
                    <Settings className="w-4.5 h-4.5" />
                  </button>
                  <button
                    onClick={handleCloseShare}
                    className="p-1.5 text-stone-400 hover:text-stone-700 rounded-full cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="px-6 space-y-5 max-h-[75vh] overflow-y-auto pb-4">
                {/* Input for adding people */}
                <form onSubmit={handleAddCollaborator} className="relative">
                  <div className="border-2 border-blue-600 rounded-lg p-2.5 bg-white focus-within:ring-2 focus-within:ring-blue-100">
                    <label className="text-[10px] font-bold text-blue-600 block -mt-1 mb-0.5">
                      Add people, groups and calendar events
                    </label>
                    <input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="Enter email to notify editor access..."
                      className="w-full text-xs text-stone-900 bg-transparent outline-none"
                    />
                  </div>
                </form>

                {/* People with access list */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-stone-700">People with access</h3>
                    <button
                      type="button"
                      onClick={() => {
                        const emails = collaborators.map((c) => c.email).join(", ");
                        navigator.clipboard.writeText(emails);
                        toast.success("Collaborator emails copied");
                      }}
                      className="p-1 text-stone-500 hover:text-stone-900 rounded cursor-pointer"
                      title="Copy collaborator emails"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    {collaborators.map((person) => (
                      <div key={person.email} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                            {(person.name || person.email)[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-stone-900">
                              {person.name || person.email}
                            </p>
                            <p className="text-[11px] text-stone-500">{person.email}</p>
                          </div>
                        </div>

                        {person.isYou ? (
                          <span className="text-xs text-stone-400 font-medium">Owner</span>
                        ) : (
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() =>
                                setActiveRoleDropdown(
                                  activeRoleDropdown === person.email ? null : person.email
                                )
                              }
                              className="text-xs font-semibold text-stone-700 hover:bg-stone-100 px-2 py-1 rounded flex items-center gap-1 cursor-pointer"
                            >
                              <span>{person.role}</span>
                              <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
                            </button>

                            {activeRoleDropdown === person.email && (
                              <div className="absolute right-0 mt-1 w-40 bg-white rounded-xl border border-stone-200 shadow-xl z-30 py-1 text-xs font-medium text-stone-700">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCollaborators(
                                      collaborators.map((c) =>
                                        c.email === person.email
                                          ? { ...c, role: "Responder" }
                                          : c
                                      )
                                    );
                                    setActiveRoleDropdown(null);
                                  }}
                                  className="w-full px-3 py-2 text-left hover:bg-stone-100 cursor-pointer"
                                >
                                  Responder
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCollaborators(
                                      collaborators.map((c) =>
                                        c.email === person.email ? { ...c, role: "Editor" } : c
                                      )
                                    );
                                    setActiveRoleDropdown(null);
                                  }}
                                  className="w-full px-3 py-2 text-left hover:bg-stone-100 font-bold flex items-center justify-between cursor-pointer"
                                >
                                  <span>Editor</span>
                                  <Check className="w-3.5 h-3.5 text-blue-600" />
                                </button>
                                <div className="h-px bg-stone-200 my-1" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleRemoveCollaborator(person.email);
                                    setActiveRoleDropdown(null);
                                  }}
                                  className="w-full px-3 py-2 text-left hover:bg-stone-100 text-stone-700 cursor-pointer"
                                >
                                  Remove access
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* General access section */}
                <div className="space-y-3 pt-2">
                  <h3 className="text-xs font-bold text-stone-700">General access</h3>

                  {/* Editor View */}
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-stone-100 text-stone-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-stone-800">Editor view</span>
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => {
                              setEditorDropdownOpen(!editorDropdownOpen);
                              setResponderDropdownOpen(false);
                            }}
                            className="text-xs font-bold text-stone-900 hover:bg-stone-100 px-1.5 py-0.5 rounded flex items-center gap-1 cursor-pointer"
                          >
                            <span>{editorAccess}</span>
                            <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
                          </button>

                          {editorDropdownOpen && (
                            <div className="absolute left-0 mt-1 w-44 bg-white rounded-xl border border-stone-200 shadow-xl z-30 py-1 text-xs font-medium text-stone-700">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditorAccess("Restricted");
                                  setEditorDropdownOpen(false);
                                }}
                                className="w-full px-3 py-2 text-left hover:bg-stone-100 cursor-pointer"
                              >
                                Restricted
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditorAccess("Anyone with the link");
                                  setEditorDropdownOpen(false);
                                }}
                                className="w-full px-3 py-2 text-left hover:bg-stone-100 cursor-pointer"
                              >
                                Anyone with the link
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-stone-500">
                        Only people with access can open with the link
                      </p>
                    </div>
                  </div>

                  {/* Responder View */}
                  <div className="flex items-start gap-3 pt-2">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Globe className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-stone-800">Responder view</span>
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => {
                                setResponderDropdownOpen(!responderDropdownOpen);
                                setEditorDropdownOpen(false);
                              }}
                              className="text-xs font-bold text-stone-900 hover:bg-stone-100 px-1.5 py-0.5 rounded flex items-center gap-1 cursor-pointer"
                            >
                              <span>{responderAccess}</span>
                              <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
                            </button>

                            {responderDropdownOpen && (
                              <div className="absolute left-0 mt-1 w-44 bg-white rounded-xl border border-stone-200 shadow-xl z-30 py-1 text-xs font-medium text-stone-700">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setResponderAccess("Anyone with the link");
                                    setResponderDropdownOpen(false);
                                  }}
                                  className="w-full px-3 py-2 text-left hover:bg-stone-100 cursor-pointer"
                                >
                                  Anyone with the link
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setResponderAccess("Remove link");
                                    setResponderDropdownOpen(false);
                                  }}
                                  className="w-full px-3 py-2 text-left hover:bg-stone-100 text-red-600 cursor-pointer"
                                >
                                  Remove link
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                        <span className="text-xs text-stone-400">Responder</span>
                      </div>
                      <p className="text-[11px] text-stone-500">
                        Anyone on the Internet with the link can respond
                      </p>
                    </div>
                  </div>
                </div>

                {/* Blue info banner */}
                <div className="p-3 bg-blue-50/80 rounded-xl border border-blue-100 flex items-center gap-3 text-xs text-blue-900">
                  <Info className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>
                    {isPublished
                      ? "Form is published and accepting responses"
                      : "Publish the form to accept responses"}
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 bg-white border-t border-stone-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(publicUrl);
                    toast.success("Responder link copied!");
                  }}
                  className="px-4 py-2 border border-blue-600 hover:bg-blue-50 text-blue-600 text-xs font-bold rounded-full flex items-center gap-2 cursor-pointer"
                >
                  <LinkIcon className="w-4 h-4" />
                  <span>Copy responder link</span>
                </button>

                <button
                  type="button"
                  onClick={handleCloseShare}
                  className="px-6 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-bold rounded-full shadow-sm cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
