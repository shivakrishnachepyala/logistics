import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { AppIcon } from '../components/common/AppIcon';
import {
  getFaqCategories,
  getFaqs,
  recordFaqFeedback,
  hasVotedForFaq,
} from '../data/mockFaq';
import type { FAQCategory, FAQItem } from '../types/faq';
import { SupportInquiryModal } from '../components/help/SupportInquiryModal';
import { getManagerSession, canManageFaqs } from '../utils/managerAuth';

export const HelpCenterPage: React.FC = () => {
  const navigate = useNavigate();
  const [managerSession, setManagerSession] = useState(() => getManagerSession());

  useEffect(() => {
    const handleAuth = () => setManagerSession(getManagerSession());
    window.addEventListener('vexivon_manager_auth_update', handleAuth);
    window.addEventListener('freightline_storage_update', handleAuth);
    window.addEventListener('storage', handleAuth);
    return () => {
      window.removeEventListener('vexivon_manager_auth_update', handleAuth);
      window.removeEventListener('freightline_storage_update', handleAuth);
      window.removeEventListener('storage', handleAuth);
    };
  }, []);

  const handleManageFaqsClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!managerSession || !managerSession.isAuthenticated) {
      navigate('/manager/login?redirect=' + encodeURIComponent('/manager/help/manage'));
      return;
    }
    navigate('/manager/help/manage');
  };

  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategoryParam = searchParams.get('category') || 'all';
  const initialQueryParam = searchParams.get('q') || '';
  const initialFaqParam = searchParams.get('id') || '';

  const [categories, setCategories] = useState<FAQCategory[]>(() => getFaqCategories());
  const [faqs, setFaqs] = useState<FAQItem[]>(() => getFaqs({ status: 'published' }));

  const [searchQuery, setSearchQuery] = useState(initialQueryParam);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategoryParam);
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [onlyPopular, setOnlyPopular] = useState<boolean>(false);
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(initialFaqParam || null);

  // Voting state per FAQ
  const [votedMap, setVotedMap] = useState<Record<string, 'helpful' | 'not_helpful'>>({});

  // Support Inquiry Modal
  const [supportModalState, setSupportModalState] = useState<{
    isOpen: boolean;
    faqId?: string;
    faqTitle?: string;
    category?: string;
  }>({ isOpen: false });

  // Sync listener on storage changes
  useEffect(() => {
    const handleUpdate = () => {
      setCategories(getFaqCategories());
      setFaqs(getFaqs({ status: 'published' }));
    };
    window.addEventListener('freightline_storage_update', handleUpdate);
    return () => window.removeEventListener('freightline_storage_update', handleUpdate);
  }, []);

  // Update URL params when search/category changes
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategory && selectedCategory !== 'all') params.set('category', selectedCategory);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (expandedFaqId) params.set('id', expandedFaqId);
    setSearchParams(params, { replace: true });
  }, [selectedCategory, searchQuery, expandedFaqId, setSearchParams]);

  // Extract all unique tags
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    faqs.forEach((f) => {
      f.tags?.forEach((t) => tagSet.add(t));
    });
    return Array.from(tagSet).sort();
  }, [faqs]);

  // Filtered FAQs
  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      // Category filter
      if (selectedCategory !== 'all' && faq.categoryId !== selectedCategory) {
        return false;
      }
      // Tag filter
      if (selectedTag !== 'all' && !faq.tags?.includes(selectedTag)) {
        return false;
      }
      // Popular filter
      if (onlyPopular && !faq.isPopular) {
        return false;
      }
      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const inQuestion = faq.question.toLowerCase().includes(q);
        const inAnswer = faq.answer.toLowerCase().includes(q);
        const inKeywords = faq.keywords?.some((k) => k.toLowerCase().includes(q));
        const inTags = faq.tags?.some((t) => t.toLowerCase().includes(q));
        const inCategory = faq.categoryName.toLowerCase().includes(q);
        return inQuestion || inAnswer || inKeywords || inTags || inCategory;
      }
      return true;
    });
  }, [faqs, selectedCategory, selectedTag, onlyPopular, searchQuery]);

  const handleToggleAccordion = (id: string) => {
    setExpandedFaqId((prev) => (prev === id ? null : id));
  };

  const handleVote = (faqId: string, isHelpful: boolean) => {
    if (votedMap[faqId] || hasVotedForFaq(faqId)) return;
    recordFaqFeedback(faqId, isHelpful);
    setVotedMap((prev) => ({
      ...prev,
      [faqId]: isHelpful ? 'helpful' : 'not_helpful',
    }));
    // Re-fetch to update count in state
    setFaqs(getFaqs({ status: 'published' }));
  };

  const popularSearches = [
    'cargo protection',
    'tracking',
    'bilty',
    'carrier verification',
    'delayed shipment',
    'motor insurance',
    'claims',
    'Sarathi DL',
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Hero Header Section */}
      <div className="relative bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white border-b border-slate-800 py-14 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(#f97316_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

        <div className="relative max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-semibold uppercase tracking-wider">
            <AppIcon name="shield" className="w-4 h-4 text-orange-500" />
            VEXIVON Knowledge Base & Help Desk
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
            How can we assist your <span className="text-orange-500">freight operations?</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Instant operational guidance, carrier compliance rules, consignment tracking help, and freight claim procedures across India's primary 9 logistics corridors.
          </p>

          {/* Search Box */}
          <div className="max-w-2xl mx-auto pt-2">
            <div className="relative flex items-center">
              <div className="absolute left-4 text-slate-400">
                <AppIcon name="search" className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by keywords, consignment, policy (e.g. 'cargo damage', 'Sarathi DL', 'bilty')..."
                className="w-full pl-12 pr-10 py-4 rounded-2xl bg-slate-800/90 border border-slate-700/80 text-white placeholder-slate-400 text-base shadow-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 text-slate-400 hover:text-white p-1"
                >
                  <AppIcon name="x" className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Popular Search Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs">
              <span className="text-slate-400 font-medium">Popular:</span>
              {popularSearches.map((term) => (
                <button
                  key={term}
                  onClick={() => {
                    setSearchQuery(term);
                    setSelectedCategory('all');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-orange-500/20 text-slate-300 hover:text-orange-400 border border-slate-700/60 hover:border-orange-500/40 transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Category Grid (10 categories) */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Browse by Category</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Comprehensive reference library for shippers, carriers, fleet managers, and operators
              </p>
            </div>
            {selectedCategory !== 'all' && (
              <button
                onClick={() => setSelectedCategory('all')}
                className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-1"
              >
                View All Categories <AppIcon name="refresh" className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
            {categories.map((cat) => {
              const count = faqs.filter((f) => f.categoryId === cat.id).length;
              const isSelected = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(isSelected ? 'all' : cat.id);
                    setSelectedTag('all');
                  }}
                  className={`p-4 rounded-xl text-left border transition-all duration-200 flex flex-col justify-between ${
                    isSelected
                      ? 'bg-orange-50 dark:bg-orange-950/30 border-orange-500 shadow-md ring-2 ring-orange-500/20'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm'
                  }`}
                >
                  <div className="space-y-2">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        isSelected
                          ? 'bg-orange-600 text-white shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <AppIcon name={cat.icon || 'help'} className="w-5 h-5" />
                    </div>
                    <div className="font-bold text-sm text-slate-900 dark:text-white leading-tight">
                      {cat.name}
                    </div>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">{count} guides</span>
                    <span
                      className={`font-semibold ${
                        isSelected ? 'text-orange-600 dark:text-orange-400' : 'text-slate-400'
                      }`}
                    >
                      {isSelected ? 'Active' : 'Browse →'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filters & Results Section */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main List Column */}
          <div className="lg:col-span-3 space-y-6">
            {/* Control Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-bold tracking-wider text-slate-400">
                  Showing:
                </span>
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  {filteredFaqs.length} {filteredFaqs.length === 1 ? 'Article' : 'Articles'}
                </span>
                {selectedCategory !== 'all' && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-900/40">
                    {categories.find((c) => c.id === selectedCategory)?.name || selectedCategory}
                  </span>
                )}
                {searchQuery && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    Query: "{searchQuery}"
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setOnlyPopular(!onlyPopular)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
                    onlyPopular
                      ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                  }`}
                >
                  <AppIcon name="shield" className="w-3.5 h-3.5" />
                  Popular Only
                </button>

                {(searchQuery || selectedCategory !== 'all' || selectedTag !== 'all' || onlyPopular) && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                      setSelectedTag('all');
                      setOnlyPopular(false);
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    Reset All
                  </button>
                )}
              </div>
            </div>

            {/* Tag Filter Pills */}
            {allTags.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                <span className="text-slate-400 text-xs font-semibold mr-1 shrink-0">Tags:</span>
                <button
                  onClick={() => setSelectedTag('all')}
                  className={`px-2.5 py-1 rounded-lg shrink-0 font-medium transition-colors ${
                    selectedTag === 'all'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  All Tags
                </button>
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(selectedTag === tag ? 'all' : tag)}
                    className={`px-2.5 py-1 rounded-lg shrink-0 font-medium transition-colors ${
                      selectedTag === tag
                        ? 'bg-orange-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            )}

            {/* FAQ Accordion List */}
            {filteredFaqs.length > 0 ? (
              <div className="space-y-4">
                {filteredFaqs.map((faq) => {
                  const isExpanded = expandedFaqId === faq.id;
                  const voted = votedMap[faq.id] || (hasVotedForFaq(faq.id) ? 'voted' : null);

                  return (
                    <div
                      key={faq.id}
                      id={`faq-${faq.id}`}
                      className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                        isExpanded
                          ? 'bg-white dark:bg-slate-900 border-orange-500/50 shadow-md ring-1 ring-orange-500/20'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {/* Accordion Trigger */}
                      <button
                        onClick={() => handleToggleAccordion(faq.id)}
                        className="w-full text-left p-5 flex items-start justify-between gap-4 focus:outline-none"
                      >
                        <div className="space-y-2 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              {faq.categoryName}
                            </span>
                            {faq.isPopular && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50">
                                Most Read
                              </span>
                            )}
                            <span className="text-[11px] text-slate-400">
                              Updated {new Date(faq.updatedAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                            </span>
                          </div>

                          <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white leading-snug">
                            {faq.question}
                          </h3>

                          {!isExpanded && faq.summary && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                              {faq.summary}
                            </p>
                          )}
                        </div>

                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                            isExpanded
                              ? 'bg-orange-500 text-white rotate-180'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          <AppIcon name="chevron-down" className="w-4 h-4" />
                        </div>
                      </button>

                      {/* Accordion Expanded Body */}
                      {isExpanded && (
                        <div className="px-5 pb-6 pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-5 animate-fadeIn">
                          {/* Answer Body */}
                          <div className="prose prose-sm dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200/60 dark:border-slate-800 text-sm">
                            {faq.answer}
                          </div>

                          {/* Tags */}
                          {faq.tags && faq.tags.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                              <span className="text-xs text-slate-400 font-semibold mr-1">Tags:</span>
                              {faq.tags.map((tag) => (
                                <button
                                  key={tag}
                                  onClick={() => setSelectedTag(tag)}
                                  className="px-2 py-0.5 rounded text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-orange-50 dark:hover:bg-orange-950/30 hover:text-orange-600"
                                >
                                  #{tag}
                                </button>
                              ))}
                            </div>
                          )}

                          {/* Related Questions Chips */}
                          {faq.relatedFaqIds && faq.relatedFaqIds.length > 0 && (
                            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                                Related Questions:
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {faq.relatedFaqIds.map((relId) => {
                                  const relFaq = faqs.find((f) => f.id === relId);
                                  if (!relFaq) return null;
                                  return (
                                    <button
                                      key={relId}
                                      onClick={() => {
                                        setExpandedFaqId(relId);
                                        const el = document.getElementById(`faq-${relId}`);
                                        el?.scrollIntoView({ behavior: 'smooth' });
                                      }}
                                      className="text-left text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-orange-50 dark:hover:bg-orange-950/40 hover:text-orange-600 border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-1.5"
                                    >
                                      <AppIcon name="help" className="w-3 h-3 text-orange-500" />
                                      {relFaq.question}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Feedback & Interactivity Box */}
                          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-3">
                              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                Was this answer helpful?
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => handleVote(faq.id, true)}
                                  disabled={!!voted}
                                  className={`px-3 py-1 text-xs font-semibold rounded-lg flex items-center gap-1 border transition-colors ${
                                    voted === 'helpful'
                                      ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm'
                                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                                  } disabled:opacity-75`}
                                >
                                  <AppIcon name="check" className="w-3.5 h-3.5 text-emerald-500" />
                                  Yes ({faq.helpfulCount + (voted === 'helpful' ? 1 : 0)})
                                </button>

                                <button
                                  onClick={() => handleVote(faq.id, false)}
                                  disabled={!!voted}
                                  className={`px-3 py-1 text-xs font-semibold rounded-lg flex items-center gap-1 border transition-colors ${
                                    voted === 'not_helpful'
                                      ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-rose-500'
                                  } disabled:opacity-75`}
                                >
                                  <AppIcon name="x" className="w-3.5 h-3.5 text-rose-500" />
                                  No ({faq.notHelpfulCount + (voted === 'not_helpful' ? 1 : 0)})
                                </button>
                              </div>
                              {voted && (
                                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                                  Thank you for your feedback!
                                </span>
                              )}
                            </div>

                            <button
                              onClick={() =>
                                setSupportModalState({
                                  isOpen: true,
                                  faqId: faq.id,
                                  faqTitle: faq.question,
                                  category: faq.categoryId,
                                })
                              }
                              className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-1"
                            >
                              Still need assistance? Raise inquiry →
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 space-y-4">
                <div className="w-14 h-14 rounded-full bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 flex items-center justify-center mx-auto">
                  <AppIcon name="search" className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    No articles found matching "{searchQuery}"
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                    Try searching for broader keywords like "claims", "driver", "bilty", or clear category filters.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                      setSelectedTag('all');
                      setOnlyPopular(false);
                    }}
                    className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200"
                  >
                    Clear All Filters
                  </button>
                  <button
                    onClick={() =>
                      setSupportModalState({
                        isOpen: true,
                        faqTitle: `Unanswered query: ${searchQuery}`,
                      })
                    }
                    className="px-4 py-2 text-xs font-semibold rounded-xl bg-orange-600 hover:bg-orange-500 text-white"
                  >
                    Ask Operations Support
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Column */}
          <div className="space-y-6">
            {/* Quick Contact & Control Room Box */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 border border-slate-700/80 shadow-lg space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
                  <AppIcon name="clock" className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">24x7 Operations NOC</h3>
                  <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live Dispatch Control
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                For active consignment emergencies, transit breakdowns, and immediate driver verification override assistance:
              </p>

              <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3.5 space-y-2">
                <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                  National Control Room
                </div>
                <div className="text-base font-mono font-bold text-orange-400">
                  +91 6303766064
                </div>
                <div className="text-xs text-slate-300">
                  Secunderabad Regional Hub / All Corridors
                </div>
              </div>

              <button
                onClick={() =>
                  setSupportModalState({
                    isOpen: true,
                    faqTitle: 'Direct Operational Inquiry',
                  })
                }
                className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-semibold text-xs transition-colors shadow-md shadow-orange-600/30 flex items-center justify-center gap-2"
              >
                <AppIcon name="plus" className="w-4 h-4" />
                Submit Formal Inquiry Ticket
              </button>
            </div>

            {/* Trust Before Transport Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                  <AppIcon name="shield" className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  Trust Before Transport
                </h4>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                VEXIVON automatically enforces statutory carriage compliance. Every truck and driver is pre-verified against Parivahan Vahan & Sarathi databases before dispatch.
              </p>
              <div className="pt-2">
                <Link
                  to="/manager/trust"
                  className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-1"
                >
                  View Trust & Safety Portal →
                </Link>
              </div>
            </div>

            {/* Admin/Manager Link */}
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    Staff / Manager Access
                  </span>
                  {managerSession?.isAuthenticated && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      {canManageFaqs(managerSession) ? 'Admin Active' : managerSession.role}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Update FAQs, author new guides
                </span>
              </div>
              <Link
                to={
                  managerSession?.isAuthenticated
                    ? '/manager/help/manage'
                    : '/manager/login?redirect=%2Fmanager%2Fhelp%2Fmanage'
                }
                onClick={handleManageFaqsClick}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-orange-500 hover:text-orange-500 shadow-sm transition-colors flex items-center gap-1.5"
                title={
                  managerSession?.isAuthenticated
                    ? 'Launch FAQ Content Manager'
                    : 'Manager login required to manage FAQs'
                }
              >
                <AppIcon name="lock" size={12} className="text-slate-400" />
                <span>Manage FAQs</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Support Inquiry Modal */}
      {supportModalState.isOpen && (
        <SupportInquiryModal
          isOpen={supportModalState.isOpen}
          onClose={() => setSupportModalState({ isOpen: false })}
          initialCategory={supportModalState.category}
          initialFaqId={supportModalState.faqId}
          initialFaqTitle={supportModalState.faqTitle}
        />
      )}
    </div>
  );
};
