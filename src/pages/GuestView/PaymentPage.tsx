import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, CheckCircle, CreditCard, XCircle, Shield } from "lucide-react";
import { submitPayment, getInvoiceById, PaymentPayload } from "@/services/payment.service";

const PAYMENT_METHODS = [
  { label: "Bank Transfer", value: "BANK_TRANSFER" },
  { label: "NEFT", value: "NEFT" },
  { label: "RTGS", value: "RTGS" },
  { label: "IMPS", value: "IMPS" },
  { label: "SWIFT", value: "SWIFT" },
  { label: "Cheque", value: "CHEQUE" },
  { label: "Purchase Order", value: "PURCHASE_ORDER" },
  { label: "Other", value: "OTHER" },
];

export default function PaymentPage() {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authReg, setAuthReg] = useState("");
  const [authError, setAuthError] = useState("");

  const [formData, setFormData] = useState({
    paymentMethod: "BANK_TRANSFER",
    transactionReference: "",
    paymentDate: new Date().toISOString().split("T")[0],
    paymentProof: "",
  });

  useEffect(() => {
    if (!invoiceId) return;
    
    const fetchInvoice = async () => {
      try {
        const res = await getInvoiceById(invoiceId);
        const fetchedInvoice = res.data;
        setInvoice(fetchedInvoice);

        // Magic link auth check
        const urlEmail = searchParams.get("email");
        const urlReg = searchParams.get("reg");
        
        if (fetchedInvoice?.request) {
          const reqEmail = fetchedInvoice.request.moderatorEmail;
          const reqReg = fetchedInvoice.request.registrationNumber;
          
          if (urlEmail === reqEmail && urlReg === reqReg) {
            setIsAuthenticated(true);
            return;
          }
        }


      } catch (err: any) {
        console.warn("Could not fetch invoice details. Backend might not be ready yet.", err);
      } finally {
        setLoading(false);
      }
    };
    fetchInvoice();
  }, [invoiceId, searchParams]);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    
    if (invoice?.request) {
      if (
        authEmail === invoice.request.moderatorEmail && 
        authReg === invoice.request.registrationNumber
      ) {
        setIsAuthenticated(true);
      } else {
        setAuthError("Invalid credentials provided for this invoice.");
      }
    } else {
      setAuthError("Cannot verify right now. Invoice request details missing.");
    }
  };

  const getReferenceLabel = (method: string) => {
    switch (method) {
      case "CHEQUE": return "Cheque Number";
      case "PURCHASE_ORDER": return "PO Number";
      case "SWIFT": return "SWIFT Code";
      case "NEFT":
      case "RTGS":
      case "IMPS":
      case "BANK_TRANSFER": return "UTR / Transaction Reference Number";
      default: return "Transaction Reference";
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceId) return;

    setSubmitting(true);
    setError(null);
    try {
      const payload: PaymentPayload = {
        invoiceId,
        amount: invoice?.grandTotal || 0,
        ...formData,
      };

      await submitPayment(payload);
      setSuccess(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || "Payment submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="max-w-3xl mx-auto py-8 px-4 mt-20">
        
        <button
          onClick={() => navigate("/")}
          className="flex items-center text-[#1B4332] hover:text-[#2D6A4F] mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </button>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-[#2D6A4F]/20">
          <div className="bg-[#1B4332] p-8 text-white flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Submit Payment Details</h1>
              <p className="text-[#FAF9F6]/70">Record your payment for Invoice: {invoice?.invoiceNumber || invoiceId}</p>
            </div>
            <CreditCard className="w-12 h-12 text-[#FF8C42] opacity-80" />
          </div>

          <div className="p-8">
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
                <XCircle className="w-5 h-5 text-red-500" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {loading ? (
              <div className="py-12 text-center text-[#1B4332]/70">Loading invoice details...</div>
            ) : !isAuthenticated ? (
              <div className="max-w-md mx-auto py-6">
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-[#2D6A4F]/10 rounded-full flex items-center justify-center mx-auto mb-4 text-[#2D6A4F]">
                    <Shield size={32} />
                  </div>
                  <h2 className="text-2xl font-bold text-[#1B4332] mb-2">Verification Required</h2>
                  <p className="text-sm text-[#1B4332]/70">
                    To access this invoice and submit payment details, please verify your identity.
                  </p>
                </div>
                
                <form onSubmit={handleAuth} className="space-y-4">
                  {authError && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center">
                      {authError}
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-semibold text-[#1B4332] mb-1">Moderator Email</label>
                    <input 
                      type="email" 
                      value={authEmail} 
                      onChange={e => setAuthEmail(e.target.value)}
                      required 
                      className="w-full border-2 border-[#2D6A4F]/20 rounded-xl p-3 bg-white focus:outline-none focus:border-[#2D6A4F]"
                      placeholder="email@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#1B4332] mb-1">Company Registration Number</label>
                    <input 
                      type="text" 
                      value={authReg} 
                      onChange={e => setAuthReg(e.target.value)}
                      required 
                      className="w-full border-2 border-[#2D6A4F]/20 rounded-xl p-3 bg-white focus:outline-none focus:border-[#2D6A4F]"
                      placeholder="Registration No."
                    />
                  </div>
                  <button type="submit" className="w-full bg-[#2D6A4F] text-white py-3 rounded-xl font-bold hover:bg-[#1B4332] transition-colors mt-4">
                    Verify & Access
                  </button>
                </form>
              </div>
            ) : success ? (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
                <CheckCircle className="w-20 h-20 text-[#2D6A4F] mx-auto mb-6" />
                <h2 className="text-3xl font-bold text-[#1B4332] mb-4">Payment Recorded!</h2>
                <p className="text-[#1B4332]/70 mb-6 max-w-lg mx-auto">
                  Your payment details have been successfully submitted for verification. We will process it shortly.
                </p>
                <button
                  onClick={() => navigate("/")}
                  className="bg-[#2D6A4F] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#1B4332] transition-colors"
                >
                  Return to Home
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {invoice && (
                  <div className="bg-[#FAF9F6] p-6 rounded-2xl border border-[#2D6A4F]/20 flex justify-between items-center mb-8">
                    <div>
                      <p className="text-sm text-[#1B4332]/70">Amount Due</p>
                      <p className="text-3xl font-bold text-[#2D6A4F]">
                        {invoice.currency} {invoice.grandTotal}
                      </p>
                    </div>
                    <div className="text-right hidden sm:block">
                      <p className="text-sm text-[#1B4332]/70">Invoice Date</p>
                      <p className="font-semibold text-[#1B4332]">
                        {new Date(invoice.invoiceDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-[#1B4332] mb-2">Payment Method</label>
                    <select
                      name="paymentMethod"
                      value={formData.paymentMethod}
                      onChange={handleInputChange}
                      className="w-full border-2 border-[#2D6A4F]/20 rounded-xl p-3 bg-white focus:outline-none focus:border-[#2D6A4F] transition-colors"
                    >
                      {PAYMENT_METHODS.map((method) => (
                        <option key={method.value} value={method.value}>{method.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#1B4332] mb-2">Payment Date</label>
                    <input
                      type="date"
                      name="paymentDate"
                      value={formData.paymentDate}
                      onChange={handleInputChange}
                      className="w-full border-2 border-[#2D6A4F]/20 rounded-xl p-3 bg-white focus:outline-none focus:border-[#2D6A4F] transition-colors"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1B4332] mb-2">
                    {getReferenceLabel(formData.paymentMethod)}
                  </label>
                  <input
                    type="text"
                    name="transactionReference"
                    value={formData.transactionReference}
                    onChange={handleInputChange}
                    placeholder="e.g. UTR1234567890"
                    className="w-full border-2 border-[#2D6A4F]/20 rounded-xl p-3 bg-white focus:outline-none focus:border-[#2D6A4F] transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1B4332] mb-2">
                    Payment Proof (URL)
                  </label>
                  <input
                    type="url"
                    name="paymentProof"
                    value={formData.paymentProof}
                    onChange={handleInputChange}
                    placeholder="https://link-to-your-receipt-or-document.com"
                    className="w-full border-2 border-[#2D6A4F]/20 rounded-xl p-3 bg-white focus:outline-none focus:border-[#2D6A4F] transition-colors"
                  />
                  <p className="text-xs text-[#1B4332]/70 mt-2">
                    Please provide a link to the receipt or confirmation document.
                  </p>
                </div>

                <div className="pt-6 border-t border-[#2D6A4F]/20 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-[#2D6A4F] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#1B4332] transition-colors disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Submit Payment Details"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
