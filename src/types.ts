export type PageId =
  | 'home'
  | 'dashboard'
  | 'detector'
  | 'url-analyzer'
  | 'image-analyzer'
  | 'verification'
  | 'tracker'
  | 'reports'
  | 'assistant'
  | 'analytics'
  | 'learn'
  | 'quiz'
  | 'profile'
  | 'admin'
  | 'settings'
  | 'about'
  | 'contact'
  | 'not-found';

export type FactualVerdict =
  | 'Supported by available evidence'
  | 'Contradicted by available evidence'
  | 'Mixed or partially supported'
  | 'Insufficient evidence'
  | 'Needs human verification';

export type WorkflowStatus =
  | 'New Report'
  | 'Under Investigation'
  | 'Evidence Found'
  | 'Verified'
  | 'Contradicted'
  | 'Inconclusive'
  | 'Closed';

export type Language = 'en' | 'ur';
export type ThemeMode = 'light' | 'dark';

export interface SignalAssessment {
  dimension: string;
  level: 'Low Concern' | 'Moderate Concern' | 'High Concern' | 'Not Assessable';
  observation: string;
}

export interface ClaimFinding {
  claim: string;
  assessment: FactualVerdict;
  supportingEvidence: string;
  contradictingEvidence: string;
  missingContext: string;
}

export interface SourceCitation {
  title: string;
  url: string;
  publisher?: string;
  publishedDate?: string;
  snippet?: string;
}

export interface NewsAnalysis {
  id: string;
  createdAt: string;
  inputType: 'headline' | 'article' | 'social' | 'document' | 'url';
  headline: string;
  sourceName: string;
  sourceUrl?: string;
  rawText: string;
  summary: string;
  verdict: FactualVerdict;
  certaintyNote: string;
  evidenceBasis: 'Supplied text only' | 'Supplied text & URL content' | 'Live search grounded';
  signals: SignalAssessment[];
  claims: ClaimFinding[];
  suspiciousStatements: string[];
  missingInformation: string[];
  sourceReliabilityAssessment: string;
  suggestedVerificationSteps: string[];
  reasoningExplanation: string;
  finalAssessmentWithUncertainty: string;
  citations?: SourceCitation[];
  bookmarked?: boolean;
  isDemo?: boolean;
  submittedBy?: string;
}

export interface ImageAnalysisResult {
  id: string;
  createdAt: string;
  fileName: string;
  claimedContext: string;
  visibleDescription: string;
  extractedTextOcr: string;
  contextualInconsistencies: string[];
  comparisonWithClaim: string;
  verificationLimitations: string[];
  recommendedChecks: string[];
}

export interface ReportComment {
  id: string;
  author: string;
  role: 'user' | 'admin';
  text: string;
  createdAt: string;
}

export interface InvestigationReport {
  id: string;
  createdAt: string;
  updatedAt: string;
  headline: string;
  sourceName: string;
  sourceUrl?: string;
  excerpt: string;
  category: string;
  workflowStatus: WorkflowStatus;
  factualVerdict: FactualVerdict;
  evidenceLinks: string[];
  comments: ReportComment[];
  flagged?: boolean;
  approvedByAdmin?: boolean;
  analysisId?: string;
  submittedBy: string;
  isDemo?: boolean;
  bookmarked?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  type: 'analysis' | 'report' | 'status' | 'announcement';
  read: boolean;
  linkPage?: PageId;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
  citations?: SourceCitation[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  bio?: string;
  organization?: string;
  createdAt: string;
}

export interface QuizProgress {
  bestScore: number;
  attempts: number;
  lastCompletedAt?: string;
  lastScore?: number;
}

export interface AppSettings {
  theme: ThemeMode;
  language: Language;
  showDemoDataInAnalytics: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface VerificationResult {
  query: string;
  summary: string;
  conflictsAndConsensus: string;
  originalPublisherNotes: string;
  sources: SourceCitation[];
  liveSearchUsed: boolean;
  disclaimer: string;
  checkedAt: string;
}
