import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, Shield, Search, CheckCircle, XCircle, FileText, ChevronDown, ChevronUp, AlertCircle, RefreshCw } from "lucide-react";
import PageTransition from "@/components/Layout/pageTransition";
import { getAllRequests, getInvoiceByRequest } from "@/services/enterpriseRequest.service";
import { getPaymentByInvoice, verifyPayment, rejectPayment } from "@/services/payment.service";

// If pageTransition is missing, we fallback to motion.div
const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    {children}
  </motion.div>
);

export default function SuperAdminDashboard() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem("superAdmin_authenticated") === "true");
  
  // Login State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Data State
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  
  // Detail State
  const [activeInvoice, setActiveInvoice] = useState<any>(null);
  const [activePayment, setActivePayment] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (isLoggedIn) {
      fetchRequests();
    }
  }, [isLoggedIn]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await getAllRequests();
      // Ensure we have an array
      setRequests(Array.isArray(res?.data) ? res.data : []);
    } catch (error) {
      console.error("Failed to fetch requests", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === "admin@sthiti.edu" && password === "admin123") {
      setIsLoggedIn(true);
      localStorage.setItem("superAdmin_authenticated", "true");
      setLoginError("");
    } else {
      setLoginError("Invalid credentials. Try: admin@sthiti.edu / admin123");
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem("superAdmin_authenticated");
  };

  const handleExpand = async (request: any) => {
    if (expandedRow === request.id) {
      setExpandedRow(null);
      return;
    }
    setExpandedRow(request.id);
    setActiveInvoice(null);
    setActivePayment(null);
    setLoadingDetails(true);
    
    try {
      // Get Invoice
      const invoiceRes = await getInvoiceByRequest(request.id);
      const invoice = invoiceRes?.data;
      if (invoice) {
        setActiveInvoice(invoice);
        // Get Payment
        try {
          const paymentRes = await getPaymentByInvoice(invoice.id);
          setActivePayment(paymentRes?.data);
        } catch (err) {
          console.warn("No payment found for invoice", invoice.id);
        }
      }
    } catch (err) {
      console.warn("No invoice found for request", request.id);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleVerify = async (paymentId: string) => {
    setActionLoading(true);
    try {
      await verifyPayment(paymentId);
      // Optimistic update
      setActivePayment({ ...activePayment, status: "VERIFIED" });
      fetchRequests();
    } catch (err) {
      console.error("Failed to verify", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (paymentId: string) => {
    setActionLoading(true);
    try {
      await rejectPayment(paymentId);
      // Optimistic update
      setActivePayment({ ...activePayment, status: "REJECTED" });
      fetchRequests();
    } catch (err) {
      console.error("Failed to reject", err);
    } finally {
      setActionLoading(false);
    }
  };

  const filteredRequests = requests.filter((r) => 
    r.organizationName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.moderatorEmail?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isLoggedIn) {
    return (
      <Wrapper>
        <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] p-4">
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-[#2D6A4F]/20 max-w-md w-full">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-[#1B4332] rounded-full flex items-center justify-center text-white">
                <Shield size={32} />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-center text-[#1B4332] mb-2">Super Admin Portal</h1>
            <p className="text-center text-[#1B4332]/70 mb-8">Sign in to manage enterprise requests</p>
            
            <form onSubmit={handleLogin} className="space-y-4">
              {loginError && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2">
                  <AlertCircle size={16} /> {loginError}
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-[#1B4332] mb-1">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full border border-[#2D6A4F]/20 rounded-xl p-3 bg-[#FAF9F6] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1B4332] mb-1">Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full border border-[#2D6A4F]/20 rounded-xl p-3 bg-[#FAF9F6] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]" />
              </div>
              <button type="submit" className="w-full bg-[#2D6A4F] text-white py-3 rounded-xl font-bold hover:bg-[#1B4332] transition-colors mt-4">
                Sign In
              </button>
            </form>
          </div>
        </div>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <div className="min-h-screen bg-[#FAF9F6] pb-12 mt-20">
        {/* Header */}
        <div className="bg-[#1B4332] px-8 py-6 text-white flex justify-between items-center shadow-lg">
          <div className="flex items-center gap-3">
            <Shield size={28} className="text-[#FF8C42]" />
            <h1 className="text-2xl font-bold">Super Admin Dashboard</h1>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-white/80 hover:text-white hover:bg-white/10 px-4 py-2 rounded-lg transition-colors">
            <LogOut size={18} /> Logout
          </button>
        </div>

        <div className="max-w-6xl mx-auto px-4 mt-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-[#1B4332]">Enterprise Requests</h2>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#1B4332]/50" />
                <input 
                  type="text" 
                  placeholder="Search organization..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 rounded-xl border border-[#2D6A4F]/20 bg-white focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] w-64"
                />
              </div>
              <button onClick={fetchRequests} className="p-2 bg-white border border-[#2D6A4F]/20 rounded-xl text-[#1B4332] hover:bg-[#2D6A4F]/10 transition-colors">
                <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-[#2D6A4F]/20 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF9F6] text-[#1B4332] border-b border-[#2D6A4F]/20">
                  <th className="p-4 font-semibold">Organization</th>
                  <th className="p-4 font-semibold">Moderator</th>
                  <th className="p-4 font-semibold">Type</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-[#1B4332]/50">
                      {loading ? "Loading requests..." : "No enterprise requests found."}
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map((req) => (
                    <React.Fragment key={req.id}>
                      <tr className="border-b border-[#2D6A4F]/10 hover:bg-[#FAF9F6]/50 transition-colors">
                        <td className="p-4">
                          <div className="font-bold text-[#1B4332]">{req.organizationName}</div>
                          <div className="text-xs text-[#1B4332]/60">{req.city}, {req.country}</div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm font-medium">{req.moderatorName}</div>
                          <div className="text-xs text-[#1B4332]/60">{req.moderatorEmail}</div>
                        </td>
                        <td className="p-4 text-sm">{req.organizationType}</td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            req.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 
                            req.status === 'SUBMITTED' ? 'bg-blue-100 text-blue-700' : 
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {req.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button onClick={() => handleExpand(req)} className="p-2 rounded-lg bg-[#2D6A4F]/10 text-[#1B4332] hover:bg-[#2D6A4F] hover:text-white transition-colors inline-flex items-center gap-2 text-sm font-semibold">
                            {expandedRow === req.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                            {expandedRow === req.id ? "Close" : "Verify"}
                          </button>
                        </td>
                      </tr>
                      <AnimatePresence>
                        {expandedRow === req.id && (
                          <motion.tr
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="bg-[#FAF9F6] border-b border-[#2D6A4F]/20"
                          >
                            <td colSpan={5} className="p-0">
                              <div className="p-6">
                                {loadingDetails ? (
                                  <div className="flex items-center justify-center p-4 gap-2 text-[#1B4332]/60">
                                    <RefreshCw size={18} className="animate-spin" /> Fetching payment details...
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Invoice Info */}
                                    <div className="bg-white p-5 rounded-xl border border-[#2D6A4F]/10 shadow-sm">
                                      <h3 className="flex items-center gap-2 font-bold text-[#1B4332] border-b pb-2 mb-3">
                                        <FileText size={18} /> Invoice Details
                                      </h3>
                                      {activeInvoice ? (
                                        <div className="space-y-2 text-sm">
                                          <div className="flex justify-between"><span className="text-gray-500">Invoice Number:</span> <span className="font-semibold">{activeInvoice.invoiceNumber}</span></div>
                                          <div className="flex justify-between"><span className="text-gray-500">Amount Due:</span> <span className="font-semibold text-[#2D6A4F]">{activeInvoice.currency} {activeInvoice.grandTotal}</span></div>
                                          <div className="flex justify-between"><span className="text-gray-500">Status:</span> <span className="font-semibold">{activeInvoice.status}</span></div>
                                          <div className="flex justify-between"><span className="text-gray-500">Payment Terms:</span> <span>{activeInvoice.paymentTerms}</span></div>
                                        </div>
                                      ) : (
                                        <div className="text-sm text-gray-500 italic">No invoice generated for this request yet.</div>
                                      )}
                                    </div>

                                    {/* Payment Info */}
                                    <div className="bg-white p-5 rounded-xl border border-[#2D6A4F]/10 shadow-sm">
                                      <h3 className="flex items-center gap-2 font-bold text-[#1B4332] border-b pb-2 mb-3">
                                        <CheckCircle size={18} /> Payment Details
                                      </h3>
                                      {activePayment ? (
                                        <div className="space-y-3 text-sm">
                                          <div className="flex justify-between"><span className="text-gray-500">Method:</span> <span className="font-semibold">{activePayment.paymentMethod}</span></div>
                                          <div className="flex justify-between"><span className="text-gray-500">Reference:</span> <span className="font-mono">{activePayment.transactionReference}</span></div>
                                          <div className="flex justify-between"><span className="text-gray-500">Amount Paid:</span> <span className="font-semibold">{activePayment.amount}</span></div>
                                          <div className="flex justify-between items-center">
                                            <span className="text-gray-500">Status:</span> 
                                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                                              activePayment.status === 'VERIFIED' ? 'bg-green-100 text-green-700' :
                                              activePayment.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                                              'bg-yellow-100 text-yellow-700'
                                            }`}>
                                              {activePayment.status}
                                            </span>
                                          </div>
                                          
                                          {activePayment.status === "PENDING" && (
                                            <div className="flex gap-2 pt-4 mt-2 border-t border-gray-100">
                                              <button 
                                                onClick={() => handleVerify(activePayment.id)}
                                                disabled={actionLoading}
                                                className="flex-1 bg-[#2D6A4F] hover:bg-[#1B4332] text-white py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                                              >
                                                <CheckCircle size={16} /> Verify
                                              </button>
                                              <button 
                                                onClick={() => handleReject(activePayment.id)}
                                                disabled={actionLoading}
                                                className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                                              >
                                                <XCircle size={16} /> Reject
                                              </button>
                                            </div>
                                          )}
                                        </div>
                                      ) : (
                                        <div className="text-sm text-gray-500 italic">No payment submitted for this invoice yet.</div>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </td>
                          </motion.tr>
                        )}
                      </AnimatePresence>
                    </React.Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Wrapper>
  );
}
