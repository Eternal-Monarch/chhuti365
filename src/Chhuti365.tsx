import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  LayoutDashboard,
  Calendar as CalendarIcon,
  ListFilter,
  Sparkles,
  Briefcase,
  Clock,
  Settings as SettingsIcon,
  ShieldCheck,
  Search,
  Bell,
  Sun,
  Moon,
  Monitor,
  Globe,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Edit3,
  Download,
  Printer,
  Check,
  X,
  Menu,
  ExternalLink,
  CalendarDays,
  TrendingUp,
  Award,
  SlidersHorizontal,
  FileSpreadsheet,
  FileText,
  LogOut,
  LogIn,
  User as UserIcon,
  Info,
  AlertCircle,
  CheckCircle2,
  Building2,
  ArrowUpDown,
  BookmarkPlus,
  Layers,
  History
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  signOut
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  deleteDoc,
  collection,
  onSnapshot,
  addDoc
} from 'firebase/firestore';

// ============================================================================
// 1. FIREBASE INITIALIZATION (Safe & Environment-Aware)
// ============================================================================
let app = null;
let auth = null;
let db = null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'chhuti365-bd';

try {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    const firebaseConfig = JSON.parse(__firebase_config);
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  }
} catch (err) {
  console.warn('Firebase initialization skipped or fallback mode active:', err);
}

// ============================================================================
// 2. BILINGUAL DICTIONARY (Natural Bangla & English)
// ============================================================================
const TRANSLATIONS = {
  en: {
    appName: 'Chhuti365',
    tagline: 'Bangladesh Smart Holiday & Vacation Planner',
    dashboardTitle: 'Plan Your Holidays Smarter',
    dashboardSubtitle: 'Intelligent leave optimization and official holiday tracking for Bangladesh (2027–2030).',
    nav: {
      dashboard: 'Dashboard',
      calendar: 'Holiday Calendar',
      directory: 'All Holidays',
      planner: 'Smart Vacation Planner',
      plans: 'My Vacation Plans',
      upcoming: 'Upcoming Holidays',
      settings: 'Settings',
      admin: 'Admin Panel'
    },
    kpi: {
      publicHolidays: 'Applicable Holidays',
      weeklyHolidays: 'Weekly Holidays',
      upcomingHolidays: 'Upcoming Holidays',
      nextLongWeekend: 'Next Long Weekend',
      leaveBalance: 'Annual Leave Balance',
      potentialDays: 'Potential Vacation Days'
    },
    categories: {
      All: 'All Categories',
      National: 'National',
      Religious: 'Religious',
      Cultural: 'Cultural',
      'Executive Order': 'Executive Order',
      Optional: 'Optional',
      Organization: 'Organization',
      Personal: 'Personal'
    },
    statuses: {
      All: 'All Statuses',
      Confirmed: 'Confirmed',
      Provisional: 'Provisional',
      'Tentative (Moon Sighting)': 'Tentative (Moon Sighting)'
    },
    recCategories: {
      All: 'All Opportunities',
      'Best Zero-Leave Vacation': 'Best Zero-Leave Vacation',
      'Best Long Weekend': 'Best Long Weekend',
      'Best Short Vacation': 'Best Short Vacation',
      'Best Long Vacation': 'Best Long Vacation',
      'Best Eid Vacation': 'Best Eid Vacation',
      'Best Festival Vacation': 'Best Festival Vacation',
      'Best Annual Leave Optimization': 'Best Annual Leave Optimization'
    },
    daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    daysFull: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    months: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ],
    monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    common: {
      searchPlaceholder: 'Search holidays, dates, or plans...',
      year: 'Year',
      today: 'Today',
      days: 'days',
      day: 'day',
      leave: 'leave',
      zeroLeave: '0 Leave',
      savePlan: 'Save to My Plans',
      saved: 'Saved',
      createPlan: 'Create Vacation Plan',
      edit: 'Edit',
      delete: 'Delete',
      cancel: 'Cancel',
      save: 'Save Changes',
      close: 'Close',
      exportCsv: 'Export CSV',
      exportExcel: 'Export Excel',
      exportPdf: 'Print / PDF',
      exportIcs: 'Export .ICS',
      source: 'Official Source',
      noResults: 'No matching records found.',
      dhakaTime: 'Asia/Dhaka (BST)',
      efficiency: 'Efficiency',
      consecutive: 'Consecutive Days',
      annualLeaveUsed: 'Annual Leave Required',
      weeklyOff: 'Weekly Holiday',
      publicHoliday: 'Public Holiday',
      orgHoliday: 'Organization Holiday',
      workingDay: 'Working Day',
      annualLeave: 'Annual Leave',
      guestMode: 'Guest Session',
      cloudSynced: 'Cloud Synced',
      signIn: 'Sign In',
      signOut: 'Sign Out'
    }
  },
  bn: {
    appName: 'ছুটি৩৬৫',
    tagline: 'বাংলাদেশ স্মার্ট ছুটি ও ভ্রমণ পরিকল্পনাকারী',
    dashboardTitle: 'আপনার ছুটির পরিকল্পনা করুন আরও বুদ্ধিমত্তার সঙ্গে।',
    dashboardSubtitle: 'বাংলাদেশের ২০২৭–২০৩০ সালের সরকারি ছুটি ও বার্ষিক ছুটির স্মার্ট বিশ্লেষণ।',
    nav: {
      dashboard: 'ড্যাশবোর্ড',
      calendar: 'ছুটির ক্যালেন্ডার',
      directory: 'সকল ছুটি',
      planner: 'স্মার্ট ভ্রমণ পরিকল্পনাকারী',
      plans: 'আমার ছুটির পরিকল্পনা',
      upcoming: 'আসন্ন ছুটিসমূহ',
      settings: 'সেটিংস',
      admin: 'অ্যাডমিন প্যানেল'
    },
    kpi: {
      publicHolidays: 'প্রযোজ্য সরকারি ছুটি',
      weeklyHolidays: 'সাপ্তাহিক ছুটি',
      upcomingHolidays: 'আসন্ন ছুটি',
      nextLongWeekend: 'পরবর্তী দীর্ঘ সাপ্তাহিক ছুটি',
      leaveBalance: 'বার্ষিক ছুটির ব্যালেন্স',
      potentialDays: 'সম্ভাব্য মোট ছুটি'
    },
    categories: {
      All: 'সকল বিভাগ',
      National: 'জাতীয়',
      Religious: 'ধর্মীয়',
      Cultural: 'সাংস্কৃতিক',
      'Executive Order': 'নির্বাহী আদেশ',
      Optional: 'ঐচ্ছিক',
      Organization: 'প্রাতিষ্ঠানিক',
      Personal: 'ব্যক্তিগত'
    },
    statuses: {
      All: 'সকল অবস্থা',
      Confirmed: 'নিশ্চিত',
      Provisional: 'সম্ভাব্য',
      'Tentative (Moon Sighting)': 'চাঁদ দেখার ওপর নির্ভরশীল'
    },
    recCategories: {
      All: 'সকল সুযোগ',
      'Best Zero-Leave Vacation': 'সেরা শূন্য-ছুটি অবকাশ',
      'Best Long Weekend': 'সেরা দীর্ঘ সাপ্তাহিক ছুটি',
      'Best Short Vacation': 'সেরা স্বল্পকালীন ভ্রমণ',
      'Best Long Vacation': 'সেরা দীর্ঘ অবকাশ',
      'Best Eid Vacation': 'সেরা ঈদের ছুটি',
      'Best Festival Vacation': 'সেরা উৎসবের ছুটি',
      'Best Annual Leave Optimization': 'সেরা বার্ষিক ছুটি অপ্টিমাইজেশন'
    },
    daysShort: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'],
    daysFull: ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'],
    months: [
      'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
    ],
    monthsShort: ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'],
    common: {
      searchPlaceholder: 'ছুটি, তারিখ বা পরিকল্পনা খুঁজুন...',
      year: 'বছর',
      today: 'আজ',
      days: 'দিন',
      day: 'দিন',
      leave: 'বার্ষিক ছুটি',
      zeroLeave: '০ বার্ষিক ছুটি',
      savePlan: 'পরিকল্পনায় সংরক্ষণ করুন',
      saved: 'সংরক্ষিত',
      createPlan: 'নতুন পরিকল্পনা তৈরি করুন',
      edit: 'সম্পাদনা',
      delete: 'মুছে ফেলুন',
      cancel: 'বাতিল',
      save: 'সংরক্ষণ করুন',
      close: 'বন্ধ করুন',
      exportCsv: 'CSV ডাউনলোড',
      exportExcel: 'Excel ডাউনলোড',
      exportPdf: 'প্রিন্ট / PDF',
      exportIcs: '.ICS ডাউনলোড',
      source: 'সরকারি সূত্র',
      noResults: 'কোনো তথ্য পাওয়া যায়নি।',
      dhakaTime: 'ঢাকা সময় (BST)',
      efficiency: 'দক্ষতা',
      consecutive: 'টানা ছুটি',
      annualLeaveUsed: 'প্রয়োজনীয় বার্ষিক ছুটি',
      weeklyOff: 'সাপ্তাহিক ছুটি',
      publicHoliday: 'সরকারি ছুটি',
      orgHoliday: 'প্রাতিষ্ঠানিক ছুটি',
      workingDay: 'কর্মদিবস',
      annualLeave: 'বার্ষিক ছুটি',
      guestMode: 'গেস্ট সেশন',
      cloudSynced: 'ক্লাউড সিঙ্কড',
      signIn: 'সাইন ইন',
      signOut: 'সাইন আউট'
    }
  }
};

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBnDigits(input) {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}
function formatNum(val, useBn) {
  return useBn ? toBnDigits(val) : String(val);
}

// ============================================================================
// 3. DATE HELPERS (Asia/Dhaka Safe, Pure Local YYYY-MM-DD)
// ============================================================================
function parseDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}
function toDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
function addDays(dateStr, days) {
  const dt = parseDate(dateStr);
  dt.setDate(dt.getDate() + days);
  return toDateStr(dt);
}
function diffDays(startStr, endStr) {
  const a = parseDate(startStr);
  const b = parseDate(endStr);
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}
function getDhakaTodayStr() {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());
    return parts;
  } catch {
    return toDateStr(new Date());
  }
}
function getSaturdayOccurrenceInMonth(date) {
  // Returns 1, 2, 3, 4, or 5 for which Saturday of the month this date is
  return Math.ceil(date.getDate() / 7);
}
function formatDisplayDate(dateStr, lang, useBn) {
  const dt = parseDate(dateStr);
  const t = TRANSLATIONS[lang];
  const day = formatNum(dt.getDate(), useBn);
  const month = t.monthsShort[dt.getMonth()];
  const year = formatNum(dt.getFullYear(), useBn);
  return `${day} ${month} ${year}`;
}

// ============================================================================
// 4. COMPREHENSIVE 2027–2030 BANGLADESH HOLIDAY DATABASE
// ============================================================================
const MOPA_URL = 'https://mopa.gov.bd/site/view/notifications';

