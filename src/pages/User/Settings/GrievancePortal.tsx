import React, { useState, useEffect } from 'react';
import {
  Scale,
  Send,
  FileCheck2,
  Loader2,
  RefreshCw,
  Mail,
  MapPin,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  submitGrievance,
  getMyGrievanceTickets,
  submitModerationAppeal,
  getMyModerationAppeals,
  GrievanceTicket,
  GrievanceCategory,
  ModerationAppeal,
} from '@/services/grievance.service';

export default function GrievancePortal() {
  const [activeTab, setActiveTab] = useState<'submit' | 'tickets' | 'appeals'>('submit');
  const [loading, setLoading] = useState(false);
  const [tickets, setTickets] = useState<GrievanceTicket[]>([]);
  const [appeals, setAppeals] = useState<ModerationAppeal[]>([]);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: 'ILLEGAL_CONTENT' as GrievanceCategory,
    subject: '',
    description: '',
    evidenceUrl: '',
  });

  // Appeal Form State
  const [appealData, setAppealData] = useState({
    originalActionId: '',
    actionType: 'ACCOUNT_WARNING',
    reasonForAppeal: '',
  });

  useEffect(() => {
    if (activeTab === 'tickets') {
      loadTickets();
    } else if (activeTab === 'appeals') {
      loadAppeals();
    }
  }, [activeTab]);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const data = await getMyGrievanceTickets();
      setTickets(data || []);
    } catch {
      toast.error('Failed to load grievance tickets');
    } finally {
      setLoading(false);
    }
  };

  const loadAppeals = async () => {
    setLoading(true);
    try {
      const data = await getMyModerationAppeals();
      setAppeals(data || []);
    } catch {
      toast.error('Failed to load appeals');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitGrievance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.subject.trim() || !formData.description.trim()) {
      toast.error('Please fill in all mandatory fields');
      return;
    }

    setLoading(true);
    try {
      const ticket = await submitGrievance(formData);
      toast.success(`Grievance registered! Ticket: ${ticket.ticket_number}`);
      setFormData({
        name: '',
        email: '',
        category: 'ILLEGAL_CONTENT',
        subject: '',
        description: '',
        evidenceUrl: '',
      });
      setActiveTab('tickets');
    } catch {
      toast.error('Failed to submit grievance. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAppeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appealData.originalActionId.trim() || !appealData.reasonForAppeal.trim()) {
      toast.error('Please provide the Action ID and reason for appeal');
      return;
    }

    setLoading(true);
    try {
      const appeal = await submitModerationAppeal(appealData);
      toast.success(`Appeal submitted! Tracking ID: ${appeal.appeal_number}`);
      setAppealData({
        originalActionId: '',
        actionType: 'ACCOUNT_WARNING',
        reasonForAppeal: '',
      });
      setActiveTab('appeals');
    } catch {
      toast.error('Failed to submit appeal. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* ── Header ── */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-[#E8F1EC] text-[#1F5A43] flex items-center justify-center">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#2A2B27]">Statutory Grievance Redressal Mechanism</h2>
            <p className="text-sm text-[#6F706C]">
              In compliance with Rule 3(2) of the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021.
            </p>
          </div>
        </div>
      </div>

      {/* ── Resident Grievance Officer Disclosure Card ── */}
      <div className="bg-[#FFFDF9] border border-[#E4D8C8] rounded-2xl p-6 shadow-sm">
        <h3 className="text-base font-semibold text-[#2A2B27] mb-3">Resident Grievance Officer (India)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[#6F706C]">
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#FBF9F4] border border-[#EBE2D5]">
            <User className="w-4 h-4 text-[#1F5A43]" />
            <div>
              <span className="font-semibold text-[#2A2B27] block">Designation</span>
              Resident Grievance Officer
            </div>
          </div>
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#FBF9F4] border border-[#EBE2D5]">
            <Mail className="w-4 h-4 text-[#1F5A43]" />
            <div>
              <span className="font-semibold text-[#2A2B27] block">Official Email</span>
              grievance@sthitih.com
            </div>
          </div>
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#FBF9F4] border border-[#EBE2D5]">
            <MapPin className="w-4 h-4 text-[#1F5A43]" />
            <div>
              <span className="font-semibold text-[#2A2B27] block">Jurisdiction</span>
              Registered Office, India
            </div>
          </div>
        </div>
      </div>

      {/* ── Tab Switcher ── */}
      <div className="flex items-center gap-2 border-b border-[#E4D8C8] pb-2">
        <button
          onClick={() => setActiveTab('submit')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'submit'
              ? 'bg-[#1F5A43] text-white shadow-sm'
              : 'text-[#6F706C] hover:bg-[#EFE5D6]'
          }`}
        >
          Submit Grievance
        </button>
        <button
          onClick={() => setActiveTab('tickets')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'tickets'
              ? 'bg-[#1F5A43] text-white shadow-sm'
              : 'text-[#6F706C] hover:bg-[#EFE5D6]'
          }`}
        >
          My Tickets ({tickets.length})
        </button>
        <button
          onClick={() => setActiveTab('appeals')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'appeals'
              ? 'bg-[#1F5A43] text-white shadow-sm'
              : 'text-[#6F706C] hover:bg-[#EFE5D6]'
          }`}
        >
          Moderation Appeals
        </button>
      </div>

      {/* ── Tab 1: Submit Grievance ── */}
      {activeTab === 'submit' && (
        <form onSubmit={handleSubmitGrievance} className="bg-[#FFFDF9] border border-[#E4D8C8] rounded-2xl p-6 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#2A2B27]">Your Full Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter your name"
                className="w-full text-xs p-2.5 rounded-lg border border-[#E4D8C8] focus:outline-none focus:ring-1 focus:ring-[#1F5A43]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#2A2B27]">Your Official Email *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="name@example.com"
                className="w-full text-xs p-2.5 rounded-lg border border-[#E4D8C8] focus:outline-none focus:ring-1 focus:ring-[#1F5A43]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#2A2B27]">Grievance Category *</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as GrievanceCategory })}
              className="w-full text-xs p-2.5 rounded-lg border border-[#E4D8C8] focus:outline-none focus:ring-1 focus:ring-[#1F5A43]"
            >
              <option value="ILLEGAL_CONTENT">Illegal, Defamatory or Infringing Content</option>
              <option value="HARASSMENT_ABUSE">Harassment, Abuse or Threats</option>
              <option value="CHILD_SAFETY_CSAM">Child Safety & Prohibited Imagery (Express Priority)</option>
              <option value="IMPERSONATION_FRAUD">Impersonation, Phishing or Financial Fraud</option>
              <option value="PRIVACY_DATA_BREACH">Privacy Violation / Unauthorized Data Exposure</option>
              <option value="ACCOUNT_ACCESS">Account Takeover / Access Issues</option>
              <option value="OTHER">Other Statutory Grievance</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#2A2B27]">Subject / Brief Summary *</label>
            <input
              type="text"
              required
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="e.g. Infringing content in Workspace #general"
              className="w-full text-xs p-2.5 rounded-lg border border-[#E4D8C8] focus:outline-none focus:ring-1 focus:ring-[#1F5A43]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#2A2B27]">Detailed Description & Evidence *</label>
            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Please provide full details of the incident, message timestamps, and channel context..."
              className="w-full text-xs p-2.5 rounded-lg border border-[#E4D8C8] focus:outline-none focus:ring-1 focus:ring-[#1F5A43]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#2A2B27]">Evidence Link / Attachment URL (Optional)</label>
            <input
              type="url"
              value={formData.evidenceUrl}
              onChange={(e) => setFormData({ ...formData, evidenceUrl: e.target.value })}
              placeholder="https://..."
              className="w-full text-xs p-2.5 rounded-lg border border-[#E4D8C8] focus:outline-none focus:ring-1 focus:ring-[#1F5A43]"
            />
          </div>

          <div className="p-3 bg-[#E8F1EC] rounded-xl text-[11px] text-[#1F5A43]">
            <strong>Statutory SLA Notice:</strong> Under IT Rules 2021, all grievances receive an automated receipt within <strong>24 hours</strong> and final resolution communication within <strong>15 days</strong>.
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#1F5A43] hover:bg-[#164231] rounded-xl transition-colors shadow-sm"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Register Statutory Grievance
          </button>
        </form>
      )}

      {/* ── Tab 2: My Tickets ── */}
      {activeTab === 'tickets' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#2A2B27]">Your Registered Grievances</h3>
            <button
              onClick={loadTickets}
              className="flex items-center gap-1.5 text-xs text-[#1F5A43] hover:underline"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-[#1F5A43]" />
            </div>
          ) : tickets.length === 0 ? (
            <div className="p-8 text-center bg-[#FFFDF9] border border-[#E4D8C8] rounded-2xl">
              <FileCheck2 className="w-10 h-10 text-[#6F706C] mx-auto mb-2 opacity-50" />
              <p className="text-xs font-semibold text-[#2A2B27]">No grievances filed</p>
              <p className="text-[11px] text-[#6F706C]">You have not submitted any complaints to the Grievance Officer.</p>
            </div>
          ) : (
            tickets.map((t) => (
              <div key={t.id} className="bg-[#FFFDF9] border border-[#E4D8C8] rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-mono font-bold text-[#1F5A43] bg-[#E8F1EC] px-2.5 py-1 rounded-md">
                      {t.ticket_number}
                    </span>
                    <h4 className="text-sm font-semibold text-[#2A2B27] mt-2">{t.subject}</h4>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    t.status === 'ACTION_TAKEN'
                      ? 'bg-green-100 text-green-800'
                      : t.status === 'DISMISSED'
                      ? 'bg-gray-100 text-gray-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {t.status}
                  </span>
                </div>
                <p className="text-xs text-[#6F706C]">{t.description}</p>
                <div className="flex items-center justify-between text-[11px] text-[#6F706C] border-t border-[#EFE5D6] pt-2">
                  <span>Category: <strong>{t.category}</strong></span>
                  <span>SLA Deadline: <strong>{new Date(t.sla_deadline).toLocaleDateString()}</strong></span>
                </div>
                {t.resolution_notes && (
                  <div className="p-3 bg-[#FBF9F4] border border-[#EBE2D5] rounded-xl text-xs space-y-1">
                    <span className="font-bold text-[#2A2B27]">Officer Resolution Notes:</span>
                    <p className="text-[#6F706C]">{t.resolution_notes}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* ── Tab 3: Moderation Appeals ── */}
      {activeTab === 'appeals' && (
        <div className="space-y-6">
          <form onSubmit={handleSubmitAppeal} className="bg-[#FFFDF9] border border-[#E4D8C8] rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-[#2A2B27]">Submit Appeal for Moderation Decision</h3>
            <p className="text-xs text-[#6F706C]">
              If your account received a warning, restriction, or message removal, you have the right to request a formal review.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2A2B27]">Action Reference ID / Message ID *</label>
                <input
                  type="text"
                  required
                  value={appealData.originalActionId}
                  onChange={(e) => setAppealData({ ...appealData, originalActionId: e.target.value })}
                  placeholder="e.g. MOD-ACTION-1024 or Message ID"
                  className="w-full text-xs p-2.5 rounded-lg border border-[#E4D8C8] focus:outline-none focus:ring-1 focus:ring-[#1F5A43]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2A2B27]">Action Type *</label>
                <select
                  value={appealData.actionType}
                  onChange={(e) => setAppealData({ ...appealData, actionType: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-lg border border-[#E4D8C8] focus:outline-none focus:ring-1 focus:ring-[#1F5A43]"
                >
                  <option value="ACCOUNT_WARNING">Account Warning</option>
                  <option value="MESSAGE_TAKEDOWN">Message Takedown</option>
                  <option value="WORKSPACE_MUTE">Channel / Workspace Mute</option>
                  <option value="ACCOUNT_SUSPENSION">Temporary Suspension</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#2A2B27]">Reason for Appeal *</label>
              <textarea
                required
                rows={4}
                value={appealData.reasonForAppeal}
                onChange={(e) => setAppealData({ ...appealData, reasonForAppeal: e.target.value })}
                placeholder="Explain why you believe this moderation action was made in error..."
                className="w-full text-xs p-2.5 rounded-lg border border-[#E4D8C8] focus:outline-none focus:ring-1 focus:ring-[#1F5A43]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#1F5A43] hover:bg-[#164231] rounded-xl transition-colors shadow-sm"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Submit Appeal for Review
            </button>
          </form>

          {/* Appeals List */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#2A2B27]">Your Submitted Appeals ({appeals.length})</h4>
            {appeals.map((a) => (
              <div key={a.id} className="p-4 bg-[#FFFDF9] border border-[#E4D8C8] rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-[#1F5A43]">{a.appeal_number}</span>
                  <span className="px-2 py-0.5 rounded-md font-semibold bg-gray-100 text-gray-800">{a.status}</span>
                </div>
                <p className="text-xs text-[#6F706C]">{a.reason_for_appeal}</p>
                {a.review_notes && (
                  <p className="text-[11px] text-[#2A2B27] bg-[#FBF9F4] p-2 rounded-lg">
                    <strong>Reviewer Notes:</strong> {a.review_notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
