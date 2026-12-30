import type { Language, PageId } from './types';

export interface Translations {
  brand: string;
  heroTitle: string;
  heroSubtitle: string;
  startAnalysis: string;
  exploreDashboard: string;
  navGroups: {
    overview: string;
    investigate: string;
    knowledge: string;
    account: string;
  };
  pages: Record<Exclude<PageId, 'not-found'>, string>;
  common: {
    search: string;
    filter: string;
    exportCsv: string;
    copyResult: string;
    copied: string;
    printPdf: string;
    bookmark: string;
    bookmarked: string;
    loading: string;
    emptyTitle: string;
    saveToTracker: string;
    demoLabel: string;
    realDataLabel: string;
    aiDisclaimer: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brand: 'TruthTrack AI',
    heroTitle: "Don't Believe Everything You Read.",
    heroSubtitle:
      'Analyze, investigate, and understand the news with AI-powered verification.',
    startAnalysis: 'Start Analysis',
    exploreDashboard: 'Explore Dashboard',
    navGroups: {
      overview: 'Overview',
      investigate: 'Investigate',
      knowledge: 'Knowledge',
      account: 'Workspace',
    },
    pages: {
      home: 'Home',
      dashboard: 'Dashboard',
      detector: 'AI News Detector',
      'url-analyzer': 'URL Analyzer',
      'image-analyzer': 'Image Analyzer',
      verification: 'News Verification',
      tracker: 'News Tracker',
      reports: 'Investigation Reports',
      assistant: 'AI Assistant',
      analytics: 'Analytics',
      learn: 'Learning Center',
      quiz: 'Interactive Quiz',
      profile: 'User Profile',
      admin: 'Admin Panel',
      settings: 'Settings',
      about: 'About Us',
      contact: 'Contact Us',
    },
    common: {
      search: 'Search',
      filter: 'Filter',
      exportCsv: 'Export CSV',
      copyResult: 'Copy Results',
      copied: 'Copied',
      printPdf: 'Export PDF',
      bookmark: 'Bookmark',
      bookmarked: 'Bookmarked',
      loading: 'Analyzing...',
      emptyTitle: 'No records yet',
      saveToTracker: 'Save to Tracker',
      demoLabel: 'Sample Demonstration Data',
      realDataLabel: 'Live Application Records',
      aiDisclaimer:
        'AI assessments identify linguistic patterns and context gaps—they are not final determinations of factual truth.',
    },
  },
  ur: {
    brand: 'ٹروتھ ٹریک اے آئی',
    heroTitle: 'ہر پڑھی ہوئی بات پر یقین نہ کریں۔',
    heroSubtitle:
      'مصنوعی ذہانت کی مدد سے خبروں کا تجزیہ، تحقیق اور ثبوت کی بنیاد پر تصدیق کریں۔',
    startAnalysis: 'تجزیہ شروع کریں',
    exploreDashboard: 'ڈیش بورڈ دیکھیں',
    navGroups: {
      overview: 'جائزہ',
      investigate: 'تحقیقات',
      knowledge: 'آگاہی',
      account: 'اکاؤنٹ اور نظام',
    },
    pages: {
      home: 'صفحہ اول',
      dashboard: 'ڈیش بورڈ',
      detector: 'اے آئی نیوز ڈیٹیکٹر',
      'url-analyzer': 'یو آر ایل تجزیہ کار',
      'image-analyzer': 'تصویر کا تجزیہ',
      verification: 'خبر کی تصدیق',
      tracker: 'نیوز ٹریکر',
      reports: 'تحقیقاتی رپورٹس',
      assistant: 'اے آئی اسسٹنٹ',
      analytics: 'شماریات اور گراف',
      learn: 'لرننگ سینٹر',
      quiz: 'انٹرایکٹو کوئز',
      profile: 'صارف پروفائل',
      admin: 'ایڈمن پینل',
      settings: 'ترتیبات',
      about: 'ہمارے بارے میں',
      contact: 'رابطہ کریں',
    },
    common: {
      search: 'تلاش کریں',
      filter: 'فلٹر',
      exportCsv: 'CSV برآمد کریں',
      copyResult: 'نتیجہ کاپی کریں',
      copied: 'کاپی ہوگیا',
      printPdf: 'PDF رپورٹ',
      bookmark: 'بک مارک',
      bookmarked: 'محفوظ شدہ',
      loading: 'تجزیہ جاری ہے...',
      emptyTitle: 'ابھی کوئی ریکارڈ موجود نہیں',
      saveToTracker: 'ٹریکر میں محفوظ کریں',
      demoLabel: 'نمونہ جاتی ڈیمو ڈیٹا',
      realDataLabel: 'حقیقی ایپلیکیشن ریکارڈ',
      aiDisclaimer:
        'اے آئی کا تجزیہ صرف لسانی اشارے اور سیاق و سباق کی کمی ظاہر کرتا ہے، یہ حتمی حقیقت کا فیصلہ نہیں ہے۔',
    },
  },
};
