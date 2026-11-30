import React, { useState, useEffect } from 'react';
import { AppIcon } from '../common/AppIcon';
import { saveSupportTicket } from '../../data/mockFaq';
import type { SupportTicketDraft } from '../../types/faq';

interface SupportInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategory?: string;
  initialReferenceId?: string;
  initialFaqId?: string;
  initialFaqTitle?: string;
  initialSubject?: string;
}

export const SupportInquiryModal: React.FC<SupportInquiryModalProps> = ({
  isOpen,
  onClose,
  initialCategory = 'general',
  initialReferenceId = '',
  initialFaqId = '',
  initialFaqTitle = '',
  initialSubject = '',
}) => {
  const [category, setCategory] = useState(initialCategory);
  const [referenceId, setReferenceId] = useState(initialReferenceId);
  const [subject, setSubject] = useState(initialSubject);
  const [description, setDescription] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<SupportTicketDraft | null>(null);
  const [copiedTicket, setCopiedTicket] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCategory(initialCategory);
      setReferenceId(initialReferenceId);
      setSubject(initialSubject || (initialFaqTitle ? `Inquiry regarding: ${initialFaqTitle}` : ''));
      setSubmittedTicket(null);
      setCopiedTicket(false);
    }
  }, [isOpen, initialCategory, initialReferenceId, initialFaqTitle, initialSubject]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !subject || !description) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const year = new Date().getFullYear();
      const randomNum = Math.floor(10000 + Math.random() * 90000);
      const ticketNumber = `TKT-${year}-${randomNum}`;

      const newTicket: SupportTicketDraft = {
        id: `tkt-${Date.now()}`,
        ticketNumber,
        category,
        faqReferenceId: initialFaqId || undefined,
        faqTitle: initialFaqTitle || undefined,
        shipmentId: referenceId.startsWith('FLX') || referenceId.startsWith('VEL') ? referenceId : undefined,
        carrierId: referenceId.startsWith('CRR') ? referenceId : undefined,
        claimId: referenceId.startsWith('CLM') ? referenceId : undefined,
        subject,
        description,
        contactName,
        contactEmail,
        contactPhone: contactPhone || '+91 ',
        priority,
        status: 'submitted',
        createdAt: new Date().toISOString(),
      };

      saveSupportTicket(newTicket);
      setSubmittedTicket(newTicket);
      setIsSubmitting(false);
    }, 400);
  };

  const handleCopyTicket = () => {
    if (submittedTicket) {
      navigator.clipboard.writeText(submittedTicket.ticketNumber);
      setCopiedTicket(true);
      setTimeout(() => setCopiedTicket(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold">
              <AppIcon name="help" className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                {submittedTicket ? 'Inquiry Submitted' : 'VEXIVON Support Desk'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {submittedTicket
                  ? 'Your ticket is logged with the 24x7 Operations Control Room'
                  : 'Raise an operational inquiry, claims request, or verification review'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <AppIcon name="x" className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          {submittedTicket ? (
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <AppIcon name="check-circle" className="w-10 h-10" />
              </div>

              <div>
                <h4 className="text-xl font-bold text-slate-900 dark:text-white">Ticket Registered Successfully</h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-md mx-auto">
                  Our regional freight dispatch controller has received your inquiry. A formal confirmation has been sent to{' '}
                  <span className="font-medium text-slate-900 dark:text-white">{submittedTicket.contactEmail}</span>.
                </p>
              </div>

              {/* Reference Box */}
              <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 rounded-xl p-4 max-w-md mx-auto flex items-center justify-between">
                <div className="text-left">
                  <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold block">
                    Ticket Reference Number
                  </span>
                  <span className="text-lg font-mono font-bold text-orange-600 dark:text-orange-400">
                    {submittedTicket.ticketNumber}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyTicket}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-orange-500 hover:text-orange-500 transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  <AppIcon name="download" className="w-3.5 h-3.5" />
                  {copiedTicket ? 'Copied!' : 'Copy ID'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-left max-w-md mx-auto text-xs bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200/60 dark:border-slate-800">
                <div>
                  <span className="text-slate-400 block">Priority:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 uppercase">{submittedTicket.priority}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Response SLA:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">&lt; 2 Operational Hours</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Assigned Control Room:</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">National NOC (Secunderabad)</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Helpline:</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300">+91 6303766064</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-semibold text-sm transition-colors shadow-lg shadow-orange-600/20"
                >
                  Close & Return to Portal
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {initialFaqTitle && (
                <div className="p-3 bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/30 rounded-xl flex items-start gap-2.5 text-xs text-orange-900 dark:text-orange-200">
                  <AppIcon name="info" className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Linked Knowledge Base Article:</span> {initialFaqTitle}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="general">General Operations & Account</option>
                    <option value="booking">Freight Booking & Tariffs</option>
                    <option value="tracking">Shipment Tracking & Delay</option>
                    <option value="carrier_verification">Carrier Onboarding & Audit</option>
                    <option value="driver_verification">Driver KYC & Sarathi DL</option>
                    <option value="vehicle_compliance">Vehicle Fitness & Vahan RC</option>
                    <option value="trust_protection">Trust Before Transport Policy</option>
                    <option value="insurance_claims">Cargo Shield & Claims Settlement</option>
                    <option value="technical_support">Technical Platform Support</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Reference Identifier (Optional)
                  </label>
                  <input
                    type="text"
                    value={referenceId}
                    onChange={(e) => setReferenceId(e.target.value)}
                    placeholder="e.g. FLX-8829-JPR, CRR-1002, CLM-2026-001"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Subject / Summary <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary of your inquiry or issue"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Detailed Description <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide details about what you need assistance with (location, consignment status, error message, etc.)..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Your Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Arun Kumar"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Work Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="arun@logistics.in"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Urgency Level
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['low', 'medium', 'high', 'urgent'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setPriority(lvl)}
                      className={`py-1.5 text-xs font-semibold rounded-lg capitalize border transition-all ${
                        priority === lvl
                          ? lvl === 'urgent'
                            ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                            : lvl === 'high'
                            ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                            : 'bg-orange-500 text-white border-orange-500 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <AppIcon name="clock" className="w-3.5 h-3.5 text-slate-400" />
                  National Helpdesk: +91 6303766064 (24x7)
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-sm font-semibold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 text-sm font-semibold rounded-xl bg-orange-600 hover:bg-orange-500 text-white transition-colors shadow-md shadow-orange-600/20 disabled:opacity-60 flex items-center gap-2"
                  >
                    {isSubmitting && <AppIcon name="refresh" className="w-4 h-4 animate-spin" />}
                    {isSubmitting ? 'Submitting...' : 'Submit Inquiry'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
