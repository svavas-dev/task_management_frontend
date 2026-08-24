import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Download,
  Trash2,
  Lock,
  FileText,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  Info,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  getConsents,
  updateConsents,
  downloadDSARReport,
  eraseMyAccount,
  UserConsentItem,
} from '@/services/privacy.service';
import { e2eeSession } from '@/crypto/e2eeSession';

export default function PrivacyCenter() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Granular consent state (DPDPA 2023)
  const [consents, setConsents] = useState<Record<string, boolean>>({
    service_delivery: true, // Essential - always on
    diagnostics_telemetry: false,
    security_audit_logging: true, // Mandatory under CERT-In Directions 2022
    project_invitations: true,
  });

  const [e2eeStatus, setE2eeStatus] = useState<string>('Initializing...');

  useEffect(() => {
    loadPrivacyData();
  }, []);

  const loadPrivacyData = async () => {
    setLoading(true);
    try {
      // 1. Load server consents
      const list = await getConsents();
      const mapped: Record<string, boolean> = { ...consents };
      list.forEach((item: UserConsentItem) => {
        mapped[item.purpose_id] = item.status === 'GRANTED';
      });
      setConsents(mapped);

      // 2. Initialize local E2EE keys
      const { identityPublicKey } = await e2eeSession.initializeIdentity();
      setE2eeStatus(`Active (${identityPublicKey.substring(0, 12)}...)`);
    } catch {
      toast.error('Failed to load privacy preferences');
      setE2eeStatus('Local Key Ready');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleConsent = async (purposeId: string, purposeName: string, newValue: boolean) => {
    if (purposeId === 'service_delivery' || purposeId === 'security_audit_logging') {
      toast.error('This purpose is mandatory for platform security and legal compliance under CERT-In Directions 2022.');
      return;
    }

    const updated = { ...consents, [purposeId]: newValue };
    setConsents(updated);
    setSaving(true);

    try {
      await updateConsents([
        {
          purposeId,
          purposeName,
          status: newValue ? 'GRANTED' : 'WITHDRAWN',
        },
      ]);
      toast.success('Privacy preference updated.');
    } catch {
      toast.error('Failed to save preference. Please try again.');
      setConsents(consents); // Rollback
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadDSAR = async () => {
    setDownloading(true);
    try {
      await downloadDSARReport();
      toast.success('Your complete personal data export has been downloaded.');
    } catch {
      toast.error('Failed to generate data export. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const handleEraseAccount = async () => {
    setIsDeleting(true);
    try {
      const res = await eraseMyAccount(deleteReason);
      toast.success(res.message || 'Account successfully erased.');
      setShowDeleteModal(false);
      localStorage.clear();
      window.location.href = '/login';
    } catch {
      toast.error('Failed to process account erasure request.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#1F5A43]" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      {/* ── Header ── */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-[#E8F1EC] text-[#1F5A43] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#2A2B27]">Privacy & DPDPA Compliance Center</h2>
            <p className="text-sm text-[#6F706C]">
              Manage your personal data choices, end-to-end encryption keys, and statutory rights under the Digital Personal Data Protection Act, 2023.
            </p>
          </div>
        </div>
      </div>

      {/* ── E2EE Cryptographic Status Card ── */}
      <div className="bg-[#FFFDF9] border border-[#E4D8C8] rounded-2xl p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EFE5D6] text-[#1F5A43] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#2A2B27]">Zero-Knowledge End-to-End Encryption</h3>
              <p className="text-xs text-[#6F706C]">
                Messages and files are encrypted client-side. The server stores only ciphertext and has zero access to your plaintext.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E8F1EC] text-[#1F5A43]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {e2eeStatus}
          </span>
        </div>
      </div>

      {/* ── Granular Consent Management (DPDPA Section 6) ── */}
      <div className="bg-[#FFFDF9] border border-[#E4D8C8] rounded-2xl p-6 shadow-sm space-y-6">
        <div>
          <h3 className="text-base font-semibold text-[#2A2B27]">Itemized Consent Preferences</h3>
          <p className="text-xs text-[#6F706C]">
            In accordance with Section 6 of the DPDPA 2023, consent is itemized and unbundled. You may modify or withdraw your consent at any time.
          </p>
        </div>

        <div className="space-y-4">
          {/* Purpose 1 */}
          <div className="flex items-center justify-between p-4 bg-[#FBF9F4] rounded-xl border border-[#EBE2D5]">
            <div className="space-y-1">
              <span className="text-sm font-semibold text-[#2A2B27] flex items-center gap-2">
                Core Account Authentication & Messaging
                <span className="text-[10px] font-bold px-2 py-0.5 bg-[#E8F1EC] text-[#1F5A43] rounded-md">Essential</span>
              </span>
              <p className="text-xs text-[#6F706C]">
                Required to authenticate sessions, relay encrypted messages, and store public pre-key bundles.
              </p>
            </div>
            <input
              type="checkbox"
              checked={consents.service_delivery}
              disabled
              className="w-5 h-5 accent-[#1F5A43] cursor-not-allowed opacity-80"
            />
          </div>

          {/* Purpose 2 */}
          <div className="flex items-center justify-between p-4 bg-[#FBF9F4] rounded-xl border border-[#EBE2D5]">
            <div className="space-y-1">
              <span className="text-sm font-semibold text-[#2A2B27] flex items-center gap-2">
                Security & CERT-In Statutory Audit Logging
                <span className="text-[10px] font-bold px-2 py-0.5 bg-[#E8F1EC] text-[#1F5A43] rounded-md">Mandatory</span>
              </span>
              <p className="text-xs text-[#6F706C]">
                Maintains rolling 180-day secure audit records of logins and privileged actions as mandated by CERT-In Directions 2022.
              </p>
            </div>
            <input
              type="checkbox"
              checked={consents.security_audit_logging}
              disabled
              className="w-5 h-5 accent-[#1F5A43] cursor-not-allowed opacity-80"
            />
          </div>

          {/* Purpose 3 (Optional) */}
          <div className="flex items-center justify-between p-4 bg-[#FBF9F4] rounded-xl border border-[#EBE2D5]">
            <div className="space-y-1">
              <span className="text-sm font-semibold text-[#2A2B27]">Team & Project Notification Alerts</span>
              <p className="text-xs text-[#6F706C]">
                Allows email notifications when you are invited to new workspaces or mentioned in channel announcements.
              </p>
            </div>
            <input
              type="checkbox"
              checked={consents.project_invitations}
              onChange={(e) => handleToggleConsent('project_invitations', 'Team & Project Notification Alerts', e.target.checked)}
              disabled={saving}
              className="w-5 h-5 accent-[#1F5A43] cursor-pointer"
            />
          </div>

          {/* Purpose 4 (Optional) */}
          <div className="flex items-center justify-between p-4 bg-[#FBF9F4] rounded-xl border border-[#EBE2D5]">
            <div className="space-y-1">
              <span className="text-sm font-semibold text-[#2A2B27]">Diagnostic Crash Telemetry</span>
              <p className="text-xs text-[#6F706C]">
                Anonymized client error reports to diagnose socket disconnection and rendering errors.
              </p>
            </div>
            <input
              type="checkbox"
              checked={consents.diagnostics_telemetry}
              onChange={(e) => handleToggleConsent('diagnostics_telemetry', 'Diagnostic Crash Telemetry', e.target.checked)}
              disabled={saving}
              className="w-5 h-5 accent-[#1F5A43] cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* ── Data Principal Rights: DSAR & Erasure ── */}
      <div className="bg-[#FFFDF9] border border-[#E4D8C8] rounded-2xl p-6 shadow-sm space-y-6">
        <div>
          <h3 className="text-base font-semibold text-[#2A2B27]">Data Principal Statutory Rights</h3>
          <p className="text-xs text-[#6F706C]">
            Exercise your rights under Sections 11 and 12 of the Digital Personal Data Protection Act, 2023.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Download DSAR */}
          <div className="p-4 bg-[#FBF9F4] rounded-xl border border-[#EBE2D5] flex flex-col justify-between space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#2A2B27]">
                <Download className="w-4 h-4 text-[#1F5A43]" />
                Right to Access (DSAR Export)
              </div>
              <p className="text-xs text-[#6F706C]">
                Download a structured, machine-readable JSON copy of all personal profile data, pre-keys, workspace roles, and consent logs.
              </p>
            </div>
            <button
              onClick={handleDownloadDSAR}
              disabled={downloading}
              className="flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-[#1F5A43] bg-[#E8F1EC] hover:bg-[#D8E7DF] rounded-lg transition-colors"
            >
              {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
              Download JSON Data Export
            </button>
          </div>

          {/* Right to be Forgotten */}
          <div className="p-4 bg-[#FFF5F5] rounded-xl border border-[#FED7D7] flex flex-col justify-between space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#9B2C2C]">
                <Trash2 className="w-4 h-4 text-[#9B2C2C]" />
                Right to Erasure / Delete Account
              </div>
              <p className="text-xs text-[#742A2A]">
                Permanently erase all personal data, cryptographic pre-keys, and active sessions in accordance with DPDPA 2023.
              </p>
            </div>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#C53030] hover:bg-[#9B2C2C] rounded-lg transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Erase My Personal Data
            </button>
          </div>
        </div>
      </div>

      {/* ── Statutory Notice Card ── */}
      <div className="p-4 rounded-xl bg-[#E8F1EC] border border-[#C5DDD2] flex items-start gap-3">
        <Info className="w-5 h-5 text-[#1F5A43] shrink-0 mt-0.5" />
        <div className="text-xs text-[#1F5A43] space-y-1">
          <p className="font-semibold">Notice under Digital Personal Data Protection Act, 2023 (Section 5):</p>
          <p>
            Personal data is processed strictly for the specified purposes of secure team communication, end-to-end cryptographic routing, and statutory cybersecurity compliance. You have the right to file grievances directly with our Resident Grievance Officer or appeal to the Data Protection Board of India (DPBI).
          </p>
        </div>
      </div>

      {/* ── Account Deletion Confirmation Modal ── */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-[#E4D8C8] shadow-2xl"
          >
            <div className="flex items-center gap-3 text-[#C53030]">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-base font-bold text-[#2A2B27]">Confirm Permanent Account Erasure</h3>
            </div>
            <p className="text-xs text-[#6F706C]">
              This action is permanent and irreversible under Section 12 of the DPDPA 2023. All your profile information, public pre-keys, and active sessions will be completely purged from the server.
            </p>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#2A2B27]">Reason for deletion (Optional):</label>
              <textarea
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="Let us know why you are leaving..."
                className="w-full text-xs p-2.5 rounded-lg border border-[#E4D8C8] focus:outline-none focus:ring-1 focus:ring-[#C53030]"
                rows={3}
              />
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-semibold text-[#6F706C] hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleEraseAccount}
                disabled={isDeleting}
                className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#C53030] hover:bg-[#9B2C2C] rounded-lg transition-colors"
              >
                {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                Permanently Erase Everything
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
