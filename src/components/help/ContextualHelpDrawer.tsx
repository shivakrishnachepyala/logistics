import React, { useState, useEffect } from 'react';
import { AppIcon } from '../common/AppIcon';
import { getContextualFaq, getFaqById, recordFaqFeedback, hasVotedForFaq } from '../../data/mockFaq';
import type { FAQItem } from '../../types/faq';
import { SupportInquiryModal } from './SupportInquiryModal';

interface ContextualHelpDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  triggerKey?: string;
  faqId?: string;
  title?: string;
  referenceId?: string;
}

export const ContextualHelpDrawer: React.FC<ContextualHelpDrawerProps> = ({
  isOpen,
  onClose,
  triggerKey,
  faqId,
  title,
  referenceId,
}) => {
  const [faq, setFaq] = useState<FAQItem | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [voteType, setVoteType] = useState<'helpful' | 'not_helpful' | null>(null);
  const [showInquiryModal, setShowInquiryModal] = useState(false);

  useEffect(() => {
    if (isOpen) {
      let matched: FAQItem | null = null;
      if (faqId) {
        matched = getFaqById(faqId) || null;
      } else if (triggerKey) {
        matched = getContextualFaq(triggerKey) || null;
      }
      setFaq(matched);
      if (matched) {
        setHasVoted(hasVotedForFaq(matched.id));
      } else {
        setHasVoted(false);
      }
      setVoteType(null);
    }
  }, [isOpen, triggerKey, faqId]);

  if (!isOpen) return null;

  const handleVote = (isHelpful: boolean) => {
    if (!faq || hasVoted) return;
    recordFaqFeedback(faq.id, isHelpful);
    setHasVoted(true);
    setVoteType(isHelpful ? 'helpful' : 'not_helpful');
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
        <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
          <div className="w-screen max-w-md md:max-w-xl bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col h-full transform transition-all duration-300">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/40">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold">
                  <AppIcon name="help" className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">
                    {title || 'Knowledge Base Guidance'}
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {faq?.categoryName || 'VEXIVON Operational Guide'}
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              >
                <AppIcon name="x" className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {faq ? (
                <>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-800/50">
                        {faq.categoryName}
                      </span>
                      {faq.isPopular && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50">
                          Popular Topic
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {faq.question}
                    </h2>
                  </div>

                  {/* Structured Answer formatting */}
                  <div className="prose prose-sm dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-slate-800/30 p-4 rounded-xl border border-slate-200/60 dark:border-slate-800">
                    {faq.answer}
                  </div>

                  {/* Context Triggers Tags */}
                  {faq.tags && faq.tags.length > 0 && (
                    <div className="pt-2">
                      <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-2">
                        Relevant Topics
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {faq.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 text-xs rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Feedback Section */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                        Was this guidance helpful?
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Help us improve dispatch instructions
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleVote(true)}
                        disabled={hasVoted}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 border transition-all ${
                          voteType === 'helpful'
                            ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                        } disabled:opacity-75`}
                      >
                        <AppIcon name="check" className="w-3.5 h-3.5 text-emerald-500" />
                        Yes ({faq.helpfulCount + (voteType === 'helpful' ? 1 : 0)})
                      </button>
                      <button
                        onClick={() => handleVote(false)}
                        disabled={hasVoted}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 border transition-all ${
                          voteType === 'not_helpful'
                            ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-rose-500'
                        } disabled:opacity-75`}
                      >
                        <AppIcon name="x" className="w-3.5 h-3.5 text-rose-500" />
                        No
                      </button>
                    </div>
                  </div>

                  {/* Need more help CTA */}
                  <div className="p-4 rounded-xl bg-orange-50/80 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/30 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-orange-900 dark:text-orange-200">
                        Still need intervention?
                      </h4>
                      <p className="text-[11px] text-orange-700 dark:text-orange-300">
                        Our regional dispatch controllers can review this case directly.
                      </p>
                    </div>
                    <button
                      onClick={() => setShowInquiryModal(true)}
                      className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold shadow-sm transition-colors shrink-0"
                    >
                      Raise Ticket
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                    <AppIcon name="help" className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">Topic Not Found</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
                      We couldn't locate a specific matching guide for "{triggerKey || faqId}".
                    </p>
                  </div>
                  <div className="flex justify-center gap-2">
                    <a
                      href="/help"
                      className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200"
                    >
                      Browse Full Help Center
                    </a>
                    <button
                      onClick={() => setShowInquiryModal(true)}
                      className="px-4 py-2 text-xs font-semibold rounded-xl bg-orange-600 hover:bg-orange-500 text-white"
                    >
                      Contact Support
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <a href="/help" className="text-orange-600 dark:text-orange-400 font-semibold hover:underline flex items-center gap-1">
                Open Full Help Center <AppIcon name="external-link" className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={onClose}
                className="px-4 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>

      {showInquiryModal && (
        <SupportInquiryModal
          isOpen={showInquiryModal}
          onClose={() => setShowInquiryModal(false)}
          initialCategory={faq?.categoryId || 'general'}
          initialReferenceId={referenceId}
          initialFaqId={faq?.id}
          initialFaqTitle={faq?.question}
        />
      )}
    </>
  );
};
