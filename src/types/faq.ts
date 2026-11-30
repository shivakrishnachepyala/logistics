import type { IconName } from '../components/common/AppIcon';

export type FAQPublicationStatus = 'draft' | 'published' | 'archived';

export interface FAQCategory {
  id: string; // e.g. 'general', 'booking', 'tracking', 'carrier_verification', etc.
  name: string;
  shortName: string;
  description: string;
  icon: IconName;
  displayOrder: number;
  articleCount?: number;
  isPopular?: boolean;
}

export interface FAQContextTrigger {
  triggerKey: string; // e.g. 'expired_insurance', 'rejected_verification', 'blocked_dispatch', 'cargo_damage', etc.
  contextLabel: string;
}

export interface FAQItem {
  id: string; // e.g. 'faq-gen-01'
  question: string;
  answer: string; // Detailed, structured response with steps and practical next actions
  summary?: string;
  categoryId: string;
  categoryName: string;
  status: FAQPublicationStatus;
  isPopular: boolean;
  displayOrder: number;
  keywords: string[];
  tags: string[];
  relatedFaqIds: string[];
  author: string;
  lastEditor: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  viewCount: number;
  helpfulCount: number;
  notHelpfulCount: number;
  contextTriggers?: FAQContextTrigger[];
}

export interface FAQFeedbackRecord {
  id: string;
  faqId: string;
  isHelpful: boolean;
  feedbackNote?: string;
  sessionId: string;
  timestamp: string;
}

export interface SupportTicketDraft {
  id: string;
  ticketNumber: string;
  category: string;
  faqReferenceId?: string;
  faqTitle?: string;
  shipmentId?: string;
  carrierId?: string;
  claimId?: string;
  subject: string;
  description: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'submitted' | 'under_review' | 'resolved';
  createdAt: string;
}

export interface FAQFilterCriteria {
  categoryId?: string;
  searchQuery?: string;
  status?: FAQPublicationStatus | 'all';
  tag?: string;
  onlyPopular?: boolean;
}

export interface FAQDashboardAnalytics {
  totalFaqs: number;
  publishedFaqs: number;
  draftFaqs: number;
  archivedFaqs: number;
  totalViews: number;
  totalHelpful: number;
  totalNotHelpful: number;
  helpfulRatioPercent: number;
  popularSearches: { term: string; count: number }[];
  lowSatisfactionFaqs: { id: string; question: string; helpfulCount: number; notHelpfulCount: number; ratio: number }[];
}