function buildSeedHolidays() {
  const years = [2027, 2028, 2029, 2030];
  const records = [];

  // Fixed Annual National & Public Holidays (Confirmed - Annual Fixed)
  const fixedTemplates = [
    {
      code: 'feb21',
      mmdd: '02-21',
      nameEn: 'Shaheed Day & International Mother Language Day',
      nameBn: 'শহীদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস',
      category: 'National',
      holidayType: 'General Public Holiday',
      confirmationStatus: 'Confirmed',
      applicableEmployment: ['Government', 'Bank', 'Corporate', 'Private', 'Educational'],
      descriptionEn: 'National day of mourning and remembrance honoring the martyrs of the 1952 Bengali Language Movement.',
      descriptionBn: '১৯৫২ সালের ভাষা আন্দোলনের শহীদদের স্মরণে পালিত জাতীয় দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস।'
    },
    {
      code: 'mar26',
      mmdd: '03-26',
      nameEn: 'Independence & National Day',
      nameBn: 'স্বাধীনতা ও জাতীয় দিবস',
      category: 'National',
      holidayType: 'General Public Holiday',
      confirmationStatus: 'Confirmed',
      applicableEmployment: ['Government', 'Bank', 'Corporate', 'Private', 'Educational'],
      descriptionEn: 'Commemorates the declaration of independence of Bangladesh on March 26, 1971.',
      descriptionBn: '১৯৭১ সালের ২৬শে মার্চ বাংলাদেশের স্বাধীনতা ঘোষণার স্মরণে পালিত জাতীয় দিবস।'
    },
    {
      code: 'apr14',
      mmdd: '04-14',
      nameEn: 'Pahela Baishakh (Bengali New Year)',
      nameBn: 'পহেলা বৈশাখ (বাংলা নববর্ষ)',
      category: 'Cultural',
      holidayType: 'Executive Order',
      confirmationStatus: 'Confirmed',
      applicableEmployment: ['Government', 'Bank', 'Corporate', 'Private', 'Educational'],
      descriptionEn: 'First day of the Bengali calendar, celebrated nationwide with cultural festivities.',
      descriptionBn: 'বাংলা বর্ষপঞ্জির প্রথম দিন, সারাদেশে উৎসবমুখর পরিবেশে উদযাপিত হয়।'
    },
    {
      code: 'may01',
      mmdd: '05-01',
      nameEn: 'May Day (International Workers\' Day)',
      nameBn: 'মে দিবস (আন্তর্জাতিক শ্রমিক দিবস)',
      category: 'National',
      holidayType: 'General Public Holiday',
      confirmationStatus: 'Confirmed',
      applicableEmployment: ['Government', 'Bank', 'Corporate', 'Private', 'Educational'],
      descriptionEn: 'International Workers\' Day recognizing labor rights and contributions.',
      descriptionBn: 'শ্রমজীবী মানুষের অধিকার ও অবদানের স্বীকৃতিস্বরূপ পালিত আন্তর্জাতিক শ্রমিক দিবস।'
    },
    {
      code: 'dec16',
      mmdd: '12-16',
      nameEn: 'Victory Day',
      nameBn: 'বিজয় দিবস',
      category: 'National',
      holidayType: 'General Public Holiday',
      confirmationStatus: 'Confirmed',
      applicableEmployment: ['Government', 'Bank', 'Corporate', 'Private', 'Educational'],
      descriptionEn: 'Celebrates the victory of Bangladesh in the 1971 Liberation War.',
      descriptionBn: '১৯৭১ সালের মহান মুক্তিযুদ্ধে বাংলাদেশের চূড়ান্ত বিজয়ের স্মরণে পালিত জাতীয় দিবস।'
    },
    {
      code: 'dec25',
      mmdd: '12-25',
      nameEn: 'Christmas Day',
      nameBn: 'বড়দিন (যিশু খ্রিস্টের জন্মদিন)',
      category: 'Religious',
      holidayType: 'General Public Holiday',
      confirmationStatus: 'Confirmed',
      applicableEmployment: ['Government', 'Bank', 'Corporate', 'Private', 'Educational'],
      descriptionEn: 'Public holiday celebrating Christmas across Bangladesh.',
      descriptionBn: 'খ্রিস্টান ধর্মাবলম্বীদের প্রধান ধর্মীয় উৎসব বড়দিন উপলক্ষে সরকারি ছুটি।'
    }
  ];

  years.forEach((year) => {
    fixedTemplates.forEach((tpl) => {
      const date = `${year}-${tpl.mmdd}`;
      records.push({
        id: `${year}-${tpl.code}`,
        nameEn: tpl.nameEn,
        nameBn: tpl.nameBn,
        date,
        year,
        category: tpl.category,
        holidayType: tpl.holidayType,
        confirmationStatus: tpl.confirmationStatus,
        applicableEmployment: tpl.applicableEmployment,
        descriptionEn: tpl.descriptionEn,
        descriptionBn: tpl.descriptionBn,
        sourceUrl: MOPA_URL
      });
    });
  });

  // Lunar, Hijri & Festival Holidays (Projected 2027–2030, strictly marked Tentative / Provisional)
  const lunarByYear = {
    2027: [
      { code: 'shab-e-barat', date: '2027-01-24', nameEn: 'Shab-e-Barat', nameBn: 'শবে বরাত', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Night of Forgiveness (15th Sha\'ban). Subject to moon sighting.', descBn: 'পবিত্র শবে বরাত (চাঁদ দেখার ওপর নির্ভরশীল)।' },
      { code: 'jumatul-bidah', date: '2027-03-05', nameEn: 'Jumatul Bidah', nameBn: 'জুমাতুল বিদা', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Last Friday of the holy month of Ramadan.', descBn: 'পবিত্র রমজান মাসের শেষ শুক্রবার।' },
      { code: 'shab-e-qadr', date: '2027-03-06', nameEn: 'Shab-e-Qadr', nameBn: 'শবে কদর', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Night of Decree (27th Ramadan). Subject to moon sighting.', descBn: 'পবিত্র লাইলাতুল কদর (চাঁদ দেখার ওপর নির্ভরশীল)।' },
      { code: 'eid-fitr-1', date: '2027-03-09', nameEn: 'Eid-ul-Fitr (Day Before)', nameBn: 'ঈদুল ফিতর (পূর্বের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday ahead of Eid-ul-Fitr.', descBn: 'ঈদুল ফিতর উপলক্ষে নির্বাহী আদেশে সরকারি ছুটি।' },
      { code: 'eid-fitr-2', date: '2027-03-10', nameEn: 'Eid-ul-Fitr', nameBn: 'ঈদুল ফিতর', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Festival of Breaking the Fast. Subject to moon sighting.', descBn: 'মুসলমানদের প্রধান ধর্মীয় উৎসব পবিত্র ঈদুল ফিতর (চাঁদ দেখার ওপর নির্ভরশীল)।' },
      { code: 'eid-fitr-3', date: '2027-03-11', nameEn: 'Eid-ul-Fitr (Day After)', nameBn: 'ঈদুল ফিতর (পরের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday following Eid-ul-Fitr.', descBn: 'ঈদুল ফিতর উপলক্ষে নির্বাহী আদেশে পরের দিন ছুটি।' },
      { code: 'buddha-purnima', date: '2027-05-20', nameEn: 'Buddha Purnima', nameBn: 'বুদ্ধ পূর্ণিমা', category: 'Religious', holidayType: 'General Public Holiday', status: 'Provisional', descEn: 'Celebrates the birth, enlightenment, and passing of Gautama Buddha.', descBn: 'বৌদ্ধ ধর্মাবলম্বীদের প্রধান ধর্মীয় উৎসব বুদ্ধ পূর্ণিমা।' },
      { code: 'eid-adha-1', date: '2027-05-16', nameEn: 'Eid-ul-Adha (Day Before)', nameBn: 'ঈদুল আযহা (পূর্বের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday ahead of Eid-ul-Adha.', descBn: 'ঈদুল আযহা উপলক্ষে নির্বাহী আদেশে সরকারি ছুটি।' },
      { code: 'eid-adha-2', date: '2027-05-17', nameEn: 'Eid-ul-Adha', nameBn: 'ঈদুল আযহা', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Festival of Sacrifice. Subject to moon sighting.', descBn: 'পবিত্র ঈদুল আযহা (চাঁদ দেখার ওপর নির্ভরশীল)।' },
      { code: 'eid-adha-3', date: '2027-05-18', nameEn: 'Eid-ul-Adha (Day After)', nameBn: 'ঈদুল আযহা (পরের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday following Eid-ul-Adha.', descBn: 'ঈদুল আযহা উপলক্ষে নির্বাহী আদেশে পরের দিন ছুটি।' },
      { code: 'islamic-ny', date: '2027-06-06', nameEn: 'Islamic New Year (1st Muharram)', nameBn: 'হিজরি নববর্ষ', category: 'Optional', holidayType: 'Optional Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Optional holiday marking the Islamic New Year.', descBn: 'হিজরি নববর্ষ উপলক্ষে ঐচ্ছিক ছুটি।' },
      { code: 'ashura', date: '2027-06-15', nameEn: 'Ashura (10th Muharram)', nameBn: 'পবিত্র আশুরা', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Observance of 10th Muharram. Subject to moon sighting.', descBn: 'পবিত্র আশুরা উপলক্ষে সরকারি ছুটি (চাঁদ দেখার ওপর নির্ভরশীল)।' },
      { code: 'eid-milad', date: '2027-08-15', nameEn: 'Eid-e-Milad-un-Nabi', nameBn: 'ঈদে মিলাদুন্নবী (সা.)', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Observance of the birth of Prophet Muhammad (PBUH).', descBn: 'পবিত্র ঈদে মিলাদুন্নবী (সা.) (চাঁদ দেখার ওপর নির্ভরশীল)।' },
      { code: 'janmashtami', date: '2027-08-25', nameEn: 'Janmashtami', nameBn: 'জন্মাষ্টমী', category: 'Religious', holidayType: 'General Public Holiday', status: 'Provisional', descEn: 'Celebrates the birth of Lord Krishna.', descBn: 'শ্রীকৃষ্ণের জন্মদিন উপলক্ষে সরকারি ছুটি।' },
      { code: 'durga-navami', date: '2027-10-09', nameEn: 'Durga Puja (Maha Navami)', nameBn: 'দুর্গাপূজা (মহানবমী)', category: 'Optional', holidayType: 'Optional Holiday', status: 'Provisional', descEn: 'Optional holiday for Maha Navami of Sharadiya Durga Puja.', descBn: 'শারদীয় দুর্গাপূজার মহানবমী উপলক্ষে ঐচ্ছিক ছুটি।' },
      { code: 'durga-dashami', date: '2027-10-10', nameEn: 'Durga Puja (Bijoya Dashami)', nameBn: 'দুর্গাপূজা (বিজয়া দশমী)', category: 'Religious', holidayType: 'General Public Holiday', status: 'Provisional', descEn: 'Public holiday for Bijoya Dashami, the culmination of Durga Puja.', descBn: 'শারদীয় দুর্গাপূজার বিজয়া দশমী উপলক্ষে সাধারণ ছুটি।' }
    ],
    2028: [
      { code: 'shab-e-barat', date: '2028-01-13', nameEn: 'Shab-e-Barat', nameBn: 'শবে বরাত', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Night of Forgiveness (15th Sha\'ban). Subject to moon sighting.', descBn: 'পবিত্র শবে বরাত (চাঁদ দেখার ওপর নির্ভরশীল)।' },
      { code: 'jumatul-bidah', date: '2028-02-25', nameEn: 'Jumatul Bidah', nameBn: 'জুমাতুল বিদা', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Last Friday of Ramadan.', descBn: 'পবিত্র রমজান মাসের শেষ শুক্রবার।' },
      { code: 'shab-e-qadr', date: '2028-02-23', nameEn: 'Shab-e-Qadr', nameBn: 'শবে কদর', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Night of Decree (27th Ramadan).', descBn: 'পবিত্র লাইলাতুল কদর (চাঁদ দেখার ওপর নির্ভরশীল)।' },
      { code: 'eid-fitr-1', date: '2028-02-26', nameEn: 'Eid-ul-Fitr (Day Before)', nameBn: 'ঈদুল ফিতর (পূর্বের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday ahead of Eid-ul-Fitr.', descBn: 'ঈদুল ফিতর উপলক্ষে নির্বাহী আদেশে সরকারি ছুটি।' },
      { code: 'eid-fitr-2', date: '2028-02-27', nameEn: 'Eid-ul-Fitr', nameBn: 'ঈদুল ফিতর', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Festival of Breaking the Fast.', descBn: 'পবিত্র ঈদুল ফিতর (চাঁদ দেখার ওপর নির্ভরশীল)।' },
      { code: 'eid-fitr-3', date: '2028-02-28', nameEn: 'Eid-ul-Fitr (Day After)', nameBn: 'ঈদুল ফিতর (পরের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday following Eid-ul-Fitr.', descBn: 'ঈদুল ফিতর উপলক্ষে নির্বাহী আদেশে পরের দিন ছুটি।' },
      { code: 'eid-adha-1', date: '2028-05-04', nameEn: 'Eid-ul-Adha (Day Before)', nameBn: 'ঈদুল আযহা (পূর্বের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday ahead of Eid-ul-Adha.', descBn: 'ঈদুল আযহা উপলক্ষে নির্বাহী আদেশে সরকারি ছুটি।' },
      { code: 'eid-adha-2', date: '2028-05-05', nameEn: 'Eid-ul-Adha', nameBn: 'ঈদুল আযহা', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Festival of Sacrifice.', descBn: 'পবিত্র ঈদুল আযহা (চাঁদ দেখার ওপর নির্ভরশীল)।' },
      { code: 'eid-adha-3', date: '2028-05-06', nameEn: 'Eid-ul-Adha (Day After)', nameBn: 'ঈদুল আযহা (পরের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday following Eid-ul-Adha.', descBn: 'ঈদুল আযহা উপলক্ষে নির্বাহী আদেশে পরের দিন ছুটি।' },
      { code: 'buddha-purnima', date: '2028-05-09', nameEn: 'Buddha Purnima', nameBn: 'বুদ্ধ পূর্ণিমা', category: 'Religious', holidayType: 'General Public Holiday', status: 'Provisional', descEn: 'Celebrates the birth and enlightenment of Gautama Buddha.', descBn: 'বৌদ্ধ ধর্মাবলম্বীদের প্রধান ধর্মীয় উৎসব বুদ্ধ পূর্ণিমা।' },
      { code: 'islamic-ny', date: '2028-05-25', nameEn: 'Islamic New Year (1st Muharram)', nameBn: 'হিজরি নববর্ষ', category: 'Optional', holidayType: 'Optional Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Optional holiday marking the Islamic New Year.', descBn: 'হিজরি নববর্ষ উপলক্ষে ঐচ্ছিক ছুটি।' },
      { code: 'ashura', date: '2028-06-03', nameEn: 'Ashura (10th Muharram)', nameBn: 'পবিত্র আশুরা', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Observance of 10th Muharram.', descBn: 'পবিত্র আশুরা উপলক্ষে সরকারি ছুটি।' },
      { code: 'eid-milad', date: '2028-08-03', nameEn: 'Eid-e-Milad-un-Nabi', nameBn: 'ঈদে মিলাদুন্নবী (সা.)', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Observance of the birth of Prophet Muhammad (PBUH).', descBn: 'পবিত্র ঈদে মিলাদুন্নবী (সা.)।' },
      { code: 'janmashtami', date: '2028-08-14', nameEn: 'Janmashtami', nameBn: 'জন্মাষ্টমী', category: 'Religious', holidayType: 'General Public Holiday', status: 'Provisional', descEn: 'Celebrates the birth of Lord Krishna.', descBn: 'শ্রীকৃষ্ণের জন্মদিন উপলক্ষে সরকারি ছুটি।' },
      { code: 'durga-navami', date: '2028-09-27', nameEn: 'Durga Puja (Maha Navami)', nameBn: 'দুর্গাপূজা (মহানবমী)', category: 'Optional', holidayType: 'Optional Holiday', status: 'Provisional', descEn: 'Optional holiday for Maha Navami.', descBn: 'শারদীয় দুর্গাপূজার মহানবমী উপলক্ষে ঐচ্ছিক ছুটি।' },
      { code: 'durga-dashami', date: '2028-09-28', nameEn: 'Durga Puja (Bijoya Dashami)', nameBn: 'দুর্গাপূজা (বিজয়া দশমী)', category: 'Religious', holidayType: 'General Public Holiday', status: 'Provisional', descEn: 'Public holiday for Bijoya Dashami.', descBn: 'শারদীয় দুর্গাপূজার বিজয়া দশমী উপলক্ষে সাধারণ ছুটি।' }
    ],
    2029: [
      { code: 'shab-e-barat', date: '2029-01-01', nameEn: 'Shab-e-Barat', nameBn: 'শবে বরাত', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Night of Forgiveness (15th Sha\'ban).', descBn: 'পবিত্র শবে বরাত (চাঁদ দেখার ওপর নির্ভরশীল)।' },
      { code: 'jumatul-bidah', date: '2029-02-09', nameEn: 'Jumatul Bidah', nameBn: 'জুমাতুল বিদা', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Last Friday of Ramadan.', descBn: 'পবিত্র রমজান মাসের শেষ শুক্রবার।' },
      { code: 'shab-e-qadr', date: '2029-02-11', nameEn: 'Shab-e-Qadr', nameBn: 'শবে কদর', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Night of Decree (27th Ramadan).', descBn: 'পবিত্র লাইলাতুল কদর।' },
      { code: 'eid-fitr-1', date: '2029-02-14', nameEn: 'Eid-ul-Fitr (Day Before)', nameBn: 'ঈদুল ফিতর (পূর্বের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday ahead of Eid-ul-Fitr.', descBn: 'ঈদুল ফিতর উপলক্ষে নির্বাহী আদেশে সরকারি ছুটি।' },
      { code: 'eid-fitr-2', date: '2029-02-15', nameEn: 'Eid-ul-Fitr', nameBn: 'ঈদুল ফিতর', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Festival of Breaking the Fast.', descBn: 'পবিত্র ঈদুল ফিতর (চাঁদ দেখার ওপর নির্ভরশীল)।' },
      { code: 'eid-fitr-3', date: '2029-02-16', nameEn: 'Eid-ul-Fitr (Day After)', nameBn: 'ঈদুল ফিতর (পরের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday following Eid-ul-Fitr.', descBn: 'ঈদুল ফিতর উপলক্ষে নির্বাহী আদেশে পরের দিন ছুটি।' },
      { code: 'eid-adha-1', date: '2029-04-23', nameEn: 'Eid-ul-Adha (Day Before)', nameBn: 'ঈদুল আযহা (পূর্বের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday ahead of Eid-ul-Adha.', descBn: 'ঈদুল আযহা উপলক্ষে নির্বাহী আদেশে সরকারি ছুটি।' },
      { code: 'eid-adha-2', date: '2029-04-24', nameEn: 'Eid-ul-Adha', nameBn: 'ঈদুল আযহা', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Festival of Sacrifice.', descBn: 'পবিত্র ঈদুল আযহা (চাঁদ দেখার ওপর নির্ভরশীল)।' },
      { code: 'eid-adha-3', date: '2029-04-25', nameEn: 'Eid-ul-Adha (Day After)', nameBn: 'ঈদুল আযহা (পরের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday following Eid-ul-Adha.', descBn: 'ঈদুল আযহা উপলক্ষে নির্বাহী আদেশে পরের দিন ছুটি।' },
      { code: 'islamic-ny', date: '2029-05-15', nameEn: 'Islamic New Year (1st Muharram)', nameBn: 'হিজরি নববর্ষ', category: 'Optional', holidayType: 'Optional Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Optional holiday marking the Islamic New Year.', descBn: 'হিজরি নববর্ষ উপলক্ষে ঐচ্ছিক ছুটি।' },
      { code: 'ashura', date: '2029-05-24', nameEn: 'Ashura (10th Muharram)', nameBn: 'পবিত্র আশুরা', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Observance of 10th Muharram.', descBn: 'পবিত্র আশুরা উপলক্ষে সরকারি ছুটি।' },
      { code: 'buddha-purnima', date: '2029-05-27', nameEn: 'Buddha Purnima', nameBn: 'বুদ্ধ পূর্ণিমা', category: 'Religious', holidayType: 'General Public Holiday', status: 'Provisional', descEn: 'Celebrates Gautama Buddha.', descBn: 'বৌদ্ধ ধর্মাবলম্বীদের প্রধান ধর্মীয় উৎসব বুদ্ধ পূর্ণিমা।' },
      { code: 'eid-milad', date: '2029-07-24', nameEn: 'Eid-e-Milad-un-Nabi', nameBn: 'ঈদে মিলাদুন্নবী (সা.)', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Observance of the birth of Prophet Muhammad (PBUH).', descBn: 'পবিত্র ঈদে মিলাদুন্নবী (সা.)।' },
      { code: 'janmashtami', date: '2029-09-02', nameEn: 'Janmashtami', nameBn: 'জন্মাষ্টমী', category: 'Religious', holidayType: 'General Public Holiday', status: 'Provisional', descEn: 'Celebrates the birth of Lord Krishna.', descBn: 'শ্রীকৃষ্ণের জন্মদিন উপলক্ষে সরকারি ছুটি।' },
      { code: 'durga-navami', date: '2029-10-16', nameEn: 'Durga Puja (Maha Navami)', nameBn: 'দুর্গাপূজা (মহানবমী)', category: 'Optional', holidayType: 'Optional Holiday', status: 'Provisional', descEn: 'Optional holiday for Maha Navami.', descBn: 'শারদীয় দুর্গাপূজার মহানবমী উপলক্ষে ঐচ্ছিক ছুটি।' },
      { code: 'durga-dashami', date: '2029-10-17', nameEn: 'Durga Puja (Bijoya Dashami)', nameBn: 'দুর্গাপূজা (বিজয়া দশমী)', category: 'Religious', holidayType: 'General Public Holiday', status: 'Provisional', descEn: 'Public holiday for Bijoya Dashami.', descBn: 'শারদীয় দুর্গাপূজার বিজয়া দশমী উপলক্ষে সাধারণ ছুটি।' }
    ],
    2030: [
      { code: 'jumatul-bidah', date: '2030-02-01', nameEn: 'Jumatul Bidah', nameBn: 'জুমাতুল বিদা', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Last Friday of Ramadan.', descBn: 'পবিত্র রমজান মাসের শেষ শুক্রবার।' },
      { code: 'shab-e-qadr', date: '2030-01-31', nameEn: 'Shab-e-Qadr', nameBn: 'শবে কদর', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Night of Decree (27th Ramadan).', descBn: 'পবিত্র লাইলাতুল কদর।' },
      { code: 'eid-fitr-1', date: '2030-02-04', nameEn: 'Eid-ul-Fitr (Day Before)', nameBn: 'ঈদুল ফিতর (পূর্বের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday ahead of Eid-ul-Fitr.', descBn: 'ঈদুল ফিতর উপলক্ষে নির্বাহী আদেশে সরকারি ছুটি।' },
      { code: 'eid-fitr-2', date: '2030-02-05', nameEn: 'Eid-ul-Fitr', nameBn: 'ঈদুল ফিতর', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Festival of Breaking the Fast.', descBn: 'পবিত্র ঈদুল ফিতর (চাঁদ দেখার ওপর নির্ভরশীল)।' },
      { code: 'eid-fitr-3', date: '2030-02-06', nameEn: 'Eid-ul-Fitr (Day After)', nameBn: 'ঈদুল ফিতর (পরের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday following Eid-ul-Fitr.', descBn: 'ঈদুল ফিতর উপলক্ষে নির্বাহী আদেশে পরের দিন ছুটি।' },
      { code: 'eid-adha-1', date: '2030-04-12', nameEn: 'Eid-ul-Adha (Day Before)', nameBn: 'ঈদুল আযহা (পূর্বের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday ahead of Eid-ul-Adha.', descBn: 'ঈদুল আযহা উপলক্ষে নির্বাহী আদেশে সরকারি ছুটি।' },
      { code: 'eid-adha-2', date: '2030-04-13', nameEn: 'Eid-ul-Adha', nameBn: 'ঈদুল আযহা', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Festival of Sacrifice.', descBn: 'পবিত্র ঈদুল আযহা (চাঁদ দেখার ওপর নির্ভরশীল)।' },
      { code: 'eid-adha-3', date: '2030-04-14', nameEn: 'Eid-ul-Adha (Day After)', nameBn: 'ঈদুল আযহা (পরের দিন)', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Executive order holiday following Eid-ul-Adha.', descBn: 'ঈদুল আযহা উপলক্ষে নির্বাহী আদেশে পরের দিন ছুটি।' },
      { code: 'islamic-ny', date: '2030-05-04', nameEn: 'Islamic New Year (1st Muharram)', nameBn: 'হিজরি নববর্ষ', category: 'Optional', holidayType: 'Optional Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Optional holiday marking the Islamic New Year.', descBn: 'হিজরি নববর্ষ উপলক্ষে ঐচ্ছিক ছুটি।' },
      { code: 'ashura', date: '2030-05-13', nameEn: 'Ashura (10th Muharram)', nameBn: 'পবিত্র আশুরা', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Observance of 10th Muharram.', descBn: 'পবিত্র আশুরা উপলক্ষে সরকারি ছুটি।' },
      { code: 'buddha-purnima', date: '2030-05-17', nameEn: 'Buddha Purnima', nameBn: 'বুদ্ধ পূর্ণিমা', category: 'Religious', holidayType: 'General Public Holiday', status: 'Provisional', descEn: 'Celebrates Gautama Buddha.', descBn: 'বৌদ্ধ ধর্মাবলম্বীদের প্রধান ধর্মীয় উৎসব বুদ্ধ পূর্ণিমা।' },
      { code: 'eid-milad', date: '2030-07-13', nameEn: 'Eid-e-Milad-un-Nabi', nameBn: 'ঈদে মিলাদুন্নবী (সা.)', category: 'Religious', holidayType: 'General Public Holiday', status: 'Tentative (Moon Sighting)', descEn: 'Observance of the birth of Prophet Muhammad (PBUH).', descBn: 'পবিত্র ঈদে মিলাদুন্নবী (সা.)।' },
      { code: 'janmashtami', date: '2030-08-22', nameEn: 'Janmashtami', nameBn: 'জন্মাষ্টমী', category: 'Religious', holidayType: 'General Public Holiday', status: 'Provisional', descEn: 'Celebrates the birth of Lord Krishna.', descBn: 'শ্রীকৃষ্ণের জন্মদিন উপলক্ষে সরকারি ছুটি।' },
      { code: 'durga-navami', date: '2030-10-05', nameEn: 'Durga Puja (Maha Navami)', nameBn: 'দুর্গাপূজা (মহানবমী)', category: 'Optional', holidayType: 'Optional Holiday', status: 'Provisional', descEn: 'Optional holiday for Maha Navami.', descBn: 'শারদীয় দুর্গাপূজার মহানবমী উপলক্ষে ঐচ্ছিক ছুটি।' },
      { code: 'durga-dashami', date: '2030-10-06', nameEn: 'Durga Puja (Bijoya Dashami)', nameBn: 'দুর্গাপূজা (বিজয়া দশমী)', category: 'Religious', holidayType: 'General Public Holiday', status: 'Provisional', descEn: 'Public holiday for Bijoya Dashami.', descBn: 'শারদীয় দুর্গাপূজার বিজয়া দশমী উপলক্ষে সাধারণ ছুটি।' },
      { code: 'shab-e-barat-2030', date: '2030-12-11', nameEn: 'Shab-e-Barat', nameBn: 'শবে বরাত', category: 'Executive Order', holidayType: 'Executive Order', status: 'Tentative (Moon Sighting)', descEn: 'Night of Forgiveness (15th Sha\'ban).', descBn: 'পবিত্র শবে বরাত (চাঁদ দেখার ওপর নির্ভরশীল)।' }
    ]
  };

  Object.entries(lunarByYear).forEach(([yr, list]) => {
    list.forEach((item) => {
      records.push({
        id: `${yr}-${item.code}`,
        nameEn: item.nameEn,
        nameBn: item.nameBn,
        date: item.date,
        year: Number(yr),
        category: item.category,
        holidayType: item.holidayType,
        confirmationStatus: item.status,
        applicableEmployment:
          item.category === 'Optional'
            ? ['Government', 'Educational']
            : ['Government', 'Bank', 'Corporate', 'Private', 'Educational'],
        descriptionEn: item.descEn,
        descriptionBn: item.descBn,
        sourceUrl: MOPA_URL
      });
    });
  });

  return records.sort((a, b) => a.date.localeCompare(b.date));
}

const SEED_HOLIDAYS = buildSeedHolidays();

// ============================================================================
// 5. EMPLOYMENT PRESETS & SCHEDULE ENGINE
// ============================================================================
const EMPLOYMENT_PRESETS = {
  Government: {
    labelEn: 'Government Employee',
    labelBn: 'সরকারি চাকরিজীবী',
    weeklyOffDays: [5, 6], // Fri, Sat
    alternateSaturday: 'all_off',
    applyGeneral: true,
    applyExecutive: true,
    applyOptional: true,
    annualLeaveBalance: 20
  },
  Bank: {
    labelEn: 'Bank Employee',
    labelBn: 'ব্যাংক কর্মকর্তা',
    weeklyOffDays: [5, 6],
    alternateSaturday: 'all_off',
    applyGeneral: true,
    applyExecutive: true,
    applyOptional: false,
    annualLeaveBalance: 20
  },
  Corporate: {
    labelEn: 'Corporate Employee',
    labelBn: 'কর্পোরেট চাকরিজীবী',
    weeklyOffDays: [5, 6],
    alternateSaturday: 'all_off',
    applyGeneral: true,
    applyExecutive: true,
    applyOptional: false,
    annualLeaveBalance: 15
  },
  Private: {
    labelEn: 'Private Company Employee',
    labelBn: 'বেসরকারি প্রতিষ্ঠানের কর্মী',
    weeklyOffDays: [5], // Friday only
    alternateSaturday: 'odd_off', // 1st & 3rd Saturday off
    applyGeneral: true,
    applyExecutive: false,
    applyOptional: false,
    annualLeaveBalance: 14
  },
  Educational: {
    labelEn: 'Educational Institution',
    labelBn: 'শিক্ষা প্রতিষ্ঠান',
    weeklyOffDays: [5, 6],
    alternateSaturday: 'all_off',
    applyGeneral: true,
    applyExecutive: true,
    applyOptional: true,
    annualLeaveBalance: 20
  },
  Freelancer: {
    labelEn: 'Freelancer',
    labelBn: 'ফ্রিল্যান্সার',
    weeklyOffDays: [0, 6], // Sat, Sun (International client schedule)
    alternateSaturday: 'all_off',
    applyGeneral: false,
    applyExecutive: false,
    applyOptional: false,
    annualLeaveBalance: 20
  },
  'Self-Employed': {
    labelEn: 'Self-Employed',
    labelBn: 'স্ব-নিয়োজিত / উদ্যোক্তা',
    weeklyOffDays: [5],
    alternateSaturday: 'all_working',
    applyGeneral: true,
    applyExecutive: false,
    applyOptional: false,
    annualLeaveBalance: 15
  },
  Custom: {
    labelEn: 'Custom Schedule',
    labelBn: 'কাস্টম সময়সূচী',
    weeklyOffDays: [5, 6],
    alternateSaturday: 'all_off',
    applyGeneral: true,
    applyExecutive: true,
    applyOptional: false,
    annualLeaveBalance: 15
  }
};

function isWeeklyOff(dateStr, schedule) {
  const dt = parseDate(dateStr);
  const dow = dt.getDay(); // 0=Sun ... 5=Fri, 6=Sat
  if (dow === 6) {
    if (schedule.alternateSaturday === 'all_off') return true;
    if (schedule.alternateSaturday === 'all_working') return false;
    const occ = getSaturdayOccurrenceInMonth(dt);
    if (schedule.alternateSaturday === 'odd_off') return occ === 1 || occ === 3 || occ === 5;
    if (schedule.alternateSaturday === 'even_off') return occ === 2 || occ === 4;
  }
  return schedule.weeklyOffDays.includes(dow);
}

function isHolidayApplicable(holiday, schedule) {
  if (holiday.category === 'Organization' || holiday.category === 'Personal') return true;
  if (holiday.category === 'Optional' || holiday.holidayType === 'Optional Holiday') {
    return !!schedule.applyOptional;
  }
  if (holiday.category === 'Executive Order' || holiday.holidayType === 'Executive Order') {
    return !!schedule.applyExecutive;
  }
  return !!schedule.applyGeneral;
}

// ============================================================================
// 6. REAL SMART VACATION RECOMMENDATION ENGINE (Non-Hardcoded)
// ============================================================================
function buildYearDayMap(year, holidays, schedule) {
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  const holidayByDate = {};

  holidays.forEach((h) => {
    if (h.year !== year) return;
    if (!isHolidayApplicable(h, schedule)) return;
    if (!holidayByDate[h.date]) holidayByDate[h.date] = [];
    holidayByDate[h.date].push(h);
  });

  const days = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = toDateStr(d);
    const weekly = isWeeklyOff(dateStr, schedule);
    const hols = holidayByDate[dateStr] || [];
    const hasOrg = hols.some((h) => h.category === 'Organization' || h.category === 'Personal');
    const hasPublic = hols.some((h) => h.category !== 'Organization' && h.category !== 'Personal');

    let type = 'working';
    if (hasPublic) type = 'public';
    else if (hasOrg) type = 'org';
    else if (weekly) type = 'weekly';

    days.push({
      date: dateStr,
      dow: d.getDay(),
      type,
      isOff: type !== 'working',
      isWeekly: weekly,
      holidays: hols
    });
  }
  return days;
}

function generateSmartRecommendations(year, holidays, schedule, leaveBudget = 10) {
  const days = buildYearDayMap(year, holidays, schedule);
  const n = days.length;
  const candidates = [];

  // Scan windows from 3 to 14 consecutive days
  for (let i = 0; i < n; i++) {
    // Only start a vacation window on an off-day or if the previous day wasn't an off-day
    if (i > 0 && days[i - 1].isOff) continue;

    for (let len = 3; len <= 14 && i + len <= n; len++) {
      const j = i + len - 1;
      // Don't stop early if the very next day is already an off-day (always include natural adjacent off-days)
      if (j + 1 < n && days[j + 1].isOff) continue;

      const slice = days.slice(i, j + 1);
      // Edges must be off-days so we never waste leave on the start or end
      if (!slice[0].isOff || !slice[slice.length - 1].isOff) continue;

      let leaveRequired = 0;
      let publicCount = 0;
      let orgCount = 0;
      let weeklyCount = 0;
      const holidayNames = [];

      slice.forEach((d) => {
        if (d.type === 'working') leaveRequired++;
        else if (d.type === 'public') {
          publicCount++;
          d.holidays.forEach((h) => holidayNames.push(h.nameEn));
        } else if (d.type === 'org') {
          orgCount++;
          d.holidays.forEach((h) => holidayNames.push(h.nameEn));
        } else if (d.type === 'weekly') {
          weeklyCount++;
        }
      });

      // Must include at least one public/org holiday OR be a 3+ day zero-leave break
      if (publicCount + orgCount === 0 && leaveRequired === 0 && len < 3) continue;
      if (publicCount + orgCount === 0 && leaveRequired > 0) continue;
      if (leaveRequired > Math.min(leaveBudget, 5)) continue;
      if (leaveRequired > len / 2) continue; // Low efficiency

      const uniqueNames = [...new Set(holidayNames)];
      const efficiency = Number((len / Math.max(leaveRequired, 0.5)).toFixed(2));
      const joinedNames = uniqueNames.join(' ').toLowerCase();

      let category = 'Best Annual Leave Optimization';
      if (joinedNames.includes('eid-ul-fitr') || joinedNames.includes('eid-ul-adha')) {
        category = 'Best Eid Vacation';
      } else if (
        joinedNames.includes('durga') ||
        joinedNames.includes('baishakh') ||
        joinedNames.includes('christmas') ||
        joinedNames.includes('buddha')
      ) {
        category = 'Best Festival Vacation';
      } else if (leaveRequired === 0 && len >= 3) {
        category = 'Best Zero-Leave Vacation';
      } else if (len >= 7) {
        category = 'Best Long Vacation';
      } else if (len >= 4 && len <= 6 && leaveRequired <= 2) {
        category = 'Best Short Vacation';
      } else if (len >= 3 && len <= 4 && leaveRequired <= 1) {
        category = 'Best Long Weekend';
      }

      const score = len * 2.5 + (publicCount + orgCount) * 2 - leaveRequired * 2.2 + efficiency * 0.8;

      candidates.push({
        id: `rec-${slice[0].date}-${slice[slice.length - 1].date}`,
        startDate: slice[0].date,
        endDate: slice[slice.length - 1].date,
        totalDays: len,
        leaveRequired,
        publicCount,
        orgCount,
        weeklyCount,
        efficiency,
        category,
        holidayNames: uniqueNames,
        score,
        days: slice.map((d) => ({
          date: d.date,
          dow: d.dow,
          status: d.type === 'working' ? 'annual_leave' : d.type,
          holidayNameEn: d.holidays[0]?.nameEn || null,
          holidayNameBn: d.holidays[0]?.nameBn || null
        }))
      });
    }
  }

  // Sort by score descending & deduplicate overlapping windows
  candidates.sort((a, b) => b.score - a.score);
  const selected = [];
  for (const cand of candidates) {
    const overlaps = selected.some(
      (s) => !(cand.endDate < s.startDate || cand.startDate > s.endDate)
    );
    if (!overlaps) {
      selected.push(cand);
    }
  }

  return selected.sort((a, b) => a.startDate.localeCompare(b.startDate));
}

// ============================================================================
// 7. EXPORT HELPERS (CSV, Excel, ICS)
// ============================================================================
function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportHolidaysCSV(holidays, lang) {
  const headers = ['Date', 'Weekday', 'Holiday Name (EN)', 'Holiday Name (BN)', 'Category', 'Type', 'Status', 'Year', 'Source'];
  const rows = holidays.map((h) => {
    const dow = TRANSLATIONS.en.daysFull[parseDate(h.date).getDay()];
    return [
      h.date,
      dow,
      `"${(h.nameEn || '').replace(/"/g, '""')}"`,
      `"${(h.nameBn || '').replace(/"/g, '""')}"`,
      h.category,
      h.holidayType,
      h.confirmationStatus,
      h.year,
      h.sourceUrl || ''
    ].join(',');
  });
  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  downloadFile(csv, `Chhuti365_Holidays_${lang}.csv`, 'text/csv;charset=utf-8;');
}

function exportHolidaysExcel(holidays) {
  const rows = holidays
    .map(
      (h) =>
        `<tr><td>${h.date}</td><td>${TRANSLATIONS.en.daysFull[parseDate(h.date).getDay()]}</td><td>${h.nameEn}</td><td>${h.nameBn}</td><td>${h.category}</td><td>${h.confirmationStatus}</td><td>${h.year}</td></tr>`
    )
    .join('');
  const html = `<html><head><meta charset="UTF-8"></head><body><table border="1"><thead><tr><th>Date</th><th>Day</th><th>Name (EN)</th><th>Name (BN)</th><th>Category</th><th>Status</th><th>Year</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
  downloadFile(html, 'Chhuti365_Holidays.xls', 'application/vnd.ms-excel');
}

function exportPlanICS(plan) {
  const dtStart = plan.startDate.replace(/-/g, '');
  const dtEnd = addDays(plan.endDate, 1).replace(/-/g, '');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Chhuti365//Bangladesh Vacation Planner//EN',
    'BEGIN:VEVENT',
    `UID:${plan.id}@chhuti365.app`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:${plan.title}`,
    `DESCRIPTION:${(plan.notes || 'Planned with Chhuti365').replace(/\n/g, '\\n')}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
  downloadFile(ics, `${plan.title.replace(/\s+/g, '_')}.ics`, 'text/calendar;charset=utf-8;');
}

// ============================================================================
// 8. CATEGORY & STATUS BADGE STYLES
// ============================================================================
function getCategoryBadgeClasses(category) {
  switch (category) {
    case 'National':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70';
    case 'Religious':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70';
    case 'Cultural':
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70';
    case 'Executive Order':
      return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/70';
    case 'Optional':
      return 'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700';
    case 'Organization':
      return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800/70';
    case 'Personal':
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70';
    default:
      return 'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700';
  }
}

function getStatusBadgeClasses(status) {
  if (status === 'Confirmed') {
    return 'bg-emerald-50/80 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60';
  }
  if (status === 'Provisional') {
    return 'bg-amber-50/80 text-amber-700 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60';
  }
  return 'bg-orange-50/80 text-orange-700 border-orange-200/80 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800/60';
}

// ============================================================================
// 9. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Navigation & Global State
  const [activePage, setActivePage] = useState('dashboard');
  const [selectedYear, setSelectedYear] = useState(2027);
  const [globalSearch, setGlobalSearch] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Preferences (Persisted in Firestore when signed in)
  const [lang, setLang] = useState('en');
  const [useBnDigits, setUseBnDigits] = useState(false);
  const [theme, setTheme] = useState('system'); // 'light' | 'dark' | 'system'
  const [resolvedDark, setResolvedDark] = useState(false);

  // Auth & User Profile
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(true); // Demo admin toggleable in Settings/Admin
  const [profile, setProfile] = useState({
    displayName: 'Tanvir Ahmed',
    email: 'tanvir@chhuti365.bd',
    employmentType: 'Corporate',
    weeklyOffDays: [5, 6],
    alternateSaturday: 'all_off',
    applyGeneral: true,
    applyExecutive: true,
    applyOptional: false,
    annualLeaveBalance: 15
  });

  // Data Collections
  const [officialHolidays, setOfficialHolidays] = useState(SEED_HOLIDAYS);
  const [customHolidays, setCustomHolidays] = useState([
    {
      id: 'org-foundation-2027',
      nameEn: 'Company Foundation Day',
      nameBn: 'প্রতিষ্ঠানের প্রতিষ্ঠাবার্ষিকী',
      date: '2027-07-15',
      year: 2027,
      category: 'Organization',
      holidayType: 'Organization Holiday',
      confirmationStatus: 'Confirmed',
      applicableEmployment: ['Corporate', 'Private'],
      descriptionEn: 'Annual organization foundation day holiday.',
      descriptionBn: 'প্রতিষ্ঠানের বার্ষিক প্রতিষ্ঠাবার্ষিকী উপলক্ষে ছুটি।',
      sourceUrl: ''
    }
  ]);
  const [vacationPlans, setVacationPlans] = useState([
    {
      id: 'plan-eid-2027',
      title: 'Eid-ul-Fitr Family Getaway',
      startDate: '2027-03-09',
      endDate: '2027-03-13',
      notes: 'Sylhet tea garden trip with family during Eid-ul-Fitr holidays.'
    }
  ]);
  const [auditLogs, setAuditLogs] = useState([
    {
      id: 'log-1',
      action: 'SEED_DATABASE',
      details: 'Initialized 2027–2030 Bangladesh Holiday Database (MOPA projections)',
      actor: 'System Architect',
      timestamp: '2026-12-25 01:00 BST'
    }
  ]);

  // UI Overlays
  const [selectedDateDrawer, setSelectedDateDrawer] = useState(null);
  const [toast, setToast] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const t = TRANSLATIONS[lang];
  const todayStr = useMemo(() => getDhakaTodayStr(), []);

  // Toast helper
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  // Load Google Fonts (Inter + Hind Siliguri)
  useEffect(() => {
    const link = document.createElement('link');
    link.href =
      'https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  // Resolve Theme (Light / Dark / System)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => {
      const isDark = theme === 'dark' || (theme === 'system' && mq.matches);
      setResolvedDark(isDark);
    };
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [theme]);

  // Firebase Auth Initialization (Rule 3: Auth FIRST before any Firestore query)
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Auth fallback:', err);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  // Firestore Real-Time Sync (Rule 1 & Rule 2 compliant)
  useEffect(() => {
    if (!db || !user) return;

    const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
    const unsubProfile = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.profile) setProfile((prev) => ({ ...prev, ...data.profile }));
          if (data.lang) setLang(data.lang);
          if (typeof data.useBnDigits === 'boolean') setUseBnDigits(data.useBnDigits);
          if (data.theme) setTheme(data.theme);
        }
      },
      (err) => console.warn('Profile sync error:', err)
    );

    const plansRef = collection(db, 'artifacts', appId, 'users', user.uid, 'vacation_plans');
    const unsubPlans = onSnapshot(
      plansRef,
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));
          setVacationPlans(list);
        }
      },
      (err) => console.warn('Plans sync error:', err)
    );

    const customRef = collection(db, 'artifacts', appId, 'users', user.uid, 'custom_holidays');
    const unsubCustom = onSnapshot(
      customRef,
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setCustomHolidays(list);
        }
      },
      (err) => console.warn('Custom holidays sync error:', err)
    );

    return () => {
      unsubProfile();
      unsubPlans();
      unsubCustom();
    };
  }, [user]);

  // Persist Profile & Preferences to Firestore
  const persistPreferences = useCallback(
    async (nextProfile, nextLang = lang, nextBn = useBnDigits, nextTheme = theme) => {
      if (!db || !user) return;
      try {
        const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
        await setDoc(
          profileRef,
          {
            profile: nextProfile,
            lang: nextLang,
            useBnDigits: nextBn,
            theme: nextTheme,
            updatedAt: new Date().toISOString()
          },
          { merge: true }
        );
      } catch (err) {
        console.warn('Could not persist profile:', err);
      }
    },
    [user, lang, useBnDigits, theme]
  );

  // Combined Holidays
  const allHolidays = useMemo(() => {
    return [...officialHolidays, ...customHolidays].sort((a, b) => a.date.localeCompare(b.date));
  }, [officialHolidays, customHolidays]);

  const yearHolidays = useMemo(() => {
    return allHolidays.filter((h) => h.year === selectedYear);
  }, [allHolidays, selectedYear]);

  const applicableYearHolidays = useMemo(() => {
    return yearHolidays.filter((h) => isHolidayApplicable(h, profile));
  }, [yearHolidays, profile]);

  // Smart Recommendations for Selected Year
  const recommendations = useMemo(() => {
    return generateSmartRecommendations(
      selectedYear,
      allHolidays,
      profile,
      profile.annualLeaveBalance
    );
  }, [selectedYear, allHolidays, profile]);

  // Dynamically Computed Dashboard KPIs
  const kpis = useMemo(() => {
    const dayMap = buildYearDayMap(selectedYear, allHolidays, profile);
    const weeklyCount = dayMap.filter((d) => d.isWeekly).length;
    const upcomingList = allHolidays.filter(
      (h) => h.date >= todayStr && isHolidayApplicable(h, profile)
    );
    const nextLongWeekend = recommendations.find(
      (r) => r.startDate >= todayStr && r.totalDays >= 3 && r.leaveRequired <= 1
    ) || recommendations[0];

    const usedLeave = vacationPlans.reduce((acc, plan) => {
      const start = parseDate(plan.startDate);
      const end = parseDate(plan.endDate);
      let leave = 0;
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const ds = toDateStr(d);
        const isW = isWeeklyOff(ds, profile);
        const hasH = allHolidays.some((h) => h.date === ds && isHolidayApplicable(h, profile));
        if (!isW && !hasH) leave++;
      }
      return acc + leave;
    }, 0);

    const potentialDays = recommendations
      .slice(0, 4)
      .reduce((sum, r) => sum + r.totalDays, 0);

    return {
      publicCount: applicableYearHolidays.length,
      weeklyCount,
      upcomingCount: upcomingList.filter((h) => h.year === selectedYear).length,
      nextLongWeekend,
      remainingLeave: Math.max(0, profile.annualLeaveBalance - usedLeave),
      usedLeave,
      potentialDays
    };
  }, [selectedYear, allHolidays, profile, applicableYearHolidays, recommendations, vacationPlans, todayStr]);

  // Save a Vacation Plan
  const handleSavePlan = async (planData) => {
    const id = planData.id || `plan-${Date.now()}`;
    const newPlan = { ...planData, id };
    setVacationPlans((prev) => {
      const exists = prev.some((p) => p.id === id);
      const next = exists ? prev.map((p) => (p.id === id ? newPlan : p)) : [...prev, newPlan];
      return next.sort((a, b) => a.startDate.localeCompare(b.startDate));
    });
    if (db && user) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'vacation_plans', id), newPlan);
      } catch (err) {
        console.warn('Plan save error:', err);
      }
    }
    showToast(lang === 'en' ? 'Vacation plan saved!' : 'ছুটির পরিকল্পনা সংরক্ষিত হয়েছে!');
  };

  const handleDeletePlan = async (id) => {
    setVacationPlans((prev) => prev.filter((p) => p.id !== id));
    if (db && user) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'vacation_plans', id));
      } catch (err) {
        console.warn('Plan delete error:', err);
      }
    }
    showToast(lang === 'en' ? 'Vacation plan removed.' : 'পরিকল্পনা মুছে ফেলা হয়েছে।');
  };

  // Add/Delete Custom Org/Personal Holiday
  const handleAddCustomHoliday = async (hol) => {
    const id = `custom-${Date.now()}`;
    const record = { ...hol, id, year: Number(hol.date.slice(0, 4)) };
    setCustomHolidays((prev) => [...prev, record]);
    if (db && user) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'custom_holidays', id), record);
      } catch (err) {
        console.warn('Custom holiday save error:', err);
      }
    }
    showToast(lang === 'en' ? 'Custom holiday added!' : 'কাস্টম ছুটি যুক্ত হয়েছে!');
  };

  const handleDeleteCustomHoliday = async (id) => {
    setCustomHolidays((prev) => prev.filter((h) => h.id !== id));
    if (db && user) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'custom_holidays', id));
      } catch (err) {
        console.warn('Custom holiday delete error:', err);
      }
    }
  };

  // Admin CRUD for Official Holidays + Audit Log
  const logAdminAction = (action, details) => {
    const entry = {
      id: `log-${Date.now()}`,
      action,
      details,
      actor: profile.displayName || 'Admin',
      timestamp: new Date().toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' }) + ' BST'
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const handleAdminSaveHoliday = (hol) => {
    const exists = officialHolidays.some((h) => h.id === hol.id);
    if (exists) {
      setOfficialHolidays((prev) => prev.map((h) => (h.id === hol.id ? hol : h)));
      logAdminAction('UPDATE_HOLIDAY', `Updated ${hol.nameEn} (${hol.date})`);
    } else {
      const newHol = { ...hol, id: `admin-${Date.now()}`, year: Number(hol.date.slice(0, 4)) };
      setOfficialHolidays((prev) => [...prev, newHol].sort((a, b) => a.date.localeCompare(b.date)));
      logAdminAction('CREATE_HOLIDAY', `Added ${newHol.nameEn} (${newHol.date})`);
    }
    showToast(lang === 'en' ? 'Holiday record saved.' : 'ছুটির তথ্য সংরক্ষিত হয়েছে।');
  };

  const handleAdminDeleteHoliday = (hol) => {
    setOfficialHolidays((prev) => prev.filter((h) => h.id !== hol.id));
    logAdminAction('DELETE_HOLIDAY', `Deleted ${hol.nameEn} (${hol.date})`);
    showToast(lang === 'en' ? 'Holiday deleted.' : 'ছুটি মুছে ফেলা হয়েছে।');
  };

  // Navigation items
  const navItems = [
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'calendar', label: t.nav.calendar, icon: CalendarIcon },
    { id: 'directory', label: t.nav.directory, icon: ListFilter },
    { id: 'planner', label: t.nav.planner, icon: Sparkles },
    { id: 'plans', label: t.nav.plans, icon: Briefcase },
    { id: 'upcoming', label: t.nav.upcoming, icon: Clock },
    { id: 'settings', label: t.nav.settings, icon: SettingsIcon },
    { id: 'admin', label: t.nav.admin, icon: ShieldCheck }
  ];

  return (
    <div
      className={resolvedDark ? 'dark' : ''}
      style={{
        fontFamily:
          lang === 'bn'
            ? "'Hind Siliguri', 'Inter', sans-serif"
            : "'Inter', 'Hind Siliguri', sans-serif"
      }}
    >
      <div className="min-h-screen flex bg-[#FAFAFA] dark:bg-[#0B0D10] text-zinc-900 dark:text-zinc-100 transition-colors duration-200 selection:bg-emerald-500/20 selection:text-emerald-700 dark:selection:text-emerald-300">
        {/* ================================================================
            PERSISTENT DESKTOP SIDEBAR
        ================================================================ */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#101216] z-30">
          {/* Logo */}
          <div className="h-16 flex items-center gap-3 px-5 border-b border-zinc-200/80 dark:border-zinc-800/80">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 dark:bg-emerald-500 flex items-center justify-center text-white font-bold text-sm shadow-sm">
              C365
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-sm tracking-tight text-zinc-900 dark:text-white truncate">
                {t.appName}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                2027–2030 • BD
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-emerald-600 dark:text-emerald-400' : ''}`} />
                  <span className="truncate">{item.label}</span>
                  {item.id === 'plans' && vacationPlans.length > 0 && (
                    <span className="ml-auto text-[11px] px-1.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                      {formatNum(vacationPlans.length, useBnDigits)}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom Schedule Summary Card */}
          <div className="p-3 border-t border-zinc-200/80 dark:border-zinc-800/80">
            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-[#161920] border border-zinc-200/70 dark:border-zinc-800">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-700 dark:text-zinc-300">
                <span className="truncate">
                  {lang === 'en'
                    ? EMPLOYMENT_PRESETS[profile.employmentType]?.labelEn
                    : EMPLOYMENT_PRESETS[profile.employmentType]?.labelBn}
                </span>
                <button
                  onClick={() => setActivePage('settings')}
                  className="text-emerald-600 dark:text-emerald-400 hover:underline text-[11px]"
                >
                  {t.common.edit}
                </button>
              </div>
              <div className="mt-1.5 flex items-center gap-1 flex-wrap">
                {t.daysShort.map((d, idx) => {
                  const isOff = profile.weeklyOffDays.includes(idx);
                  return (
                    <span
                      key={idx}
                      className={`text-[10px] px-1.5 py-0.5 rounded ${
                        isOff
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-medium'
                          : 'bg-zinc-200/60 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-500'
                      }`}
                    >
                      {d}
                    </span>
                  );
                })}
              </div>
              <div className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center justify-between">
                <span>{t.common.dhakaTime}</span>
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {user ? t.common.cloudSynced : t.common.guestMode}
                </span>
              </div>
            </div>
          </div>
        </aside>

        {/* ================================================================
            MOBILE DRAWER SIDEBAR
        ================================================================ */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] bg-white dark:bg-[#101216] h-full flex flex-col shadow-2xl border-r border-zinc-200 dark:border-zinc-800">
              <div className="h-16 flex items-center justify-between px-5 border-b border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-sm">
                    C365
                  </div>
                  <span className="font-semibold text-sm">{t.appName}</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActivePage(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                        active
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                          : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* ================================================================
            MAIN CONTENT SHELL
        ================================================================ */}
        <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
          {/* TOP NAVIGATION BAR */}
          <header className="sticky top-0 z-20 h-16 bg-white/85 dark:bg-[#101216]/85 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80 px-4 lg:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 -ml-2 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Breadcrumbs */}
              <div className="hidden sm:flex items-center gap-2 text-sm min-w-0">
                <span className="text-zinc-400 dark:text-zinc-500 font-medium">{t.appName}</span>
                <span className="text-zinc-300 dark:text-zinc-700">/</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100 truncate">
                  {navItems.find((n) => n.id === activePage)?.label}
                </span>
              </div>
            </div>

            {/* Global Search */}
            <div className="flex-1 max-w-md hidden md:block">
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => {
                    setGlobalSearch(e.target.value);
                    if (activePage !== 'directory' && e.target.value.trim().length > 1) {
                      setActivePage('directory');
                    }
                  }}
                  placeholder={t.common.searchPlaceholder}
                  className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg bg-zinc-100/80 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            {/* Right Controls: Year, Language, Numerals, Theme, Notifications, Profile */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Year Selector */}
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="h-8 px-2.5 text-xs font-semibold rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 cursor-pointer"
                aria-label="Select Year"
              >
                {[2027, 2028, 2029, 2030].map((y) => (
                  <option key={y} value={y}>
                    {formatNum(y, useBnDigits)}
                  </option>
                ))}
              </select>

              {/* Language Switcher */}
              <button
                onClick={() => {
                  const next = lang === 'en' ? 'bn' : 'en';
                  setLang(next);
                  setUseBnDigits(next === 'bn');
                  persistPreferences(profile, next, next === 'bn', theme);
                }}
                className="h-8 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-medium flex items-center gap-1.5 transition-colors"
                title="Switch Language"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{lang === 'en' ? 'বাংলা' : 'EN'}</span>
              </button>

              {/* Theme Switcher */}
              <button
                onClick={() => {
                  const order = ['light', 'dark', 'system'];
                  const next = order[(order.indexOf(theme) + 1) % order.length];
                  setTheme(next);
                  persistPreferences(profile, lang, useBnDigits, next);
                }}
                className="h-8 w-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300 transition-colors"
                title={`Theme: ${theme}`}
              >
                {theme === 'light' && <Sun className="w-4 h-4" />}
                {theme === 'dark' && <Moon className="w-4 h-4" />}
                {theme === 'system' && <Monitor className="w-4 h-4" />}
              </button>

              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setNotificationsOpen((o) => !o)}
                  className="h-8 w-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300 relative"
                >
                  <Bell className="w-4 h-4" />
                  <span className="w-2 h-2 rounded-full bg-emerald-500 absolute top-1.5 right-1.5" />
                </button>
                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white dark:bg-[#15181E] border border-zinc-200 dark:border-zinc-800 shadow-xl p-3 z-40">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-200 dark:border-zinc-800">
                      <span className="text-xs font-semibold">
                        {lang === 'en' ? 'Notifications' : 'নোটিফিকেশন'}
                      </span>
                      <button
                        onClick={() => setNotificationsOpen(false)}
                        className="text-zinc-400 hover:text-zinc-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/50 dark:border-emerald-900/50">
                        <div className="font-medium text-emerald-800 dark:text-emerald-300">
                          {lang === 'en'
                            ? `${formatNum(recommendations.length, useBnDigits)} Smart Vacation Opportunities Found`
                            : `${formatNum(recommendations.length, useBnDigits)}টি স্মার্ট ছুটির সুযোগ পাওয়া গেছে`}
                        </div>
                        <p className="text-zinc-600 dark:text-zinc-400 mt-0.5">
                          {lang === 'en'
                            ? `Tailored to your ${profile.employmentType} schedule for ${selectedYear}.`
                            : `${formatNum(selectedYear, useBnDigits)} সালের আপনার সময়সূচী অনুযায়ী হিসাব করা হয়েছে।`}
                        </p>
                      </div>
                      <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800">
                        <div className="font-medium">
                          {lang === 'en' ? 'Moon Sighting Advisory' : 'চাঁদ দেখার নির্দেশিকা'}
                        </div>
                        <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {lang === 'en'
                            ? 'Islamic holidays for 2027–2030 are marked tentative pending National Moon Sighting Committee confirmation.'
                            : '২০২৭–২০৩০ সালের ইসলামিক ছুটিসমূহ চাঁদ দেখার ওপর নির্ভরশীল হিসেবে চিহ্নিত।'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Button */}
              <button
                onClick={() => setAuthModalOpen(true)}
                className="h-8 pl-1.5 pr-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center gap-2 text-xs font-medium"
              >
                <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold">
                  {(profile.displayName || 'U')[0]}
                </div>
                <span className="hidden sm:inline max-w-[90px] truncate">{profile.displayName}</span>
              </button>
            </div>
          </header>

          {/* PAGE CONTENT */}
          <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
            {activePage === 'dashboard' && (
              <DashboardPage
                t={t}
                lang={lang}
                useBnDigits={useBnDigits}
                selectedYear={selectedYear}
                kpis={kpis}
                allHolidays={allHolidays}
                applicableYearHolidays={applicableYearHolidays}
                recommendations={recommendations}
                vacationPlans={vacationPlans}
                profile={profile}
                todayStr={todayStr}
                onNavigate={setActivePage}
                onSelectDate={setSelectedDateDrawer}
                onSavePlan={handleSavePlan}
              />
            )}

            {activePage === 'calendar' && (
              <CalendarPage
                t={t}
                lang={lang}
                useBnDigits={useBnDigits}
                selectedYear={selectedYear}
                setSelectedYear={setSelectedYear}
                allHolidays={allHolidays}
                profile={profile}
                todayStr={todayStr}
                onSelectDate={setSelectedDateDrawer}
              />
            )}

            {activePage === 'directory' && (
              <DirectoryPage
                t={t}
                lang={lang}
                useBnDigits={useBnDigits}
                allHolidays={allHolidays}
                selectedYear={selectedYear}
                globalSearch={globalSearch}
                setGlobalSearch={setGlobalSearch}
                onSelectDate={setSelectedDateDrawer}
              />
            )}

            {activePage === 'planner' && (
              <SmartPlannerPage
                t={t}
                lang={lang}
                useBnDigits={useBnDigits}
                selectedYear={selectedYear}
                setSelectedYear={setSelectedYear}
                allHolidays={allHolidays}
                profile={profile}
                vacationPlans={vacationPlans}
                onSavePlan={handleSavePlan}
              />
            )}

            {activePage === 'plans' && (
              <MyPlansPage
                t={t}
                lang={lang}
                useBnDigits={useBnDigits}
                vacationPlans={vacationPlans}
                allHolidays={allHolidays}
                profile={profile}
                onSavePlan={handleSavePlan}
                onDeletePlan={handleDeletePlan}
              />
            )}

            {activePage === 'upcoming' && (
              <UpcomingPage
                t={t}
                lang={lang}
                useBnDigits={useBnDigits}
                allHolidays={allHolidays}
                profile={profile}
                todayStr={todayStr}
                nextLongWeekend={kpis.nextLongWeekend}
                onSelectDate={setSelectedDateDrawer}
              />
            )}

            {activePage === 'settings' && (
              <SettingsPage
                t={t}
                lang={lang}
                setLang={setLang}
                useBnDigits={useBnDigits}
                setUseBnDigits={setUseBnDigits}
                theme={theme}
                setTheme={setTheme}
                profile={profile}
                setProfile={setProfile}
                customHolidays={customHolidays}
                onAddCustomHoliday={handleAddCustomHoliday}
                onDeleteCustomHoliday={handleDeleteCustomHoliday}
                onPersist={persistPreferences}
                showToast={showToast}
              />
            )}

            {activePage === 'admin' && (
              <AdminPage
                t={t}
                lang={lang}
                useBnDigits={useBnDigits}
                isAdmin={isAdmin}
                setIsAdmin={setIsAdmin}
                officialHolidays={officialHolidays}
                auditLogs={auditLogs}
                onSaveHoliday={handleAdminSaveHoliday}
                onDeleteHoliday={handleAdminDeleteHoliday}
              />
            )}
          </main>
        </div>

        {/* ================================================================
            DATE DETAIL SLIDE-OVER DRAWER
        ================================================================ */}
        {selectedDateDrawer && (
          <DateDetailDrawer
            dateStr={selectedDateDrawer}
            onClose={() => setSelectedDateDrawer(null)}
            allHolidays={allHolidays}
            profile={profile}
            t={t}
            lang={lang}
            useBnDigits={useBnDigits}
            onQuickPlan={(dateStr, title) => {
              handleSavePlan({
                title: title || `Vacation on ${dateStr}`,
                startDate: dateStr,
                endDate: addDays(dateStr, 2),
                notes: 'Created from Calendar detail drawer'
              });
              setSelectedDateDrawer(null);
            }}
          />
        )}

        {/* ================================================================
            ACCOUNT / AUTH MODAL
        ================================================================ */}
        {authModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-xl bg-white dark:bg-[#15181E] border border-zinc-200 dark:border-zinc-800 shadow-2xl p-5">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-emerald-600" />
                  {lang === 'en' ? 'Account & Cloud Sync' : 'অ্যাকাউন্ট ও ক্লাউড সিঙ্ক'}
                </h3>
                <button
                  onClick={() => setAuthModalOpen(false)}
                  className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="py-4 space-y-3 text-sm">
                <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
                  <div className="font-medium">{profile.displayName}</div>
                  <div className="text-xs text-zinc-500">{profile.email}</div>
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-medium">
                      {user ? t.common.cloudSynced : t.common.guestMode}
                    </span>
                    {user && (
                      <span className="text-zinc-400 font-mono text-[11px] truncate">
                        UID: {user.uid}
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  {lang === 'en'
                    ? 'Your working schedule, annual leave balance, custom holidays, and vacation plans are securely isolated and synced to your account.'
                    : 'আপনার কর্মদিবসের সময়সূচী, বার্ষিক ছুটির ব্যালেন্স এবং ভ্রমণ পরিকল্পনা নিরাপদে আপনার অ্যাকাউন্টে সংরক্ষিত থাকে।'}
                </p>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  onClick={() => {
                    setActivePage('settings');
                    setAuthModalOpen(false);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  {lang === 'en' ? 'Manage Profile & Schedule' : 'প্রোফাইল ও সময়সূচী'}
                </button>
                <button
                  onClick={() => setAuthModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                >
                  {t.common.close}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            TOAST NOTIFICATION
        ================================================================ */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium shadow-xl border border-zinc-700 dark:border-zinc-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 1: DASHBOARD
// ============================================================================
function DashboardPage({
  t,
  lang,
  useBnDigits,
  selectedYear,
  kpis,
  allHolidays,
  applicableYearHolidays,
  recommendations,
  vacationPlans,
  profile,
  todayStr,
  onNavigate,
  onSelectDate,
  onSavePlan
}) {
  // Monthly holiday distribution data for Recharts
  const monthlyData = useMemo(() => {
    return t.monthsShort.map((m, idx) => {
      const count = applicableYearHolidays.filter(
        (h) => parseDate(h.date).getMonth() === idx
      ).length;
      return { name: m, holidays: count };
    });
  }, [applicableYearHolidays, t.monthsShort]);

  const upcomingFive = useMemo(() => {
    return allHolidays
      .filter((h) => h.date >= todayStr && isHolidayApplicable(h, profile))
      .slice(0, 5);
  }, [allHolidays, todayStr, profile]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white">
            {t.dashboardTitle}
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{t.dashboardSubtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('planner')}
            className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center gap-2 shadow-xs transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.nav.planner}</span>
          </button>
          <button
            onClick={() => onNavigate('calendar')}
            className="px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#15181E] hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-medium flex items-center gap-2 transition-colors"
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>{t.nav.calendar}</span>
          </button>
        </div>
      </div>

      {/* KPI Grid (6 dynamically computed cards) */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <KpiCard
          label={t.kpi.publicHolidays}
          value={formatNum(kpis.publicCount, useBnDigits)}
          sub={formatNum(selectedYear, useBnDigits)}
          icon={CalendarDays}
        />
        <KpiCard
          label={t.kpi.weeklyHolidays}
          value={formatNum(kpis.weeklyCount, useBnDigits)}
          sub={lang === 'en' ? 'Based on schedule' : 'সময়সূচী অনুযায়ী'}
          icon={Clock}
        />
        <KpiCard
          label={t.kpi.upcomingHolidays}
          value={formatNum(kpis.upcomingCount, useBnDigits)}
          sub={formatNum(selectedYear, useBnDigits)}
          icon={TrendingUp}
        />
        <KpiCard
          label={t.kpi.nextLongWeekend}
          value={
            kpis.nextLongWeekend
              ? `${formatNum(kpis.nextLongWeekend.totalDays, useBnDigits)} ${t.common.days}`
              : '—'
          }
          sub={
            kpis.nextLongWeekend
              ? formatDisplayDate(kpis.nextLongWeekend.startDate, lang, useBnDigits)
              : ''
          }
          icon={Award}
          accent
        />
        <KpiCard
          label={t.kpi.leaveBalance}
          value={`${formatNum(kpis.remainingLeave, useBnDigits)}/${formatNum(profile.annualLeaveBalance, useBnDigits)}`}
          sub={lang === 'en' ? 'Days remaining' : 'অবশিষ্ট দিন'}
          icon={Briefcase}
        />
        <KpiCard
          label={t.kpi.potentialDays}
          value={formatNum(kpis.potentialDays, useBnDigits)}
          sub={lang === 'en' ? 'Top 4 breaks' : 'সেরা ৪টি অবকাশ'}
          icon={Sparkles}
        />
      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Monthly Holiday Distribution Chart */}
        <div className="lg:col-span-2 rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold">
                {lang === 'en'
                  ? `Monthly Holiday Distribution (${selectedYear})`
                  : `মাসভিত্তিক ছুটির বণ্টন (${formatNum(selectedYear, useBnDigits)})`}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {lang === 'en'
                  ? 'Applicable public & organization holidays per month'
                  : 'প্রতি মাসে প্রযোজ্য সরকারি ও প্রাতিষ্ঠানিক ছুটি'}
              </p>
            </div>
            <button
              onClick={() => onNavigate('directory')}
              className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              {lang === 'en' ? 'View Directory →' : 'সকল ছুটি দেখুন →'}
            </button>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#71717a25" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#71717a' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#71717a' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: '#10b98115' }}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #27272a',
                    backgroundColor: '#18181b',
                    color: '#f4f4f5',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="holidays" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Holidays List */}
        <div className="rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">{t.nav.upcoming}</h2>
            <button
              onClick={() => onNavigate('upcoming')}
              className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              {lang === 'en' ? 'All →' : 'সবগুলো →'}
            </button>
          </div>
          <div className="space-y-2.5 flex-1">
            {upcomingFive.map((h) => {
              const daysAway = diffDays(todayStr, h.date);
              return (
                <button
                  key={h.id}
                  onClick={() => onSelectDate(h.date)}
                  className="w-full text-left p-2.5 rounded-lg border border-zinc-200/60 dark:border-zinc-800/80 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium truncate">
                      {lang === 'en' ? h.nameEn : h.nameBn}
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {formatDisplayDate(h.date, lang, useBnDigits)} •{' '}
                      {t.daysShort[parseDate(h.date).getDay()]}
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {formatNum(daysAway, useBnDigits)}d
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom 2-Column: Top Smart Recommendations + Recent Vacation Plans */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                {lang === 'en'
                  ? `Top Smart Vacation Opportunities (${selectedYear})`
                  : `সেরা স্মার্ট ছুটির সুযোগসমূহ (${formatNum(selectedYear, useBnDigits)})`}
              </h2>
            </div>
            <button
              onClick={() => onNavigate('planner')}
              className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              {lang === 'en' ? 'Explore All →' : 'সব দেখুন →'}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recommendations.slice(0, 4).map((rec) => (
              <div
                key={rec.id}
                className="p-3.5 rounded-lg border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-[#171B22] flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100/80 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {t.recCategories[rec.category] || rec.category}
                    </span>
                    <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                      {formatNum(rec.totalDays, useBnDigits)} {t.common.days}
                    </span>
                  </div>
                  <div className="mt-2 text-xs font-medium text-zinc-800 dark:text-zinc-200">
                    {formatDisplayDate(rec.startDate, lang, useBnDigits)} –{' '}
                    {formatDisplayDate(rec.endDate, lang, useBnDigits)}
                  </div>
                  <div className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                    {rec.holidayNames.join(', ') || t.common.weeklyOff}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-zinc-200/70 dark:border-zinc-800">
                  <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    {rec.leaveRequired === 0
                      ? t.common.zeroLeave
                      : `${formatNum(rec.leaveRequired, useBnDigits)} ${t.common.leave}`}
                  </span>
                  <button
                    onClick={() =>
                      onSavePlan({
                        title: rec.holidayNames[0]
                          ? `${rec.holidayNames[0]} Break`
                          : rec.category,
                        startDate: rec.startDate,
                        endDate: rec.endDate,
                        notes: `${rec.totalDays} consecutive days (${rec.leaveRequired} annual leave)`
                      })
                    }
                    className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    {t.common.savePlan}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Vacation Plans */}
        <div className="rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">{t.nav.plans}</h2>
            <button
              onClick={() => onNavigate('plans')}
              className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              {lang === 'en' ? 'Manage →' : 'পরিচালনা →'}
            </button>
          </div>
          {vacationPlans.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 text-xs text-zinc-500">
              <Briefcase className="w-6 h-6 mb-2 text-zinc-400" />
              {t.common.noResults}
            </div>
          ) : (
            <div className="space-y-2.5">
              {vacationPlans.slice(0, 4).map((p) => {
                const dur = diffDays(p.startDate, p.endDate) + 1;
                return (
                  <div
                    key={p.id}
                    className="p-3 rounded-lg border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/50 dark:bg-[#171B22]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-semibold truncate">{p.title}</div>
                      <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
                        {formatNum(dur, useBnDigits)} {t.common.days}
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                      {formatDisplayDate(p.startDate, lang, useBnDigits)} →{' '}
                      {formatDisplayDate(p.endDate, lang, useBnDigits)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, sub, icon: Icon, accent }) {
  return (
    <div
      className={`rounded-xl p-4 border transition-colors ${
        accent
          ? 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-800/60'
          : 'bg-white dark:bg-[#13161B] border-zinc-200/80 dark:border-zinc-800/80'
      }`}
    >
      <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
        <span className="text-[11px] font-medium truncate">{label}</span>
        <Icon
          className={`w-3.5 h-3.5 shrink-0 ${
            accent ? 'text-emerald-600 dark:text-emerald-400' : ''
          }`}
        />
      </div>
      <div className="mt-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-white">
        {value}
      </div>
      {sub && <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 truncate">{sub}</div>}
    </div>
  );
}

// ============================================================================
// PAGE 2: INTERACTIVE 4-YEAR CALENDAR (2027–2030)
// ============================================================================
function CalendarPage({
  t,
  lang,
  useBnDigits,
  selectedYear,
  setSelectedYear,
  allHolidays,
  profile,
  todayStr,
  onSelectDate
}) {
  const [viewMode, setViewMode] = useState('month'); // 'month' | 'week' | 'year' | 'list'
  const [currentMonth, setCurrentMonth] = useState(2); // March (0-indexed)
  const [categoryFilter, setCategoryFilter] = useState('All');

  const filteredHolidays = useMemo(() => {
    return allHolidays.filter((h) => {
      if (categoryFilter !== 'All' && h.category !== categoryFilter) return false;
      return true;
    });
  }, [allHolidays, categoryFilter]);

  const holidayMap = useMemo(() => {
    const map = {};
    filteredHolidays.forEach((h) => {
      if (!map[h.date]) map[h.date] = [];
      map[h.date].push(h);
    });
    return map;
  }, [filteredHolidays]);

  // Month grid cells
  const monthCells = useMemo(() => {
    const first = new Date(selectedYear, currentMonth, 1);
    const startDow = first.getDay();
    const daysInMonth = new Date(selectedYear, currentMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startDow; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(toDateStr(new Date(selectedYear, currentMonth, d)));
    }
    return cells;
  }, [selectedYear, currentMonth]);

  const handlePrev = () => {
    if (viewMode === 'year') {
      setSelectedYear((y) => Math.max(2027, y - 1));
    } else {
      if (currentMonth === 0) {
        if (selectedYear > 2027) {
          setSelectedYear((y) => y - 1);
          setCurrentMonth(11);
        }
      } else {
        setCurrentMonth((m) => m - 1);
      }
    }
  };

  const handleNext = () => {
    if (viewMode === 'year') {
      setSelectedYear((y) => Math.min(2030, y + 1));
    } else {
      if (currentMonth === 11) {
        if (selectedYear < 2030) {
          setSelectedYear((y) => y + 1);
          setCurrentMonth(0);
        }
      } else {
        setCurrentMonth((m) => m + 1);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Calendar Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-[#13161B] p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800/80">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNext}
            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <h2 className="text-base font-semibold ml-1">
            {viewMode === 'year'
              ? formatNum(selectedYear, useBnDigits)
              : `${t.months[currentMonth]} ${formatNum(selectedYear, useBnDigits)}`}
          </h2>
          <button
            onClick={() => {
              const dt = parseDate(todayStr);
              const yr = Math.min(2030, Math.max(2027, dt.getFullYear()));
              setSelectedYear(yr);
              setCurrentMonth(dt.getMonth());
            }}
            className="ml-2 px-2.5 py-1 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800"
          >
            {t.common.today}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-8 px-2.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
          >
            {Object.keys(t.categories).map((cat) => (
              <option key={cat} value={cat}>
                {t.categories[cat]}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-lg border border-zinc-200 dark:border-zinc-800 p-0.5 bg-zinc-100/70 dark:bg-zinc-900">
            {['month', 'year', 'list'].map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors ${
                  viewMode === mode
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* MONTH VIEW */}
      {viewMode === 'month' && (
        <div className="rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 overflow-hidden">
          <div className="grid grid-cols-7 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/80 dark:bg-[#161920]">
            {t.daysShort.map((d, idx) => (
              <div
                key={idx}
                className={`py-2.5 text-center text-xs font-semibold ${
                  profile.weeklyOffDays.includes(idx)
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {monthCells.map((dateStr, idx) => {
              if (!dateStr) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-[96px] sm:min-h-[112px] border-b border-r border-zinc-200/60 dark:border-zinc-800/60 bg-zinc-50/30 dark:bg-[#0F1115]"
                  />
                );
              }
              const dt = parseDate(dateStr);
              const weekly = isWeeklyOff(dateStr, profile);
              const hols = holidayMap[dateStr] || [];
              const isToday = dateStr === todayStr;

              return (
                <button
                  key={dateStr}
                  onClick={() => onSelectDate(dateStr)}
                  className={`min-h-[96px] sm:min-h-[112px] p-2 text-left border-b border-r border-zinc-200/60 dark:border-zinc-800/60 flex flex-col gap-1 transition-colors hover:bg-emerald-50/30 dark:hover:bg-emerald-950/20 ${
                    weekly ? 'bg-zinc-50/80 dark:bg-[#161920]/70' : 'bg-white dark:bg-[#13161B]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs font-medium w-6 h-6 rounded-full flex items-center justify-center ${
                        isToday
                          ? 'bg-emerald-600 text-white'
                          : weekly
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      {formatNum(dt.getDate(), useBnDigits)}
                    </span>
                    {weekly && (
                      <span className="text-[9px] uppercase tracking-wider text-zinc-400 hidden sm:inline">
                        Off
                      </span>
                    )}
                  </div>
                  <div className="space-y-1 w-full overflow-hidden">
                    {hols.slice(0, 2).map((h) => (
                      <div
                        key={h.id}
                        className={`text-[10px] px-1.5 py-0.5 rounded border truncate font-medium ${getCategoryBadgeClasses(
                          h.category
                        )}`}
                      >
                        {lang === 'en' ? h.nameEn : h.nameBn}
                      </div>
                    ))}
                    {hols.length > 2 && (
                      <div className="text-[10px] text-zinc-400 pl-1">
                        +{formatNum(hols.length - 2, useBnDigits)} more
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* YEAR VIEW */}
      {viewMode === 'year' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {t.months.map((mName, mIdx) => {
            const firstDow = new Date(selectedYear, mIdx, 1).getDay();
            const daysInM = new Date(selectedYear, mIdx + 1, 0).getDate();
            const cells = [];
            for (let i = 0; i < firstDow; i++) cells.push(null);
            for (let d = 1; d <= daysInM; d++) {
              cells.push(toDateStr(new Date(selectedYear, mIdx, d)));
            }
            return (
              <div
                key={mIdx}
                className="rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 p-3.5"
              >
                <div className="flex items-center justify-between mb-2">
                  <button
                    onClick={() => {
                      setCurrentMonth(mIdx);
                      setViewMode('month');
                    }}
                    className="text-xs font-semibold hover:text-emerald-600 dark:hover:text-emerald-400"
                  >
                    {mName}
                  </button>
                </div>
                <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] text-zinc-400 mb-1">
                  {t.daysShort.map((d, i) => (
                    <div key={i}>{d.slice(0, 2)}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-0.5 text-center">
                  {cells.map((ds, i) => {
                    if (!ds) return <div key={i} className="h-6" />;
                    const hasH = (holidayMap[ds] || []).length > 0;
                    const weekly = isWeeklyOff(ds, profile);
                    return (
                      <button
                        key={ds}
                        onClick={() => onSelectDate(ds)}
                        className={`h-6 w-6 mx-auto rounded-full text-[10px] flex items-center justify-center transition-colors ${
                          hasH
                            ? 'bg-emerald-600 text-white font-semibold'
                            : weekly
                            ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                            : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {formatNum(parseDate(ds).getDate(), useBnDigits)}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* LIST VIEW */}
      {viewMode === 'list' && (
        <div className="rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
          {filteredHolidays
            .filter((h) => h.year === selectedYear)
            .map((h) => (
              <button
                key={h.id}
                onClick={() => onSelectDate(h.date)}
                className="w-full text-left p-4 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex items-center gap-4">
                  <div className="w-24 shrink-0 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {formatDisplayDate(h.date, lang, useBnDigits)}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{lang === 'en' ? h.nameEn : h.nameBn}</div>
                    <div className="text-xs text-zinc-500">
                      {t.daysFull[parseDate(h.date).getDay()]}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] px-2 py-0.5 rounded-full border ${getCategoryBadgeClasses(h.category)}`}>
                    {t.categories[h.category] || h.category}
                  </span>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full border ${getStatusBadgeClasses(h.confirmationStatus)}`}>
                    {t.statuses[h.confirmationStatus] || h.confirmationStatus}
                  </span>
                </div>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// PAGE 3: XL HOLIDAY DIRECTORY (2027–2030)
// ============================================================================
function DirectoryPage({
  t,
  lang,
  useBnDigits,
  allHolidays,
  globalSearch,
  setGlobalSearch,
  onSelectDate
}) {
  const [yearFilter, setYearFilter] = useState('All');
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [density, setDensity] = useState('xl'); // 'xl' | 'comfortable' | 'compact' | 'table'
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return allHolidays
      .filter((h) => {
        if (yearFilter !== 'All' && h.year !== Number(yearFilter)) return false;
        if (catFilter !== 'All' && h.category !== catFilter) return false;
        if (statusFilter !== 'All' && h.confirmationStatus !== statusFilter) return false;
        if (q) {
          const match =
            h.nameEn.toLowerCase().includes(q) ||
            h.nameBn.toLowerCase().includes(q) ||
            h.date.includes(q) ||
            h.category.toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => (sortAsc ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));
  }, [allHolidays, yearFilter, catFilter, statusFilter, globalSearch, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-4">
      {/* Header & Exports */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">
            {lang === 'en' ? 'Bangladesh Holiday Directory (2027–2030)' : 'বাংলাদেশ ছুটির ডিরেক্টরি (২০২৭–২০৩০)'}
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            {formatNum(filtered.length, useBnDigits)}{' '}
            {lang === 'en' ? 'official & custom holiday records' : 'টি সরকারি ও কাস্টম ছুটির রেকর্ড'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => exportHolidaysCSV(filtered, lang)}
            className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#15181E] hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-medium flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            {t.common.exportCsv}
          </button>
          <button
            onClick={() => exportHolidaysExcel(filtered)}
            className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#15181E] hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-medium flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            {t.common.exportExcel}
          </button>
          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#15181E] hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-medium flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            {t.common.exportPdf}
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-3.5 rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => {
              setGlobalSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t.common.searchPlaceholder}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>

        <select
          value={yearFilter}
          onChange={(e) => {
            setYearFilter(e.target.value);
            setPage(1);
          }}
          className="h-8 px-2.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
        >
          <option value="All">{lang === 'en' ? 'All Years (2027–2030)' : 'সকল বছর (২০২৭–২০৩০)'}</option>
          {[2027, 2028, 2029, 2030].map((y) => (
            <option key={y} value={y}>
              {formatNum(y, useBnDigits)}
            </option>
          ))}
        </select>

        <select
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value);
            setPage(1);
          }}
          className="h-8 px-2.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
        >
          {Object.keys(t.categories).map((c) => (
            <option key={c} value={c}>
              {t.categories[c]}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="h-8 px-2.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
        >
          {Object.keys(t.statuses).map((s) => (
            <option key={s} value={s}>
              {t.statuses[s]}
            </option>
          ))}
        </select>

        <div className="inline-flex rounded-lg border border-zinc-200 dark:border-zinc-800 p-0.5 bg-zinc-100/70 dark:bg-zinc-900 ml-auto">
          {[
            { id: 'xl', label: 'XL' },
            { id: 'comfortable', label: 'Comfort' },
            { id: 'compact', label: 'Compact' },
            { id: 'table', label: 'Table' }
          ].map((v) => (
            <button
              key={v.id}
              onClick={() => setDensity(v.id)}
              className={`px-2 py-1 text-[11px] font-medium rounded-md ${
                density === v.id
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                  : 'text-zinc-500'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {/* Data Table / XL List */}
      <div className="rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-zinc-50 dark:bg-[#171B22] border-b border-zinc-200 dark:border-zinc-800 text-[11px] uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="py-3 px-4 font-semibold">
                <button
                  onClick={() => setSortAsc((s) => !s)}
                  className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-white"
                >
                  {lang === 'en' ? 'Date' : 'তারিখ'}
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-3 px-4 font-semibold">{lang === 'en' ? 'Day' : 'বার'}</th>
              <th className="py-3 px-4 font-semibold">{lang === 'en' ? 'Holiday Name' : 'ছুটির নাম'}</th>
              <th className="py-3 px-4 font-semibold">{lang === 'en' ? 'Category' : 'বিভাগ'}</th>
              <th className="py-3 px-4 font-semibold">{lang === 'en' ? 'Status' : 'অবস্থা'}</th>
              <th className="py-3 px-4 font-semibold text-right">{t.common.year}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
            {paginated.map((h) => {
              const pad =
                density === 'xl'
                  ? 'py-4 px-4'
                  : density === 'comfortable'
                  ? 'py-3 px-4'
                  : 'py-2 px-4';
              return (
                <tr
                  key={h.id}
                  onClick={() => onSelectDate(h.date)}
                  className="hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 cursor-pointer transition-colors"
                >
                  <td className={`${pad} whitespace-nowrap font-medium ${density === 'xl' ? 'text-sm' : 'text-xs'}`}>
                    {formatDisplayDate(h.date, lang, useBnDigits)}
                  </td>
                  <td className={`${pad} whitespace-nowrap text-xs text-zinc-500 dark:text-zinc-400`}>
                    {t.daysFull[parseDate(h.date).getDay()]}
                  </td>
                  <td className={`${pad} min-w-[220px]`}>
                    <div className={`font-medium ${density === 'xl' ? 'text-base' : 'text-xs'}`}>
                      {lang === 'en' ? h.nameEn : h.nameBn}
                    </div>
                    {density === 'xl' && (
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {lang === 'en' ? h.nameBn : h.nameEn}
                      </div>
                    )}
                  </td>
                  <td className={`${pad} whitespace-nowrap`}>
                    <span className={`text-[11px] px-2 py-0.5 rounded-full border ${getCategoryBadgeClasses(h.category)}`}>
                      {t.categories[h.category] || h.category}
                    </span>
                  </td>
                  <td className={`${pad} whitespace-nowrap`}>
                    <span className={`text-[11px] px-2 py-0.5 rounded-full border ${getStatusBadgeClasses(h.confirmationStatus)}`}>
                      {t.statuses[h.confirmationStatus] || h.confirmationStatus}
                    </span>
                  </td>
                  <td className={`${pad} whitespace-nowrap text-right text-xs font-mono text-zinc-500`}>
                    {formatNum(h.year, useBnDigits)}
                  </td>
                </tr>
              );
            })}
            {paginated.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-sm text-zinc-500">
                  {t.common.noResults}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-xs text-zinc-500">
        <span>
          {lang === 'en'
            ? `Page ${page} of ${totalPages}`
            : `পৃষ্ঠা ${formatNum(page, useBnDigits)} / ${formatNum(totalPages, useBnDigits)}`}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 disabled:opacity-40 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            {lang === 'en' ? 'Previous' : 'পূর্ববর্তী'}
          </button>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 disabled:opacity-40 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            {lang === 'en' ? 'Next' : 'পরবর্তী'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 4: SMART VACATION PLANNER
// ============================================================================
function SmartPlannerPage({
  t,
  lang,
  useBnDigits,
  selectedYear,
  setSelectedYear,
  allHolidays,
  profile,
  vacationPlans,
  onSavePlan
}) {
  const [leaveBudget, setLeaveBudget] = useState(profile.annualLeaveBalance || 10);
  const [catFilter, setCatFilter] = useState('All');

  const recs = useMemo(() => {
    const all = generateSmartRecommendations(selectedYear, allHolidays, profile, leaveBudget);
    if (catFilter === 'All') return all;
    return all.filter((r) => r.category === catFilter);
  }, [selectedYear, allHolidays, profile, leaveBudget, catFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            {t.nav.planner}
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            {lang === 'en'
              ? 'Algorithmic leave optimization calculated from your exact weekly off-days and applicable holidays.'
              : 'আপনার সাপ্তাহিক ছুটি ও প্রযোজ্য সরকারি ছুটির ভিত্তিতে অ্যালগরিদমিক ভ্রমণ সুপারিশ।'}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 flex flex-wrap items-center gap-4">
        <div>
          <label className="block text-[11px] font-medium text-zinc-500 mb-1">
            {lang === 'en' ? 'Annual Leave Budget' : 'বার্ষিক ছুটির বাজেট'}
          </label>
          <div className="flex items-center gap-1.5">
            {[5, 10, 15, 20].map((b) => (
              <button
                key={b}
                onClick={() => setLeaveBudget(b)}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors ${
                  leaveBudget === b
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                }`}
              >
                {formatNum(b, useBnDigits)}
              </button>
            ))}
            <input
              type="number"
              min={0}
              max={40}
              value={leaveBudget}
              onChange={(e) => setLeaveBudget(Math.max(0, Number(e.target.value)))}
              className="w-16 h-7 px-2 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-zinc-500 mb-1">
            {lang === 'en' ? 'Recommendation Category' : 'সুপারিশের বিভাগ'}
          </label>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="h-8 px-2.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
          >
            {Object.keys(t.recCategories).map((c) => (
              <option key={c} value={c}>
                {t.recCategories[c]}
              </option>
            ))}
          </select>
        </div>

        <div className="ml-auto text-right">
          <div className="text-[11px] text-zinc-500">{lang === 'en' ? 'Found' : 'পাওয়া গেছে'}</div>
          <div className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
            {formatNum(recs.length, useBnDigits)}
          </div>
        </div>
      </div>

      {/* Recommendation Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {recs.map((rec) => {
          const alreadySaved = vacationPlans.some(
            (p) => p.startDate === rec.startDate && p.endDate === rec.endDate
          );
          return (
            <div
              key={rec.id}
              className="rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {t.recCategories[rec.category] || rec.category}
                    </span>
                    <h3 className="text-base font-semibold mt-2">
                      {formatDisplayDate(rec.startDate, lang, useBnDigits)} –{' '}
                      {formatDisplayDate(rec.endDate, lang, useBnDigits)}
                    </h3>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                      {formatNum(rec.totalDays, useBnDigits)} {t.common.days}
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      {rec.leaveRequired === 0
                        ? t.common.zeroLeave
                        : `${formatNum(rec.leaveRequired, useBnDigits)} ${t.common.leave}`}
                    </div>
                  </div>
                </div>

                {/* Day-by-Day Breakdown Chips */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {rec.days.map((d) => {
                    const chipStyle =
                      d.status === 'public'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                        : d.status === 'weekly'
                        ? 'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
                        : d.status === 'org'
                        ? 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800'
                        : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
                    const statusLabel =
                      d.status === 'public'
                        ? t.common.publicHoliday
                        : d.status === 'weekly'
                        ? t.common.weeklyOff
                        : d.status === 'org'
                        ? t.common.orgHoliday
                        : t.common.annualLeave;
                    return (
                      <div
                        key={d.date}
                        className={`px-2 py-1 rounded-md border text-[11px] ${chipStyle}`}
                        title={d.holidayNameEn || statusLabel}
                      >
                        <span className="font-semibold">
                          {t.daysShort[d.dow]} {formatNum(parseDate(d.date).getDate(), useBnDigits)}
                        </span>
                        <span className="opacity-75 ml-1">• {statusLabel}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-zinc-200/70 dark:border-zinc-800 text-xs">
                <div className="text-zinc-500">
                  {t.common.efficiency}:{' '}
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                    {formatNum(rec.efficiency, useBnDigits)}x
                  </span>
                </div>
                <button
                  disabled={alreadySaved}
                  onClick={() =>
                    onSavePlan({
                      title: rec.holidayNames[0]
                        ? `${rec.holidayNames[0]} Vacation`
                        : rec.category,
                      startDate: rec.startDate,
                      endDate: rec.endDate,
                      notes: `${rec.totalDays} days total (${rec.leaveRequired} annual leave, ${rec.publicCount} public holidays, ${rec.weeklyCount} weekly off)`
                    })
                  }
                  className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors ${
                    alreadySaved
                      ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-default'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  {alreadySaved ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                  {alreadySaved ? t.common.saved : t.common.savePlan}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 5: MY VACATION PLANS (CRUD + .ICS Export + Print)
// ============================================================================
function MyPlansPage({ t, lang, useBnDigits, vacationPlans, allHolidays, profile, onSavePlan, onDeletePlan }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('2027-03-09');
  const [endDate, setEndDate] = useState('2027-03-13');
  const [notes, setNotes] = useState('');

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setStartDate('2027-03-09');
    setEndDate('2027-03-13');
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (plan) => {
    setEditing(plan);
    setTitle(plan.title);
    setStartDate(plan.startDate);
    setEndDate(plan.endDate);
    setNotes(plan.notes || '');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || endDate < startDate) return;
    onSavePlan({
      id: editing?.id,
      title: title.trim(),
      startDate,
      endDate,
      notes: notes.trim()
    });
    setModalOpen(false);
  };

  const analyzePlan = (plan) => {
    const start = parseDate(plan.startDate);
    const end = parseDate(plan.endDate);
    const breakdown = [];
    let leave = 0;
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const ds = toDateStr(d);
      const hol = allHolidays.find((h) => h.date === ds && isHolidayApplicable(h, profile));
      const weekly = isWeeklyOff(ds, profile);
      let type = 'annual_leave';
      if (hol) type = hol.category === 'Organization' ? 'org' : 'public';
      else if (weekly) type = 'weekly';
      else leave++;
      breakdown.push({ date: ds, dow: d.getDay(), type, hol });
    }
    return { total: breakdown.length, leave, breakdown };
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{t.nav.plans}</h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            {lang === 'en'
              ? 'Create, manage, print, and export your personal vacation itineraries.'
              : 'আপনার ব্যক্তিগত ভ্রমণ পরিকল্পনা তৈরি, সম্পাদনা এবং .ICS ফরম্যাটে এক্সপোর্ট করুন।'}
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          {t.common.createPlan}
        </button>
      </div>

      {vacationPlans.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 p-12 text-center">
          <Briefcase className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
          <p className="text-sm text-zinc-500">{t.common.noResults}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {vacationPlans.map((plan) => {
            const stats = analyzePlan(plan);
            return (
              <div
                key={plan.id}
                className="rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold">{plan.title}</h3>
                      <div className="text-xs text-zinc-500 mt-0.5">
                        {formatDisplayDate(plan.startDate, lang, useBnDigits)} –{' '}
                        {formatDisplayDate(plan.endDate, lang, useBnDigits)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        {formatNum(stats.total, useBnDigits)} {t.common.days}
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        {formatNum(stats.leave, useBnDigits)} {t.common.leave}
                      </div>
                    </div>
                  </div>
                  {plan.notes && (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2.5">{plan.notes}</p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {stats.breakdown.map((d) => (
                      <span
                        key={d.date}
                        className={`text-[10px] px-2 py-0.5 rounded border ${
                          d.type === 'public'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                            : d.type === 'weekly'
                            ? 'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700'
                            : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                        }`}
                      >
                        {t.daysShort[d.dow]} {formatNum(parseDate(d.date).getDate(), useBnDigits)}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-zinc-200/70 dark:border-zinc-800">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => exportPlanICS(plan)}
                      className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {t.common.exportIcs}
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs flex items-center gap-1"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEdit(plan)}
                      className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeletePlan(plan.id)}
                      className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-xl bg-white dark:bg-[#15181E] border border-zinc-200 dark:border-zinc-800 shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-sm font-semibold">
                {editing ? t.common.edit : t.common.createPlan}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">
                  {lang === 'en' ? 'Vacation Title' : 'পরিকল্পনার শিরোনাম'}
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Cox's Bazar Long Weekend"
                  className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">
                    {lang === 'en' ? 'Start Date' : 'শুরুর তারিখ'}
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">
                    {lang === 'en' ? 'End Date' : 'শেষের তারিখ'}
                  </label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">
                  {lang === 'en' ? 'Notes' : 'নোট'}
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
              >
                {t.common.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// PAGE 6: UPCOMING HOLIDAYS
// ============================================================================
function UpcomingPage({ t, lang, useBnDigits, allHolidays, profile, todayStr, nextLongWeekend, onSelectDate }) {
  const upcoming = useMemo(() => {
    return allHolidays.filter((h) => h.date >= todayStr && isHolidayApplicable(h, profile));
  }, [allHolidays, todayStr, profile]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold">{t.nav.upcoming}</h1>
        <p className="text-xs text-zinc-500 mt-0.5">
          {lang === 'en'
            ? `Live countdowns from ${formatDisplayDate(todayStr, 'en', false)} (Asia/Dhaka).`
            : `${formatDisplayDate(todayStr, 'bn', true)} (ঢাকা সময়) থেকে আসন্ন ছুটির কাউন্টডাউন।`}
        </p>
      </div>

      {/* Next Long Weekend Banner */}
      {nextLongWeekend && (
        <div className="rounded-xl p-5 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {t.kpi.nextLongWeekend}
            </div>
            <div className="text-lg font-semibold mt-1">
              {formatDisplayDate(nextLongWeekend.startDate, lang, useBnDigits)} –{' '}
              {formatDisplayDate(nextLongWeekend.endDate, lang, useBnDigits)}
            </div>
            <div className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
              {formatNum(nextLongWeekend.totalDays, useBnDigits)} {t.common.days} •{' '}
              {nextLongWeekend.leaveRequired === 0
                ? t.common.zeroLeave
                : `${formatNum(nextLongWeekend.leaveRequired, useBnDigits)} ${t.common.leave}`}
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            {formatNum(Math.max(0, diffDays(todayStr, nextLongWeekend.startDate)), useBnDigits)}{' '}
            <span className="text-xs font-normal">{lang === 'en' ? 'days away' : 'দিন বাকি'}</span>
          </div>
        </div>
      )}

      {/* Chronological List */}
      <div className="space-y-2.5">
        {upcoming.slice(0, 20).map((h) => {
          const daysLeft = diffDays(todayStr, h.date);
          return (
            <button
              key={h.id}
              onClick={() => onSelectDate(h.date)}
              className="w-full text-left p-4 rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 hover:border-emerald-500/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold">{lang === 'en' ? h.nameEn : h.nameBn}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getCategoryBadgeClasses(h.category)}`}>
                    {t.categories[h.category] || h.category}
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getStatusBadgeClasses(h.confirmationStatus)}`}>
                    {t.statuses[h.confirmationStatus] || h.confirmationStatus}
                  </span>
                </div>
                <div className="text-xs text-zinc-500">
                  {formatDisplayDate(h.date, lang, useBnDigits)} • {t.daysFull[parseDate(h.date).getDay()]}
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {lang === 'en' ? h.descriptionEn : h.descriptionBn}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  {formatNum(daysLeft, useBnDigits)}
                </div>
                <div className="text-[11px] text-zinc-500">{lang === 'en' ? 'days left' : 'দিন বাকি'}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 7: SETTINGS (Working Schedule, Alternate Saturdays, Org Holidays)
// ============================================================================
function SettingsPage({
  t,
  lang,
  setLang,
  useBnDigits,
  setUseBnDigits,
  theme,
  setTheme,
  profile,
  setProfile,
  customHolidays,
  onAddCustomHoliday,
  onDeleteCustomHoliday,
  onPersist,
  showToast
}) {
  const [newHolName, setNewHolName] = useState('');
  const [newHolDate, setNewHolDate] = useState('2027-08-10');
  const [newHolCat, setNewHolCat] = useState('Organization');

  const updateProfile = (patch) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    onPersist(next, lang, useBnDigits, theme);
  };

  const applyPreset = (type) => {
    const p = EMPLOYMENT_PRESETS[type];
    if (!p) return;
    updateProfile({
      employmentType: type,
      weeklyOffDays: p.weeklyOffDays,
      alternateSaturday: p.alternateSaturday,
      applyGeneral: p.applyGeneral,
      applyExecutive: p.applyExecutive,
      applyOptional: p.applyOptional,
      annualLeaveBalance: p.annualLeaveBalance
    });
    showToast(lang === 'en' ? `Applied ${p.labelEn} schedule.` : `${p.labelBn} সময়সূচী প্রয়োগ করা হয়েছে।`);
  };

  const toggleDayOff = (dow) => {
    const exists = profile.weeklyOffDays.includes(dow);
    const nextDays = exists
      ? profile.weeklyOffDays.filter((d) => d !== dow)
      : [...profile.weeklyOffDays, dow].sort();
    updateProfile({ employmentType: 'Custom', weeklyOffDays: nextDays });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-semibold">{t.nav.settings}</h1>
        <p className="text-xs text-zinc-500 mt-0.5">
          {lang === 'en'
            ? 'Configure your exact working schedule, alternate Saturdays, holiday applicability, and preferences.'
            : 'আপনার কর্মদিবস, বিকল্প শনিবার, প্রাতিষ্ঠানিক ছুটি এবং ভাষা-থিম নির্ধারণ করুন।'}
        </p>
      </div>

      {/* Employment Type Presets */}
      <div className="rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-4">
        <h2 className="text-sm font-semibold">
          {lang === 'en' ? '1. Employment Category & Working Schedule' : '১. চাকরির ধরন ও সাপ্তাহিক সময়সূচী'}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {Object.entries(EMPLOYMENT_PRESETS).map(([key, preset]) => (
            <button
              key={key}
              onClick={() => applyPreset(key)}
              className={`p-2.5 rounded-lg border text-left text-xs font-medium transition-colors ${
                profile.employmentType === key
                  ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900'
              }`}
            >
              {lang === 'en' ? preset.labelEn : preset.labelBn}
            </button>
          ))}
        </div>

        {/* Independent Weekday Toggles */}
        <div>
          <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
            {lang === 'en'
              ? 'Weekly Holidays (Click to toggle Working Day vs Weekly Off)'
              : 'সাপ্তাহিক ছুটি (কর্মদিবস বা ছুটি পরিবর্তন করতে ক্লিক করুন)'}
          </label>
          <div className="grid grid-cols-7 gap-1.5">
            {t.daysShort.map((d, idx) => {
              const isOff = profile.weeklyOffDays.includes(idx);
              return (
                <button
                  key={idx}
                  onClick={() => toggleDayOff(idx)}
                  className={`py-2.5 rounded-lg border text-xs font-medium transition-colors ${
                    isOff
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <div>{d}</div>
                  <div className="text-[10px] opacity-80 mt-0.5">
                    {isOff ? (lang === 'en' ? 'Off' : 'ছুটি') : lang === 'en' ? 'Work' : 'কাজ'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Alternate Saturdays & Leave Balance */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-medium mb-1.5">
              {lang === 'en' ? 'Saturday Rule (Alternate Saturdays)' : 'শনিবারের নিয়ম (বিকল্প শনিবার)'}
            </label>
            <select
              value={profile.alternateSaturday}
              onChange={(e) => updateProfile({ alternateSaturday: e.target.value })}
              className="w-full h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
            >
              <option value="all_off">{lang === 'en' ? 'All Saturdays Off' : 'প্রতি শনিবার ছুটি'}</option>
              <option value="all_working">{lang === 'en' ? 'All Saturdays Working' : 'প্রতি শনিবার কর্মদিবস'}</option>
              <option value="odd_off">{lang === 'en' ? '1st & 3rd Saturday Off' : '১ম ও ৩য় শনিবার ছুটি'}</option>
              <option value="even_off">{lang === 'en' ? '2nd & 4th Saturday Off' : '২য় ও ৪র্থ শনিবার ছুটি'}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5">
              {lang === 'en' ? 'Annual Leave Balance (Days)' : 'বার্ষিক ছুটির ব্যালেন্স (দিন)'}
            </label>
            <input
              type="number"
              min={0}
              max={60}
              value={profile.annualLeaveBalance}
              onChange={(e) => updateProfile({ annualLeaveBalance: Math.max(0, Number(e.target.value)) })}
              className="w-full h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
            />
          </div>
        </div>

        {/* Holiday Applicability */}
        <div className="pt-2 space-y-2">
          <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {lang === 'en' ? 'Government Holiday Applicability' : 'সরকারি ছুটির প্রযোজ্যতা'}
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={profile.applyGeneral}
                onChange={(e) => updateProfile({ applyGeneral: e.target.checked })}
                className="accent-emerald-600"
              />
              {lang === 'en' ? 'General Public Holidays' : 'সাধারণ সরকারি ছুটি'}
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={profile.applyExecutive}
                onChange={(e) => updateProfile({ applyExecutive: e.target.checked })}
                className="accent-emerald-600"
              />
              {lang === 'en' ? 'Executive Order Holidays' : 'নির্বাহী আদেশে ছুটি'}
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={profile.applyOptional}
                onChange={(e) => updateProfile({ applyOptional: e.target.checked })}
                className="accent-emerald-600"
              />
              {lang === 'en' ? 'Optional Holidays' : 'ঐচ্ছিক ছুটি'}
            </label>
          </div>
        </div>
      </div>

      {/* Organization & Personal Holidays */}
      <div className="rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-4">
        <h2 className="text-sm font-semibold">
          {lang === 'en' ? '2. Organization & Personal Holidays' : '২. প্রাতিষ্ঠানিক ও ব্যক্তিগত ছুটি'}
        </h2>
        <div className="flex flex-wrap gap-2">
          <input
            value={newHolName}
            onChange={(e) => setNewHolName(e.target.value)}
            placeholder={lang === 'en' ? 'Holiday name (e.g. Company Day)' : 'ছুটির নাম'}
            className="flex-1 min-w-[180px] h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
          />
          <input
            type="date"
            value={newHolDate}
            onChange={(e) => setNewHolDate(e.target.value)}
            className="h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
          />
          <select
            value={newHolCat}
            onChange={(e) => setNewHolCat(e.target.value)}
            className="h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
          >
            <option value="Organization">{t.categories.Organization}</option>
            <option value="Personal">{t.categories.Personal}</option>
          </select>
          <button
            onClick={() => {
              if (!newHolName.trim()) return;
              onAddCustomHoliday({
                nameEn: newHolName.trim(),
                nameBn: newHolName.trim(),
                date: newHolDate,
                category: newHolCat,
                holidayType: `${newHolCat} Holiday`,
                confirmationStatus: 'Confirmed',
                descriptionEn: `Custom ${newHolCat.toLowerCase()} holiday.`,
                descriptionBn: `ব্যক্তিগত/প্রাতিষ্ঠানিক ছুটি।`,
                sourceUrl: ''
              });
              setNewHolName('');
            }}
            className="h-9 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
          >
            {lang === 'en' ? 'Add' : 'যুক্ত করুন'}
          </button>
        </div>

        <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800">
          {customHolidays.map((h) => (
            <div key={h.id} className="py-2.5 flex items-center justify-between text-xs">
              <div>
                <span className="font-medium">{lang === 'en' ? h.nameEn : h.nameBn}</span>
                <span className="text-zinc-500 ml-2">{formatDisplayDate(h.date, lang, useBnDigits)}</span>
              </div>
              <button
                onClick={() => onDeleteCustomHoliday(h.id)}
                className="text-rose-500 hover:underline"
              >
                {t.common.delete}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Display & Localization */}
      <div className="rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-4">
        <h2 className="text-sm font-semibold">
          {lang === 'en' ? '3. Appearance & Language' : '৩. থিম ও ভাষা'}
        </h2>
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={useBnDigits}
              onChange={(e) => {
                setUseBnDigits(e.target.checked);
                onPersist(profile, lang, e.target.checked, theme);
              }}
              className="accent-emerald-600"
            />
            {lang === 'en' ? 'Use Bengali Numerals (১২৩)' : 'বাংলা সংখ্যা ব্যবহার করুন (১২৩)'}
          </label>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 8: ADMIN DASHBOARD (CRUD + Audit Logs)
// ============================================================================
function AdminPage({
  t,
  lang,
  useBnDigits,
  isAdmin,
  setIsAdmin,
  officialHolidays,
  auditLogs,
  onSaveHoliday,
  onDeleteHoliday
}) {
  const [nameEn, setNameEn] = useState('');
  const [nameBn, setNameBn] = useState('');
  const [date, setDate] = useState('2027-11-15');
  const [category, setCategory] = useState('National');
  const [status, setStatus] = useState('Provisional');

  if (!isAdmin) {
    return (
      <div className="rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 p-10 text-center space-y-3">
        <ShieldCheck className="w-8 h-8 text-zinc-400 mx-auto" />
        <h2 className="text-base font-semibold">Admin Access Restricted</h2>
        <p className="text-xs text-zinc-500">Normal users cannot modify official government holiday records.</p>
        <button
          onClick={() => setIsAdmin(true)}
          className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-medium"
        >
          Enable Demo Admin Role
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            {t.nav.admin}
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Manage official 2027–2030 holiday records, confirmation statuses, and view audit logs.
          </p>
        </div>
        <button
          onClick={() => setIsAdmin(false)}
          className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs"
        >
          Switch to Normal User
        </button>
      </div>

      {/* Add Official Holiday Form */}
      <div className="rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-3">
        <h2 className="text-sm font-semibold">Add Official Holiday Record</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <input
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            placeholder="English Name"
            className="h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
          />
          <input
            value={nameBn}
            onChange={(e) => setNameBn(e.target.value)}
            placeholder="বাংলা নাম"
            className="h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-9 px-3 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
          >
            <option value="Confirmed">Confirmed</option>
            <option value="Provisional">Provisional</option>
            <option value="Tentative (Moon Sighting)">Tentative (Moon Sighting)</option>
          </select>
          <button
            onClick={() => {
              if (!nameEn.trim()) return;
              onSaveHoliday({
                nameEn: nameEn.trim(),
                nameBn: nameBn.trim() || nameEn.trim(),
                date,
                category,
                holidayType: 'General Public Holiday',
                confirmationStatus: status,
                applicableEmployment: ['Government', 'Bank', 'Corporate', 'Private'],
                descriptionEn: 'Added via Chhuti365 Admin Panel.',
                descriptionBn: 'অ্যাডমিন প্যানেল থেকে যুক্ত করা হয়েছে।',
                sourceUrl: MOPA_URL
              });
              setNameEn('');
              setNameBn('');
            }}
            className="h-9 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
          >
            + Add Record
          </button>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="rounded-xl bg-white dark:bg-[#13161B] border border-zinc-200/80 dark:border-zinc-800/80 p-5">
        <h2 className="text-sm font-semibold flex items-center gap-2 mb-3">
          <History className="w-4 h-4 text-emerald-600" />
          Audit Logs
        </h2>
        <div className="space-y-2 text-xs">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
            >
              <div>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 mr-2">
                  {log.action}
                </span>
                <span>{log.details}</span>
              </div>
              <span className="text-zinc-400 text-[11px]">{log.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SLIDE-OVER DATE DETAIL DRAWER
// ============================================================================
function DateDetailDrawer({ dateStr, onClose, allHolidays, profile, t, lang, useBnDigits, onQuickPlan }) {
  const dt = parseDate(dateStr);
  const weekly = isWeeklyOff(dateStr, profile);
  const hols = allHolidays.filter((h) => h.date === dateStr);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white dark:bg-[#13161B] h-full shadow-2xl border-l border-zinc-200 dark:border-zinc-800 p-6 flex flex-col justify-between overflow-y-auto">
        <div className="space-y-5">
          <div className="flex items-start justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
            <div>
              <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {t.daysFull[dt.getDay()]}
              </div>
              <h3 className="text-xl font-semibold mt-0.5">
                {formatDisplayDate(dateStr, lang, useBnDigits)}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-[#171B22] border border-zinc-200/70 dark:border-zinc-800 text-xs flex items-center justify-between">
            <span className="text-zinc-500">{lang === 'en' ? 'Your Schedule Status' : 'আপনার সময়সূচী'}</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {weekly ? t.common.weeklyOff : t.common.workingDay}
            </span>
          </div>

          {hols.length === 0 ? (
            <div className="text-xs text-zinc-500 py-6 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg">
              {lang === 'en'
                ? 'No official or custom holidays on this date.'
                : 'এই তারিখে কোনো সরকারি বা কাস্টম ছুটি নেই।'}
            </div>
          ) : (
            <div className="space-y-3">
              {hols.map((h) => (
                <div
                  key={h.id}
                  className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-2.5"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getCategoryBadgeClasses(h.category)}`}>
                      {t.categories[h.category] || h.category}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getStatusBadgeClasses(h.confirmationStatus)}`}>
                      {t.statuses[h.confirmationStatus] || h.confirmationStatus}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{lang === 'en' ? h.nameEn : h.nameBn}</div>
                    <div className="text-xs text-zinc-500">{lang === 'en' ? h.nameBn : h.nameEn}</div>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {lang === 'en' ? h.descriptionEn : h.descriptionBn}
                  </p>
                  {h.sourceUrl && (
                    <a
                      href={h.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      {t.common.source} <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex gap-2">
          <button
            onClick={() => onQuickPlan(dateStr, hols[0]?.nameEn)}
            className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
          >
            {lang === 'en' ? 'Plan Vacation Starting Here' : 'এই তারিখ থেকে পরিকল্পনা করুন'}
          </button>
        </div>
      </div>
    </div>
  );
}