import React, { useState, useEffect, useMemo } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AppIcon } from '../components/common/AppIcon';
import {
  getFaqs,
  getFaqCategories,
  saveFaq,
  deleteFaq,
  getFaqDashboardAnalytics,
  getSupportTickets,
} from '../data/mockFaq';
import type { FAQItem, FAQCategory, FAQPublicationStatus, SupportTicketDraft } from '../types/faq';
import { getManagerSession, canManageFaqs } from '../utils/managerAuth';

export const AdminFaqManagementPage: React.FC = () => {
  const [session, setSession] = useState(() => getManagerSession());

  useEffect(() => {
    const handleAuth = () => setSession(getManagerSession());
    window.addEventListener('vexivon_manager_auth_update', handleAuth);
    window.addEventListener('freightline_storage_update', handleAuth);
    window.addEventListener('storage', handleAuth);
    return () => {
      window.removeEventListener('vexivon_manager_auth_update', handleAuth);
      window.removeEventListener('freightline_storage_update', handleAuth);
      window.removeEventListener('storage', handleAuth);
    };
  }, []);

  const [faqs, setFaqs] = useState<FAQItem[]>(() => getFaqs({ status: 'all' }));
  const [categories, setCategories] = useState<FAQCategory[]>(() => getFaqCategories());
  const [supportTickets, setSupportTickets] = useState<SupportTicketDraft[]>(() => getSupportTickets());
  const [analytics, setAnalytics] = useState(() => getFaqDashboardAnalytics());

  // Navigation tab
  const [activeTab, setActiveTab] = useState<'faqs' | 'tickets' | 'categories'>('faqs');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Edit / Create Modal state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<Partial<FAQItem> | null>(null);

  // Sync listener
  useEffect(() => {
    const handleUpdate = () => {
      setFaqs(getFaqs({ status: 'all' }));
      setCategories(getFaqCategories());
      setSupportTickets(getSupportTickets());
      setAnalytics(getFaqDashboardAnalytics());
    };
    window.addEventListener('freightline_storage_update', handleUpdate);
    return () => window.removeEventListener('freightline_storage_update', handleUpdate);
  }, []);

  const refreshData = () => {
    setFaqs(getFaqs({ status: 'all' }));
    setAnalytics(getFaqDashboardAnalytics());
  };

  // Filtered FAQs
  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      if (categoryFilter !== 'all' && faq.categoryId !== categoryFilter) return false;
      if (statusFilter !== 'all' && faq.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const inQ = faq.question.toLowerCase().includes(q);
        const inA = faq.answer.toLowerCase().includes(q);
        const inCat = faq.categoryName.toLowerCase().includes(q);
        return inQ || inA || inCat;
      }
      return true;
    });
  }, [faqs, categoryFilter, statusFilter, searchQuery]);

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingFaq({
      id: `faq-custom-${Date.now().toString(36)}`,
      question: '',
      summary: '',
      answer: '',
      categoryId: categories[0]?.id || 'general',
      categoryName: categories[0]?.name || 'General Operations',
      status: 'draft',
      isPopular: false,
      displayOrder: faqs.length + 1,
      keywords: [],
      tags: [],
      relatedFaqIds: [],
      author: 'Operations Controller',
      lastEditor: 'Operations Controller',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      viewCount: 0,
      helpfulCount: 0,
      notHelpfulCount: 0,
      contextTriggers: [],
    });
    setIsEditorOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (faq: FAQItem) => {
    setEditingFaq({ ...faq });
    setIsEditorOpen(true);
  };

  // Toggle Publish / Draft
  const handleTogglePublish = (faq: FAQItem) => {
    const nextStatus: FAQPublicationStatus = faq.status === 'published' ? 'draft' : 'published';
    const updated: FAQItem = {
      ...faq,
      status: nextStatus,
      publishedAt: nextStatus === 'published' ? new Date().toISOString() : faq.publishedAt,
      updatedAt: new Date().toISOString(),
    };
    try {
      saveFaq(updated);
      refreshData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Action failed: Unauthorized.');
    }
  };

  // Delete / Archive
  const handleDelete = (faqId: string) => {
    if (window.confirm('Are you sure you want to archive/remove this knowledge base article?')) {
      try {
        deleteFaq(faqId);
        refreshData();
      } catch (err: unknown) {
        alert(err instanceof Error ? err.message : 'Action failed: Unauthorized.');
      }
    }
  };

  // Save Modal Form
  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq || !editingFaq.question || !editingFaq.answer || !editingFaq.categoryId) return;

    const matchedCat = categories.find((c) => c.id === editingFaq.categoryId);
    const itemToSave: FAQItem = {
      id: editingFaq.id || `faq-${Date.now().toString(36)}`,
      question: editingFaq.question,
      summary: editingFaq.summary || editingFaq.question.slice(0, 120),
      answer: editingFaq.answer,
      categoryId: editingFaq.categoryId,
      categoryName: matchedCat?.name || 'General Operations',
      status: (editingFaq.status as FAQPublicationStatus) || 'draft',
      isPopular: !!editingFaq.isPopular,
      displayOrder: editingFaq.displayOrder || 10,
      keywords: editingFaq.keywords || [],
      tags: editingFaq.tags || [],
      relatedFaqIds: editingFaq.relatedFaqIds || [],
      author: editingFaq.author || session?.email || 'Operations Admin',
      lastEditor: session?.email || 'Operations Admin',
      createdAt: editingFaq.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      publishedAt: editingFaq.status === 'published' ? editingFaq.publishedAt || new Date().toISOString() : undefined,
      viewCount: editingFaq.viewCount || 0,
      helpfulCount: editingFaq.helpfulCount || 0,
      notHelpfulCount: editingFaq.notHelpfulCount || 0,
      contextTriggers: editingFaq.contextTriggers || [],
    };

    try {
      saveFaq(itemToSave);
      setIsEditorOpen(false);
      setEditingFaq(null);
      refreshData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Action failed: Unauthorized.');
    }
  };

  // 1. Enforce Authentication Check
  if (!session || !session.isAuthenticated) {
    return <Navigate to="/manager/login?redirect=%2Fmanager%2Fhelp%2Fmanage" replace />;
  }

  // 2. Enforce Role & Permissions Check
  if (!canManageFaqs(session)) {
    return (
      <div className="min-h-[550px] flex items-center justify-center p-4 sm:p-8">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl text-center space-y-5 animate-in fade-in duration-200">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-500 dark:text-rose-400 border border-rose-500/20 flex items-center justify-center mx-auto shadow-inner">
            <AppIcon name="shield" size={28} />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-500 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-0.5 rounded-full">
              403 Forbidden • Access Restricted
            </span>
            <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-white mt-2.5">
              Administrative Privilege Required
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
              You are currently signed in as <strong className="text-slate-900 dark:text-white font-mono">{session.email}</strong> with role <strong className="text-slate-900 dark:text-white">"{session.role}"</strong>.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              FAQ Content Management requires an authorized <span className="font-semibold text-slate-700 dark:text-slate-300">Operations Administrator</span> or <span className="font-semibold text-slate-700 dark:text-slate-300">System Administrator</span> account.
            </p>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 text-left flex items-start gap-2">
            <AppIcon name="info" size={14} className="text-slate-400 shrink-0 mt-0.5" />
            <div>
              <strong>Role Access Policy:</strong> Regional Dispatchers, Warehouse Supervisors, and field staff are restricted to logistics execution workflows.
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
            <Link
              to="/manager/login?redirect=%2Fmanager%2Fhelp%2Fmanage"
              className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <AppIcon name="user" size={14} />
              <span>Switch to Administrator</span>
            </Link>
            <Link
              to="/help"
              className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
            >
              <AppIcon name="arrow-left" size={14} />
              <span>Return to Help Center</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-6 md:p-8 space-y-8 transition-colors">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-800">
              Admin Desk
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Authorized Admin: {session.email} ({session.role})
            </span>
            <span className="text-xs text-slate-400 hidden sm:inline">• VEXIVON LMS Knowledge Platform</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Help Center & FAQ Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Author and publish operational policies, carrier rules, tracking instructions, and monitor user feedback.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/help"
            target="_blank"
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-orange-500 hover:text-orange-600 transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <AppIcon name="external-link" className="w-3.5 h-3.5" />
            View Public Help Center
          </Link>
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-orange-600 hover:bg-orange-500 text-white transition-colors shadow-md shadow-orange-600/20 flex items-center gap-1.5"
          >
            <AppIcon name="plus" className="w-4 h-4" />
            Create New FAQ
          </button>
        </div>
      </div>

      {/* Analytics KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Total Articles</span>
          <span className="text-2xl font-bold text-slate-900 dark:text-white">{analytics.totalFaqs}</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-emerald-600 dark:text-emerald-400 block mb-1">Published</span>
          <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{analytics.publishedFaqs}</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-amber-600 dark:text-amber-400 block mb-1">Drafts</span>
          <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">{analytics.draftFaqs}</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Total Readers</span>
          <span className="text-2xl font-bold text-slate-900 dark:text-white">
            {analytics.totalViews.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 dark:text-slate-400 block mb-1">Helpful Votes</span>
          <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {analytics.helpfulRatioPercent}%
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-orange-600 dark:text-orange-400 block mb-1">Open Tickets</span>
          <span className="text-2xl font-bold text-orange-600 dark:text-orange-400">
            {supportTickets.length}
          </span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4">
        <button
          onClick={() => setActiveTab('faqs')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'faqs'
              ? 'border-orange-500 text-orange-600 dark:text-orange-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <AppIcon name="file-text" className="w-4 h-4" />
          Articles Directory ({faqs.length})
        </button>

        <button
          onClick={() => setActiveTab('tickets')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'tickets'
              ? 'border-orange-500 text-orange-600 dark:text-orange-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <AppIcon name="help" className="w-4 h-4" />
          Support Inquiries ({supportTickets.length})
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'categories'
              ? 'border-orange-500 text-orange-600 dark:text-orange-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <AppIcon name="filter" className="w-4 h-4" />
          Category Registry ({categories.length})
        </button>
      </div>

      {/* TAB 1: FAQ List */}
      {activeTab === 'faqs' && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-[260px]">
              <div className="relative flex-1">
                <div className="absolute left-3 top-2.5 text-slate-400">
                  <AppIcon name="search" className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by question, answer, or keywords..."
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="all">All Categories ({categories.length})</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400">
              Showing <span className="font-bold text-slate-900 dark:text-white">{filteredFaqs.length}</span> of {faqs.length} entries
            </div>
          </div>

          {/* Table */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-semibold">
                  <tr>
                    <th className="px-4 py-3">Question & Summary</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Satisfaction</th>
                    <th className="px-4 py-3">Updated</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredFaqs.map((faq) => {
                    const totalVotes = faq.helpfulCount + faq.notHelpfulCount;
                    const ratio = totalVotes > 0 ? Math.round((faq.helpfulCount / totalVotes) * 100) : 100;

                    return (
                      <tr key={faq.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-4 py-3.5 max-w-md">
                          <div className="flex items-start gap-2">
                            {faq.isPopular && (
                              <span className="mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700 shrink-0">
                                Popular
                              </span>
                            )}
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white text-sm leading-tight">
                                {faq.question}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                                {faq.summary || faq.answer.slice(0, 100)}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="px-2 py-1 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {faq.categoryName}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              faq.status === 'published'
                                ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800'
                                : faq.status === 'draft'
                                ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-800'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {faq.status}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-900 dark:text-white">{ratio}%</span>
                            <span className="text-slate-400 text-[10px]">({totalVotes} votes)</span>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-500 dark:text-slate-400">
                          {new Date(faq.updatedAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>

                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleTogglePublish(faq)}
                              title={faq.status === 'published' ? 'Unpublish' : 'Publish'}
                              className={`p-1.5 rounded-lg border transition-colors ${
                                faq.status === 'published'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              <AppIcon name="check-circle" className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleOpenEdit(faq)}
                              title="Edit Article"
                              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:text-orange-600 transition-colors"
                            >
                              <AppIcon name="edit" className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleDelete(faq.id)}
                              title="Delete / Archive"
                              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-rose-500 border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                            >
                              <AppIcon name="trash" className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Support Inquiries */}
      {activeTab === 'tickets' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase font-semibold">
                  <tr>
                    <th className="px-4 py-3">Ticket ID & Subject</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {supportTickets.map((tkt) => (
                    <tr key={tkt.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3.5">
                        <div className="font-mono font-bold text-orange-600 dark:text-orange-400">
                          {tkt.ticketNumber}
                        </div>
                        <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                          {tkt.subject}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                          {tkt.description}
                        </div>
                        {tkt.shipmentId && (
                          <span className="inline-block mt-1 px-1.5 py-0.2 rounded text-[10px] bg-slate-100 dark:bg-slate-800 font-mono text-slate-600 dark:text-slate-300">
                            Ref: {tkt.shipmentId}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-900 dark:text-white">{tkt.contactName}</div>
                        <div className="text-slate-400 text-[11px]">{tkt.contactEmail}</div>
                        <div className="text-slate-400 text-[11px]">{tkt.contactPhone}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="px-2 py-0.5 rounded text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {tkt.category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            tkt.priority === 'urgent'
                              ? 'bg-rose-100 dark:bg-rose-950/40 text-rose-600'
                              : tkt.priority === 'high'
                              ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-600'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {tkt.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600">
                          {tkt.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {new Date(tkt.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Category Registry */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((c) => {
            const count = faqs.filter((f) => f.categoryId === c.id).length;
            return (
              <div
                key={c.id}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                    <AppIcon name={c.icon || 'help'} className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {count} Articles
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">{c.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{c.description}</p>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span>ID: <code className="font-mono text-slate-600 dark:text-slate-300">{c.id}</code></span>
                  <span>Order: #{c.displayOrder}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Create / Edit FAQ */}
      {isEditorOpen && editingFaq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
              <div className="flex items-center gap-2">
                <AppIcon name="edit" className="w-5 h-5 text-orange-600" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {editingFaq.createdAt && faqs.some((f) => f.id === editingFaq.id)
                    ? 'Edit Knowledge Base Guide'
                    : 'Author New Knowledge Base Article'}
                </h3>
              </div>
              <button
                onClick={() => setIsEditorOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
              >
                <AppIcon name="x" className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Question Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingFaq.question || ''}
                  onChange={(e) => setEditingFaq({ ...editingFaq, question: e.target.value })}
                  placeholder="e.g. How does VEXIVON verify truck fitness via Vahan?"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={editingFaq.categoryId || 'general'}
                    onChange={(e) => setEditingFaq({ ...editingFaq, categoryId: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Publication Status
                  </label>
                  <select
                    value={editingFaq.status || 'draft'}
                    onChange={(e) =>
                      setEditingFaq({ ...editingFaq, status: e.target.value as FAQPublicationStatus })
                    }
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft (Internal)</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div className="flex items-center pt-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!editingFaq.isPopular}
                      onChange={(e) => setEditingFaq({ ...editingFaq, isPopular: e.target.checked })}
                      className="rounded text-orange-600 focus:ring-orange-500"
                    />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Mark as Popular / Most Read
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Summary / Snippet
                </label>
                <input
                  type="text"
                  value={editingFaq.summary || ''}
                  onChange={(e) => setEditingFaq({ ...editingFaq, summary: e.target.value })}
                  placeholder="One-line overview shown in search results"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Comprehensive Answer (Markdown / Steps) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={8}
                  value={editingFaq.answer || ''}
                  onChange={(e) => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                  placeholder="Detail step-by-step resolution, compliance acts, and concrete instructions..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tags (Comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editingFaq.tags?.join(', ') || ''}
                    onChange={(e) =>
                      setEditingFaq({
                        ...editingFaq,
                        tags: e.target.value
                          .split(',')
                          .map((t) => t.trim().toLowerCase())
                          .filter(Boolean),
                      })
                    }
                    placeholder="vahan, fitness, carriage_act, roadworthiness"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Search Keywords (Comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editingFaq.keywords?.join(', ') || ''}
                    onChange={(e) =>
                      setEditingFaq({
                        ...editingFaq,
                        keywords: e.target.value
                          .split(',')
                          .map((k) => k.trim().toLowerCase())
                          .filter(Boolean),
                      })
                    }
                    placeholder="truck fitness, parivahan rc, pucc, permit"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-orange-600 hover:bg-orange-500 text-white shadow-md shadow-orange-600/20"
                >
                  Save & Publish Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
