import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Building, User, Briefcase, Plus, Trash2, CheckCircle, ChevronRight, ChevronLeft, ArrowRight, XCircle } from "lucide-react";

import { useNavigate } from "react-router-dom";
import { createEnterpriseRequest, generateInvoice, EnterpriseRequestPayload } from "@/services/enterpriseRequest.service";

const STEPS = ["Organization", "Moderator", "Commercials", "Programs", "Confirm"];

export default function RequestQuote() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [invoiceData, setInvoiceData] = useState<any>(null);

  // Form State
  const [formData, setFormData] = useState<EnterpriseRequestPayload>({
    organizationName: "",
    organizationType: "UNIVERSITY",
    registrationNumber: "",
    gstNumber: "",
    billingAddress: "",
    country: "",
    state: "",
    city: "",
    timezone: "UTC",
    moderatorName: "",
    moderatorEmail: "",
    moderatorPhone: "",
    contractDuration: 12,
    billingCycle: "ANNUAL",
    estimatedSeatCount: 0,
    accounts: [],
  });



  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "contractDuration" || name === "estimatedSeatCount" ? Number(value) : value,
    }));
  };

  const handleAccountChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const newAccounts = [...formData.accounts];
    newAccounts[index] = {
      ...newAccounts[index],
      [name]: name === "programSlots" ? Number(value) : value,
    };
    setFormData((prev) => ({ ...prev, accounts: newAccounts }));
  };

  const addAccount = () => {
    setFormData((prev) => ({
      ...prev,
      accounts: [
        ...prev.accounts,
        { programName: "", programSlots: 1, coordinatorName: "", coordinatorEmail: "", coordinatorPhone: "" },
      ],
    }));
  };

  const removeAccount = (index: number) => {
    const newAccounts = formData.accounts.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, accounts: newAccounts }));
  };

  const nextStep = () => {
    if (currentStep < STEPS.length - 1) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const submitQuote = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Create Request
      const requestRes = await createEnterpriseRequest(formData);
      const requestId = requestRes?.data?.id;

      if (!requestId) {
        throw new Error("Failed to retrieve request ID from response.");
      }

      // 2. Generate Invoice immediately
      const paymentTermMap: Record<string, string> = {
        "Due on receipt": "IMMEDIATE",
        "Net 15 Days": "NET_15",
        "Net 30 Days": "NET_30",
        "Net 45 Days": "NET_45",
        "Net 60 Days": "NET_60",
      };
      const selectedLabel = formData.billingCycle === "ANNUAL" ? "Net 30 Days" : "Due on receipt";

      const invoiceRes = await generateInvoice(requestId, {
        paymentTerms: paymentTermMap[selectedLabel],
        remarks: "Auto-generated upon request quote submission",
      });

      const fullInvoiceData = {
        ...invoiceRes?.data,
        organizationName: formData.organizationName,
        billingAddress: formData.billingAddress,
        contractDuration: formData.contractDuration,
      };

      setInvoiceData(fullInvoiceData);

      setSuccess(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="max-w-4xl mx-auto py-8 px-4 mt-20">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-[#2D6A4F]/20">
          {/* Header & Stepper */}
          <div className="bg-[#1B4332] p-8 text-white">
            <h1 className="text-3xl font-bold mb-2">Request a Quote</h1>
            <p className="text-[#2D6A4F]/10 mb-8">Tell us about your organization and the programs you need.</p>
            
            <div className="flex items-center justify-between relative">
              <div className="absolute left-0 top-1/2 w-full h-1 bg-white/20 -z-0 rounded" />
              {STEPS.map((step, idx) => (
                <div key={idx} className="relative z-10 flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${
                      currentStep >= idx ? "bg-[#2D6A4F] text-white ring-4 ring-[#1B4332]" : "bg-white text-[#1B4332]"
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <span className={`mt-2 text-xs font-semibold ${currentStep >= idx ? "text-white" : "text-white/50"}`}>
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-8">
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
                <XCircle className="w-5 h-5 text-red-500" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {success ? (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
                <CheckCircle className="w-20 h-20 text-[#2D6A4F] mx-auto mb-6" />
                <h2 className="text-3xl font-bold text-[#1B4332] mb-4">Quote Submitted Successfully!</h2>
                <p className="text-[#1B4332]/70 mb-6 max-w-lg mx-auto">
                  Your request has been recorded. An invoice has been automatically generated for your reference.
                </p>
                {invoiceData && (
                  <div className="bg-white p-8 rounded-2xl max-w-2xl mx-auto text-left shadow-2xl border border-[#2D6A4F]/20 relative overflow-hidden">
                    {/* Decorative Header */}
                    <div className="absolute top-0 left-0 w-full h-3 bg-gradient-to-r from-[#1B4332] via-[#2D6A4F] to-[#40916C]"></div>
                    
                    <div className="flex justify-between items-start mb-8 pt-4 border-b border-[#2D6A4F]/10 pb-6">
                      <div>
                        <h3 className="text-2xl font-bold text-[#1B4332] mb-1">INVOICE</h3>
                        <p className="text-sm font-mono text-[#1B4332]/60">{invoiceData.invoiceNumber}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                          invoiceData.status === 'GENERATED' ? 'bg-yellow-100 text-yellow-700' :
                          invoiceData.status === 'PAID' ? 'bg-green-100 text-green-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {invoiceData.status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-8 mb-8 text-sm">
                      <div>
                        <p className="text-[#1B4332]/50 font-semibold mb-2 uppercase tracking-wide text-xs">Billed To</p>
                        <p className="font-bold text-[#1B4332] text-lg">{invoiceData.organizationName}</p>
                        <p className="text-[#1B4332]/80 mt-1 whitespace-pre-wrap leading-relaxed">{invoiceData.billingAddress}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[#1B4332]/50 font-semibold mb-2 uppercase tracking-wide text-xs">Contract Details</p>
                        <p className="font-semibold text-[#1B4332]">Duration: <span className="font-normal">{invoiceData.contractDuration} Months</span></p>
                        <p className="font-semibold text-[#1B4332] mt-1">Terms: <span className="font-normal">{invoiceData.paymentTerms}</span></p>
                      </div>
                    </div>
                    
                    <div className="bg-[#FAF9F6] rounded-xl p-6 border border-[#2D6A4F]/10 mb-8">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-[#1B4332]/70 font-medium">Subtotal</span>
                          <span className="font-semibold text-[#1B4332] text-lg">{invoiceData.currency} {invoiceData.subtotal}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-[#1B4332]/70 font-medium">Tax</span>
                          <span className="font-semibold text-[#1B4332] text-lg">{invoiceData.currency} {invoiceData.tax}</span>
                        </div>
                        {invoiceData.discount > 0 && (
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-[#1B4332]/70 font-medium">Discount</span>
                            <span className="font-semibold text-green-600 text-lg">-{invoiceData.currency} {invoiceData.discount}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="border-t-2 border-dashed border-[#2D6A4F]/20 mt-6 pt-6 flex justify-between items-center">
                        <span className="font-black text-[#1B4332] text-lg uppercase tracking-wide">Total Payable</span>
                        <span className="font-black text-3xl text-[#2D6A4F]">{invoiceData.currency} {invoiceData.grandTotal}</span>
                      </div>
                    </div>

                    <div className="text-center text-xs text-[#1B4332]/50 mt-4 italic">
                      This is a computer generated invoice and does not require a physical signature.
                    </div>
                  </div>
                )}
                
                <div className="mt-8 flex justify-center">
                  {invoiceData && (
                    <button
                      onClick={() => navigate(`/payment/${invoiceData.id}`)}
                      className="bg-[#2D6A4F] text-white px-10 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl hover:bg-[#1B4332] hover:-translate-y-1 transition-all flex items-center gap-2"
                    >
                      Proceed to Payment <ArrowRight className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </motion.div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Step 1: Organization Details */}
                  {currentStep === 0 && (
                    <div className="space-y-6">
                      <div className="flex items-center gap-2 text-[#1B4332] mb-6 border-b pb-3">
                        <Building className="w-5 h-5" />
                        <h2 className="text-xl font-bold">Organization Details</h2>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-semibold text-[#1B4332] mb-2">Organization Name *</label>
                          <input required type="text" name="organizationName" value={formData.organizationName} onChange={handleInputChange} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-3 rounded-xl focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none" placeholder="e.g. Acme University" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-[#1B4332] mb-2">Organization Type *</label>
                          <select name="organizationType" value={formData.organizationType} onChange={handleInputChange} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-3 rounded-xl focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none">
                            <option value="UNIVERSITY">University</option>
                            <option value="CORPORATE">Corporate</option>
                            <option value="GOVERNMENT">Government</option>
                            <option value="STARTUP">Startup</option>
                            <option value="NGO">NGO</option>
                            <option value="RESEARCH_INSTITUTE">Research Institute</option>
                            <option value="OTHER">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-[#1B4332] mb-2">Registration Number</label>
                          <input type="text" name="registrationNumber" value={formData.registrationNumber} onChange={handleInputChange} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-3 rounded-xl focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none" placeholder="Registration No." />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-[#1B4332] mb-2">GST Number</label>
                          <input type="text" name="gstNumber" value={formData.gstNumber} onChange={handleInputChange} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-3 rounded-xl focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none" placeholder="GST No." />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-semibold text-[#1B4332] mb-2">Billing Address *</label>
                          <textarea required name="billingAddress" value={formData.billingAddress} onChange={handleInputChange} rows={3} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-3 rounded-xl focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none" placeholder="Complete address..." />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-[#1B4332] mb-2">Country *</label>
                          <input required type="text" name="country" value={formData.country} onChange={handleInputChange} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-3 rounded-xl focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none" placeholder="e.g. India" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-[#1B4332] mb-2">State *</label>
                          <input required type="text" name="state" value={formData.state} onChange={handleInputChange} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-3 rounded-xl focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none" placeholder="State" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-[#1B4332] mb-2">City *</label>
                          <input required type="text" name="city" value={formData.city} onChange={handleInputChange} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-3 rounded-xl focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none" placeholder="City" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-[#1B4332] mb-2">Timezone *</label>
                          <input required type="text" name="timezone" value={formData.timezone} onChange={handleInputChange} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-3 rounded-xl focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none" placeholder="e.g. Asia/Kolkata" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Moderator Details */}
                  {currentStep === 1 && (
                    <div className="space-y-6">
                      <div className="flex items-center gap-2 text-[#1B4332] mb-6 border-b pb-3">
                        <User className="w-5 h-5" />
                        <h2 className="text-xl font-bold">Moderator Details</h2>
                      </div>
                      <p className="text-sm text-[#1B4332]/70 mb-6">The primary contact person for this request.</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                          <label className="block text-sm font-semibold text-[#1B4332] mb-2">Full Name *</label>
                          <input required type="text" name="moderatorName" value={formData.moderatorName} onChange={handleInputChange} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-3 rounded-xl focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none" placeholder="Moderator Name" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-[#1B4332] mb-2">Email Address *</label>
                          <input required type="email" name="moderatorEmail" value={formData.moderatorEmail} onChange={handleInputChange} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-3 rounded-xl focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none" placeholder="email@example.com" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-[#1B4332] mb-2">Phone Number *</label>
                          <input required type="text" name="moderatorPhone" value={formData.moderatorPhone} onChange={handleInputChange} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-3 rounded-xl focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none" placeholder="+1234567890" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Commercial Details */}
                  {currentStep === 2 && (
                    <div className="space-y-6">
                      <div className="flex items-center gap-2 text-[#1B4332] mb-6 border-b pb-3">
                        <Briefcase className="w-5 h-5" />
                        <h2 className="text-xl font-bold">Commercials</h2>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-semibold text-[#1B4332] mb-2">Billing Cycle *</label>
                          <select name="billingCycle" value={formData.billingCycle} onChange={handleInputChange} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-3 rounded-xl focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none">
                            <option value="MONTHLY">Monthly</option>
                            <option value="QUARTERLY">Quarterly</option>
                            <option value="HALF_YEARLY">Half Yearly</option>
                            <option value="ANNUAL">Annual</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-[#1B4332] mb-2">Contract Duration (Months)</label>
                          <input type="number" name="contractDuration" value={formData.contractDuration} onChange={handleInputChange} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-3 rounded-xl focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none" placeholder="12" />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-semibold text-[#1B4332] mb-2">Estimated Seat Count *</label>
                          <input required type="number" name="estimatedSeatCount" value={formData.estimatedSeatCount} onChange={handleInputChange} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-3 rounded-xl focus:ring-2 focus:ring-[#2D6A4F] focus:outline-none" placeholder="500" />
                          <p className="text-xs text-[#1B4332]/70 mt-2">The total number of users expected on the platform.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 4: Programs */}
                  {currentStep === 3 && (
                    <div className="space-y-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-3 mb-6">
                        <div className="flex items-center gap-2 text-[#1B4332]">
                          <Briefcase className="w-5 h-5" />
                          <h2 className="text-xl font-bold">Programs & Accounts</h2>
                        </div>
                        <button
                          onClick={addAccount}
                          className="flex items-center gap-2 bg-[#2D6A4F]/10 text-[#1B4332] px-4 py-2 rounded-xl font-semibold hover:bg-[#2D6A4F] hover:text-white transition-colors"
                        >
                          <Plus className="w-4 h-4" /> Add Program
                        </button>
                      </div>

                      {formData.accounts.length === 0 ? (
                        <div className="text-center py-10 bg-[#FAF9F6] rounded-2xl border border-dashed border-[#2D6A4F]/20">
                          <p className="text-[#1B4332]/70 mb-4">No programs added yet.</p>
                          <button onClick={addAccount} className="bg-[#2D6A4F] text-white px-6 py-2 rounded-xl font-semibold">
                            Add your first program
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {formData.accounts.map((acc, index) => (
                            <div key={index} className="bg-white border border-[#2D6A4F]/20 rounded-2xl p-6 relative shadow-sm hover:shadow-md transition-shadow">
                              <button
                                onClick={() => removeAccount(index)}
                                className="absolute top-4 right-4 p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                              <h3 className="font-bold text-[#1B4332] mb-4 border-b border-[#2D6A4F]/20 pb-2 inline-block">Program {index + 1}</h3>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-xs font-semibold text-[#1B4332] mb-1">Program Name *</label>
                                  <input required type="text" name="programName" value={acc.programName} onChange={(e) => handleAccountChange(index, e)} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-2.5 rounded-lg text-sm" placeholder="e.g. IT Track" />
                                </div>
                                <div>
                                  <label className="block text-xs font-semibold text-[#1B4332] mb-1">Slots *</label>
                                  <input required type="number" name="programSlots" value={acc.programSlots} onChange={(e) => handleAccountChange(index, e)} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-2.5 rounded-lg text-sm" />
                                </div>
                                <div>
                                  <label className="block text-xs font-semibold text-[#1B4332] mb-1">Coordinator Name *</label>
                                  <input required type="text" name="coordinatorName" value={acc.coordinatorName} onChange={(e) => handleAccountChange(index, e)} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-2.5 rounded-lg text-sm" placeholder="Name" />
                                </div>
                                <div>
                                  <label className="block text-xs font-semibold text-[#1B4332] mb-1">Coordinator Email *</label>
                                  <input required type="email" name="coordinatorEmail" value={acc.coordinatorEmail} onChange={(e) => handleAccountChange(index, e)} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-2.5 rounded-lg text-sm" placeholder="Email" />
                                </div>
                                <div className="md:col-span-2">
                                  <label className="block text-xs font-semibold text-[#1B4332] mb-1">Coordinator Phone</label>
                                  <input type="text" name="coordinatorPhone" value={acc.coordinatorPhone} onChange={(e) => handleAccountChange(index, e)} className="w-full bg-[#FAF9F6] border border-[#2D6A4F]/20 p-2.5 rounded-lg text-sm" placeholder="Phone" />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Step 5: Confirmation */}
                  {currentStep === 4 && (
                    <div className="space-y-6">
                      <div className="text-center py-6 border-b border-[#2D6A4F]/20 mb-6">
                        <CheckCircle className="w-16 h-16 text-[#2D6A4F] mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-[#1B4332]">Review & Submit</h2>
                        <p className="text-[#1B4332]/70 max-w-lg mx-auto mt-2">
                          Please review your quote details before submitting. Upon submission, an invoice will be generated automatically based on your selected billing cycle.
                        </p>
                      </div>

                      <div className="bg-[#FAF9F6] rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                        <div>
                          <h4 className="font-bold text-[#1B4332] mb-3 text-base">Organization</h4>
                          <p><span className="text-[#1B4332]/70">Name:</span> {formData.organizationName}</p>
                          <p><span className="text-[#1B4332]/70">Type:</span> {formData.organizationType}</p>
                          <p><span className="text-[#1B4332]/70">Location:</span> {formData.city}, {formData.country}</p>
                        </div>
                        <div>
                          <h4 className="font-bold text-[#1B4332] mb-3 text-base">Commercials</h4>
                          <p><span className="text-[#1B4332]/70">Cycle:</span> {formData.billingCycle}</p>
                          <p><span className="text-[#1B4332]/70">Seats:</span> {formData.estimatedSeatCount}</p>
                          <p><span className="text-[#1B4332]/70">Programs:</span> {formData.accounts.length}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </div>

          {/* Footer Controls */}
          {!success && (
            <div className="bg-gray-50 border-t border-[#2D6A4F]/20 p-6 flex justify-between items-center rounded-b-3xl">
              <button
                onClick={prevStep}
                disabled={currentStep === 0 || loading}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-colors ${
                  currentStep === 0 ? "text-gray-400 cursor-not-allowed" : "text-[#1B4332] bg-white border border-[#2D6A4F]/20 hover:bg-[#FAF9F6]"
                }`}
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              
              {currentStep < STEPS.length - 1 ? (
                <button
                  onClick={nextStep}
                  className="flex items-center gap-2 px-6 py-3 bg-[#2D6A4F] text-white rounded-xl font-semibold hover:bg-[#1B4332] transition-colors"
                >
                  Continue <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={submitQuote}
                  disabled={loading}
                  className="flex items-center gap-2 px-8 py-3 bg-[#1B4332] text-white rounded-xl font-semibold hover:bg-black transition-colors disabled:opacity-70"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      Processing...
                    </div>
                  ) : (
                    <>Submit Request <ArrowRight className="w-4 h-4" /></>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
