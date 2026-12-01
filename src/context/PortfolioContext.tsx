import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  PortfolioData,
  PersonalInfo,
  ExperienceItem,
  EducationItem,
  CertificationItem,
  SkillCategory,
  SkillItem,
  ActivityItem,
  HobbyItem,
  ContactMessage,
  ReviewItem,
  AiConfig,
  PortfolioTheme,
} from '../types';
import { initialPortfolioData } from '../data/defaultPortfolio';

const STORAGE_KEY = 'portfolio_cms_studio_v2';
const LEGACY_STORAGE_KEY = 'portfolio_cms_studio_v1';
const THEME_PREF_KEY = 'portfolio_theme_mode_v3';
const DELETED_ACTIVITIES_KEY = 'portfolio_deleted_activities_v1';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BASE64_AVATAR_REGEX = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;

function getDeletedActivityIds(): Set<string> {
  try {
    const raw = localStorage.getItem(DELETED_ACTIVITIES_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function recordDeletedActivityId(id: string): void {
  try {
    const set = getDeletedActivityIds();
    set.add(id);
    localStorage.setItem(DELETED_ACTIVITIES_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // Ignore storage errors
  }
}

function mergeFeaturedSeedActivities(existing: ActivityItem[]): ActivityItem[] {
  const deletedIds = getDeletedActivityIds();
  const flagshipIds = [
    'act-speednet-rupsha-billing',
    'act-speednet-khulna-cms',
    'act-speed4you-portal',
    'act-speednet-rupsha',
  ];

  const DEV_STACK_TAG_REGEX =
    /^(React\s*\d*|TypeScript|Tailwind CSS(\s*v\d+)?|Framer Motion|Vite|Node\.js(\s*\/\s*Express)?|Express|PHP REST API|MySQL|PostgreSQL|Gemini AI(\s*Integration)?|TanStack Query|Glassmorphism CSS|REST APIs?|SheetJS(\s*\(XLSX\))?|jsPDF|Lucide Icons|Discord Webhooks?|Google Apps Script|PWA)$/i;

  const speedNetBillingSeed = initialPortfolioData.activities.find(
    (a) => a.id === 'act-speednet-rupsha-billing'
  );
  const speedNetKhulnaSeed = initialPortfolioData.activities.find(
    (a) => a.id === 'act-speednet-khulna-cms'
  );
  const speedNetSeed = initialPortfolioData.activities.find(
    (a) => a.id === 'act-speednet-rupsha'
  );
  const speed4YouSeed = initialPortfolioData.activities.find(
    (a) => a.id === 'act-speed4you-portal'
  );
  const REMOVED_LEGACY_IDS = new Set(['act-1', 'act-2', 'act-3', 'act-4']);

  const next = existing
    .filter((a) => !REMOVED_LEGACY_IDS.has(a.id))
    .map((a) => {
      if (speedNetBillingSeed && a.id === speedNetBillingSeed.id) {
        const hasOldTechTags =
          Array.isArray(a.tags) && a.tags.some((t) => DEV_STACK_TAG_REGEX.test(t.trim()));
        if (!hasOldTechTags) return a;
        return {
          ...a,
          tags: [],
        };
      }

      if (speedNetKhulnaSeed && a.id === speedNetKhulnaSeed.id) {
        const hasOldTechTags =
          Array.isArray(a.tags) && a.tags.some((t) => DEV_STACK_TAG_REGEX.test(t.trim()));
        if (!hasOldTechTags) return a;
        return {
          ...a,
          tags: [],
        };
      }

      if (speedNetSeed && a.id === speedNetSeed.id) {
        const hasOldGeneratedImages =
          typeof a.image === 'string' && a.image.includes('speednet_overview');
        const hasOldTechTags =
          Array.isArray(a.tags) && a.tags.some((t) => DEV_STACK_TAG_REGEX.test(t.trim()));
        if (!hasOldGeneratedImages && !hasOldTechTags) return a;
        return {
          ...a,
          image: hasOldGeneratedImages ? speedNetSeed.image : a.image,
          gallery: hasOldGeneratedImages ? speedNetSeed.gallery : a.gallery,
          tags: hasOldTechTags ? [] : a.tags,
        };
      }

      if (speed4YouSeed && a.id === speed4YouSeed.id) {
        const hasOldGeneratedImages =
          typeof a.image === 'string' && a.image.includes('speed4you_home');
        const hasOldTechTags =
          Array.isArray(a.tags) && a.tags.some((t) => DEV_STACK_TAG_REGEX.test(t.trim()));
        if (!hasOldGeneratedImages && !hasOldTechTags) return a;
        return {
          ...a,
          image: hasOldGeneratedImages ? speed4YouSeed.image : a.image,
          gallery: hasOldGeneratedImages ? speed4YouSeed.gallery : a.gallery,
          tags: hasOldTechTags ? [] : a.tags,
        };
      }

      return a;
    });

  // Prepend any newly introduced flagship seed projects in defined order (unless deleted)
  const missingFlagships: ActivityItem[] = [];
  for (const id of flagshipIds) {
    if (deletedIds.has(id)) continue;
    if (next.some((a) => a.id === id)) continue;
    const seed = initialPortfolioData.activities.find((a) => a.id === id);
    if (seed) missingFlagships.push(seed);
  }

  return missingFlagships.length > 0 ? [...missingFlagships, ...next] : next;
}

function sanitizeAvatarUrlForServer(url?: string): string {
  const trimmed = typeof url === 'string' ? url.trim() : '';
  if (!trimmed) return '';
  if (trimmed.length <= 240000 && BASE64_AVATAR_REGEX.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.length <= 500 && trimmed.startsWith('https://')) {
    return trimmed;
  }
  return '';
}

function buildPortfolioPayload(source: PortfolioData) {
  const safePersonal: PersonalInfo = {
    ...initialPortfolioData.personal,
    ...source.personal,
    name: (source.personal?.name || initialPortfolioData.personal.name).trim().slice(0, 120) || 'Abu Bakkar Siddik',
    title: (source.personal?.title || '').trim().slice(0, 200),
    email: (source.personal?.email || '').trim().slice(0, 254),
    location: (source.personal?.location || 'Khulna, Bangladesh').trim().slice(0, 160),
    phone: '',
  };

  return {
    personal: safePersonal,
    experience: (source.experience || []).slice(0, 30),
    education: (source.education || []).slice(0, 20),
    certifications: (source.certifications || []).slice(0, 40),
    skills: (source.skills || []).slice(0, 20),
    activities: (source.activities || []).slice(0, 40),
    hobbies: (source.hobbies || []).slice(0, 20),
    aiConfig: source.aiConfig || initialPortfolioData.aiConfig,
    theme: source.theme || initialPortfolioData.theme,
  };
}

function getSavedDarkModePref(): boolean {
  try {
    const saved = localStorage.getItem(THEME_PREF_KEY);
    return saved === 'light' ? false : true;
  } catch {
    return true;
  }
}

function loadInitialPortfolioData(): PortfolioData {
  const resolvedDarkMode = getSavedDarkModePref();

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.personal && parsed.experience && parsed.skills) {
        const defaultBachelor = initialPortfolioData.education[0];
        const existingEdu: EducationItem[] = Array.isArray(parsed.education)
          ? parsed.education
          : initialPortfolioData.education;

        const withoutDiploma = existingEdu.filter(
          (edu: EducationItem) =>
            edu.id !== 'edu-1' && !/diploma in information technology/i.test(edu.degree || '')
        );
        const hasBachelor = withoutDiploma.some(
          (edu: EducationItem) =>
            edu.id === 'edu-bachelor' || /bachelor/i.test(edu.degree || '')
        );
        const cleanedEducation = hasBachelor
          ? withoutDiploma
          : [defaultBachelor, ...withoutDiploma];

        const cleanedDetailedAbout =
          typeof parsed.personal.detailedAbout === 'string' &&
          (parsed.personal.detailedAbout.includes('Multimedia University Malaysia') ||
            /wordpress/i.test(parsed.personal.detailedAbout))
            ? initialPortfolioData.personal.detailedAbout
            : parsed.personal.detailedAbout;

        const cleanedLocation =
          typeof parsed.personal.location === 'string' &&
          /gogan\s*babu|4no/i.test(parsed.personal.location)
            ? 'Khulna, Bangladesh'
            : parsed.personal.location || 'Khulna, Bangladesh';

        const hasLegacyWordPressSkills =
          Array.isArray(parsed.skills) &&
          parsed.skills.some((cat: SkillCategory) =>
            cat.skills?.some((s) => /wordpress/i.test(s.name || ''))
          );

        const cleanedSkills = hasLegacyWordPressSkills
          ? initialPortfolioData.skills
          : parsed.skills;

        const cleanedHobbies = hasLegacyWordPressSkills
          ? initialPortfolioData.hobbies
          : parsed.hobbies;

        const existingCerts: CertificationItem[] = Array.isArray(parsed.certifications)
          ? parsed.certifications
          : initialPortfolioData.certifications;
        const existingCertIds = new Set(existingCerts.map((c) => c.id));
        const missingAwards = initialPortfolioData.certifications.filter(
          (c) => (c.id === 'award-eotm-2026' || c.id === 'award-desk-2x') && !existingCertIds.has(c.id)
        );
        const mergedCertifications = [...missingAwards, ...existingCerts];

        const existingExp: ExperienceItem[] = Array.isArray(parsed.experience)
          ? parsed.experience
          : initialPortfolioData.experience;
        const speedNetNeedsUpgrade = existingExp.some(
          (e) =>
            e.id === 'exp-1' &&
            (!(e.highlights || []).some((h) => /employee of the month/i.test(h)) ||
              e.role === 'Finance Manager, Admin, IT Officer & Technology Operations' ||
              !Array.isArray(e.progression) ||
              e.progression.length === 0 ||
              e.progression.every((p) => !p.summary))
        );
        const mergedExperience = speedNetNeedsUpgrade
          ? existingExp.map((e) =>
              e.id === 'exp-1'
                ? {
                    ...initialPortfolioData.experience[0],
                    ...e,
                    role:
                      e.role === 'Finance Manager, Admin, IT Officer & Technology Operations'
                        ? initialPortfolioData.experience[0].role
                        : e.role,
                    progression:
                      Array.isArray(e.progression) &&
                      e.progression.length > 0 &&
                      e.progression.some((p) => Boolean(p.summary))
                        ? e.progression
                        : initialPortfolioData.experience[0].progression,
                    highlights: (e.highlights || []).some((h) => /employee of the month/i.test(h))
                      ? e.highlights
                      : initialPortfolioData.experience[0].highlights,
                  }
                : e
            )
          : existingExp;

        const updatedTitle =
          parsed.personal.title === 'Admin, IT Officer & Technology Operations Specialist' ||
          parsed.personal.title === 'Finance Manager, Admin & IT Operations Specialist'
            ? initialPortfolioData.personal.title
            : parsed.personal.title;

        const updatedDetailedAbout =
          speedNetNeedsUpgrade &&
          typeof cleanedDetailedAbout === 'string' &&
          !/value added service/i.test(cleanedDetailedAbout)
            ? initialPortfolioData.personal.detailedAbout
            : cleanedDetailedAbout;

        const updatedBio =
          speedNetNeedsUpgrade &&
          typeof parsed.personal.bio === 'string' &&
          !/value added service/i.test(parsed.personal.bio)
            ? initialPortfolioData.personal.bio
            : hasLegacyWordPressSkills
              ? initialPortfolioData.personal.bio
              : parsed.personal.bio;

        return {
          ...initialPortfolioData,
          ...parsed,
          personal: {
            ...initialPortfolioData.personal,
            ...parsed.personal,
            title: updatedTitle,
            location: cleanedLocation,
            detailedAbout: updatedDetailedAbout,
            bio: updatedBio,
            tagline: hasLegacyWordPressSkills
              ? initialPortfolioData.personal.tagline
              : parsed.personal.tagline,
            phone: '',
          },
          experience: mergedExperience,
          education: cleanedEducation,
          certifications: mergedCertifications,
          skills: cleanedSkills,
          activities: mergeFeaturedSeedActivities(
            Array.isArray(parsed.activities) ? parsed.activities : initialPortfolioData.activities
          ),
          hobbies: cleanedHobbies,
          messages: [],
          reviews: Array.isArray(parsed.reviews) ? parsed.reviews : initialPortfolioData.reviews,
          theme: {
            ...initialPortfolioData.theme,
            ...(parsed.theme || {}),
            darkMode: resolvedDarkMode,
          },
        };
      }
    }

    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      const legacyAvatar = legacy?.personal?.avatarUrl;
      const isCustomAvatar =
        typeof legacyAvatar === 'string' &&
        legacyAvatar.trim().length > 0 &&
        !legacyAvatar.includes('photo-1534528741775-53994a69daeb');
      return {
        ...initialPortfolioData,
        personal: {
          ...initialPortfolioData.personal,
          avatarUrl: isCustomAvatar ? legacyAvatar : initialPortfolioData.personal.avatarUrl,
        },
        messages: [],
        theme: {
          ...initialPortfolioData.theme,
          darkMode: resolvedDarkMode,
        },
      };
    }
  } catch (e) {
    console.warn('Failed to load cached portfolio data:', e);
  }

  return {
    ...initialPortfolioData,
    messages: [],
    theme: {
      ...initialPortfolioData.theme,
      darkMode: resolvedDarkMode,
    },
  };
}

export interface AdminAuthStatus {
  loading: boolean;
  configured: boolean;
  requiresSetup: boolean;
  managedByEnv: boolean;
  onVercel: boolean;
  databaseConnected: boolean;
}

interface PortfolioContextType {
  data: PortfolioData;
  currentView: 'portfolio' | 'login' | 'admin';
  setCurrentView: (view: 'portfolio' | 'login' | 'admin') => void;
  isAdminAuthenticated: boolean;
  authReady: boolean;
  adminAuthStatus: AdminAuthStatus;
  refreshAdminStatus: () => Promise<void>;
  setupAdminPassword: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginAdmin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  changeAdminPassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ success: boolean; error?: string }>;
  openAdminPortal: () => void;
  logoutAdmin: () => Promise<void>;
  activeDashboardTab: string;
  setActiveDashboardTab: (tab: string) => void;
  notification: { message: string; type: 'success' | 'info' | 'error' } | null;
  showNotification: (message: string, type?: 'success' | 'info' | 'error') => void;

  // Personal Info
  updatePersonal: (personal: Partial<PersonalInfo>) => void;

  // Experience
  addExperience: (item: Omit<ExperienceItem, 'id'>) => void;
  updateExperience: (id: string, item: Partial<ExperienceItem>) => void;
  deleteExperience: (id: string) => void;

  // Education
  addEducation: (item: Omit<EducationItem, 'id'>) => void;
  updateEducation: (id: string, item: Partial<EducationItem>) => void;
  deleteEducation: (id: string) => void;

  // Certifications
  addCertification: (item: Omit<CertificationItem, 'id'>) => void;
  updateCertification: (id: string, item: Partial<CertificationItem>) => void;
  deleteCertification: (id: string) => void;

  // Skills
  addSkillCategory: (categoryName: string) => void;
  updateSkillCategoryName: (categoryId: string, newName: string) => void;
  deleteSkillCategory: (categoryId: string) => void;
  addSkill: (categoryId: string, skill: Omit<SkillItem, 'id'>) => void;
  updateSkill: (categoryId: string, skillId: string, skill: Partial<SkillItem>) => void;
  deleteSkill: (categoryId: string, skillId: string) => void;

  // Activities & Projects
  addActivity: (item: Omit<ActivityItem, 'id'>) => void;
  updateActivity: (id: string, item: Partial<ActivityItem>) => void;
  deleteActivity: (id: string) => void;

  // Hobbies
  addHobby: (item: Omit<HobbyItem, 'id'>) => void;
  updateHobby: (id: string, item: Partial<HobbyItem>) => void;
  deleteHobby: (id: string) => void;

  // Contact Messages
  submitContactMessage: (msg: { name: string; email: string; subject: string; message: string; category: string }) => Promise<boolean>;
  markMessageRead: (id: string, read: boolean) => void;
  toggleStarMessage: (id: string) => void;
  deleteMessage: (id: string) => void;

  // Visitor Reviews (Owner Approval Moderation)
  submitReview: (review: {
    name: string;
    role: string;
    company: string;
    avatarUrl?: string;
    rating: number;
    comment: string;
  }) => Promise<{ success: boolean; error?: string }>;
  setReviewApproval: (id: string, approved: boolean) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;

  // AI & Theme
  updateAiConfig: (config: Partial<AiConfig>) => void;
  updateTheme: (theme: Partial<PortfolioTheme>) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;

  // Import / Export / Reset
  resetToDefault: () => void;
  exportJson: () => void;
  importJson: (jsonString: string) => { success: boolean; error?: string };
  importData: (newData: PortfolioData) => void;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PortfolioData>(loadInitialPortfolioData);
  const dataRef = useRef<PortfolioData>(data);
  dataRef.current = data;

  const [currentView, setCurrentView] = useState<'portfolio' | 'login' | 'admin'>('portfolio');
  const [authReady, setAuthReady] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminAuthStatus, setAdminAuthStatus] = useState<AdminAuthStatus>({
    loading: true,
    configured: false,
    requiresSetup: false,
    managedByEnv: false,
    onVercel: false,
    databaseConnected: false,
  });

  // Bearer token held strictly in React memory (never written to localStorage or sessionStorage)
  const adminTokenRef = useRef<string | null>(null);

  const [activeDashboardTab, setActiveDashboardTab] = useState<string>('overview');
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const isDarkMode = data.theme?.darkMode ?? true;

  const showNotification = useCallback((message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification((prev) => (prev?.message === message ? null : prev));
    }, 4000);
  }, []);

  const authHeaders = useCallback((): Record<string, string> => {
    const token = adminTokenRef.current;
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  // Sync HTML .dark class and native colorScheme
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, [isDarkMode]);

  // Cache public portfolio data locally for instant paint (never cache private contact messages)
  useEffect(() => {
    try {
      const publicCache: PortfolioData = {
        ...data,
        messages: [],
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(publicCache));
    } catch (e) {
      console.warn('Failed to cache portfolio data locally:', e);
    }
  }, [data]);

  // 1. Check backend admin auth configuration status
  const refreshAdminStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status', {
        headers: authHeaders(),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error('Status check failed');
      }
      const json = (await res.json()) as {
        configured?: boolean;
        requiresSetup?: boolean;
        managedByEnv?: boolean;
        onVercel?: boolean;
        databaseConnected?: boolean;
        authenticated?: boolean;
      };
      setAdminAuthStatus({
        loading: false,
        configured: Boolean(json.configured),
        requiresSetup: Boolean(json.requiresSetup),
        managedByEnv: Boolean(json.managedByEnv),
        onVercel: Boolean(json.onVercel),
        databaseConnected: Boolean(json.databaseConnected),
      });
      if (json.authenticated && adminTokenRef.current) {
        setIsAdminAuthenticated(true);
      } else {
        setIsAdminAuthenticated(false);
      }
    } catch {
      setAdminAuthStatus({
        loading: false,
        configured: true,
        requiresSetup: false,
        managedByEnv: false,
        onVercel: false,
        databaseConnected: false,
      });
    } finally {
      setAuthReady(true);
    }
  }, [authHeaders]);

  useEffect(() => {
    void refreshAdminStatus();
  }, [refreshAdminStatus]);

  // 2. Load public portfolio data & approved reviews from backend API on startup
  useEffect(() => {
    const loadPublicData = async () => {
      try {
        const [portfolioRes, reviewsRes] = await Promise.all([
          fetch('/api/portfolio').catch(() => null),
          fetch('/api/reviews').catch(() => null),
        ]);

        if (portfolioRes && portfolioRes.ok) {
          const pJson = (await portfolioRes.json()) as { portfolio?: Partial<PortfolioData> | null };
          if (pJson.portfolio && pJson.portfolio.personal) {
            const localDarkMode = getSavedDarkModePref();
            const serverPortfolio = pJson.portfolio;
            setData((prev) => ({
              ...prev,
              personal: {
                ...initialPortfolioData.personal,
                ...serverPortfolio.personal,
                phone: '',
              },
              experience: Array.isArray(serverPortfolio.experience)
                ? serverPortfolio.experience
                : prev.experience,
              education: Array.isArray(serverPortfolio.education)
                ? serverPortfolio.education
                : prev.education,
              certifications: Array.isArray(serverPortfolio.certifications)
                ? serverPortfolio.certifications
                : prev.certifications,
              skills: Array.isArray(serverPortfolio.skills) ? serverPortfolio.skills : prev.skills,
              activities: mergeFeaturedSeedActivities(
                Array.isArray(serverPortfolio.activities)
                  ? serverPortfolio.activities
                  : prev.activities
              ),
              hobbies: Array.isArray(serverPortfolio.hobbies) ? serverPortfolio.hobbies : prev.hobbies,
              aiConfig: serverPortfolio.aiConfig
                ? { ...initialPortfolioData.aiConfig, ...serverPortfolio.aiConfig }
                : prev.aiConfig,
              theme: {
                ...initialPortfolioData.theme,
                ...(serverPortfolio.theme || {}),
                darkMode: localDarkMode,
              },
            }));
          }
        }

        if (reviewsRes && reviewsRes.ok) {
          const rJson = (await reviewsRes.json()) as { reviews?: ReviewItem[] };
          if (Array.isArray(rJson.reviews)) {
            setData((prev) => ({
              ...prev,
              reviews: rJson.reviews || prev.reviews,
            }));
          }
        }
      } catch {
        // Keep local cache / seed intact if offline
      }
    };

    void loadPublicData();
  }, []);

  // 3. Load private inbox messages & all reviews (including pending) when authenticated
  const loadAdminPrivateData = useCallback(async () => {
    if (!adminTokenRef.current) return;
    try {
      const [msgRes, revRes] = await Promise.all([
        fetch('/api/contact/messages', { headers: authHeaders() }),
        fetch('/api/admin/reviews', { headers: authHeaders() }),
      ]);

      if (msgRes.status === 401 || revRes.status === 401) {
        adminTokenRef.current = null;
        setIsAdminAuthenticated(false);
        return;
      }

      if (msgRes.ok) {
        const mJson = (await msgRes.json()) as { messages?: ContactMessage[] };
        if (Array.isArray(mJson.messages)) {
          setData((prev) => ({ ...prev, messages: mJson.messages || [] }));
        }
      }

      if (revRes.ok) {
        const rJson = (await revRes.json()) as { reviews?: ReviewItem[] };
        if (Array.isArray(rJson.reviews)) {
          setData((prev) => ({ ...prev, reviews: rJson.reviews || [] }));
        }
      }
    } catch {
      // Non-fatal network error
    }
  }, [authHeaders]);

  useEffect(() => {
    if (isAdminAuthenticated) {
      void loadAdminPrivateData();
    }
  }, [isAdminAuthenticated, loadAdminPrivateData]);

  // First-run password setup
  const setupAdminPassword = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        return {
          success: false,
          error: 'Backend API is not responding with JSON. Make sure your latest code is deployed to Vercel.',
        };
      }
      const json = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !json.token) {
        return { success: false, error: json.error || 'Unable to set up password right now.' };
      }

      adminTokenRef.current = json.token;
      setAdminAuthStatus((prev) => ({
        ...prev,
        loading: false,
        configured: true,
        requiresSetup: false,
        managedByEnv: false,
      }));
      setIsAdminAuthenticated(true);
      setCurrentView('admin');
      showNotification('Password created & signed in to your workspace');
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach the server. Please try again.' };
    }
  };

  // Normal Email + Password login
  const loginAdmin = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        return {
          success: false,
          error: 'Backend API endpoint did not respond properly. Please redeploy with the updated vercel.json.',
        };
      }
      const json = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !json.token) {
        if (res.status === 409) {
          setAdminAuthStatus((prev) => ({
            ...prev,
            loading: false,
            configured: false,
            requiresSetup: true,
            managedByEnv: false,
          }));
        }
        return { success: false, error: json.error || 'Invalid email or password.' };
      }

      adminTokenRef.current = json.token;
      setIsAdminAuthenticated(true);
      setCurrentView('admin');
      showNotification('Signed in to your personal workspace');
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach the server. Please try again.' };
    }
  };

  // Change password while signed in
  const changeAdminPassword = async (
    currentPassword: string,
    newPassword: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!adminTokenRef.current) {
      return { success: false, error: 'Please sign in again to change your password.' };
    }
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !json.token) {
        return { success: false, error: json.error || 'Unable to update password right now.' };
      }

      adminTokenRef.current = json.token;
      showNotification('Admin password updated successfully');
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach the server. Please try again.' };
    }
  };

  // Server persistence helper for owner edits
  const persistPortfolioToServer = useCallback(
    async (nextData: PortfolioData) => {
      if (!adminTokenRef.current) return;
      try {
        const res = await fetch('/api/portfolio', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders(),
          },
          body: JSON.stringify(buildPortfolioPayload(nextData)),
        });
        if (res.status === 401) {
          adminTokenRef.current = null;
          setIsAdminAuthenticated(false);
          setCurrentView('login');
          showNotification('Session expired. Please sign in again.', 'error');
        }
      } catch {
        // Local cache still holds updates
      }
    },
    [authHeaders, showNotification]
  );

  const commitPortfolioChange = useCallback(
    (updater: (prev: PortfolioData) => PortfolioData) => {
      const next = updater(dataRef.current);
      dataRef.current = next;
      setData(next);
      void persistPortfolioToServer(next);
    },
    [persistPortfolioToServer]
  );

  // Personal Info
  const updatePersonal = (personal: Partial<PersonalInfo>) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      personal: { ...prev.personal, ...personal, phone: '' },
    }));
    showNotification('Personal information saved');
  };

  // Experience
  const addExperience = (item: Omit<ExperienceItem, 'id'>) => {
    const newItem: ExperienceItem = {
      ...item,
      id: 'exp-' + Date.now(),
    };
    commitPortfolioChange((prev) => ({
      ...prev,
      experience: [newItem, ...prev.experience],
    }));
    showNotification(`Added experience at ${item.company}`);
  };

  const updateExperience = (id: string, item: Partial<ExperienceItem>) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) => (exp.id === id ? { ...exp, ...item } : exp)),
    }));
    showNotification('Experience updated');
  };

  const deleteExperience = (id: string) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      experience: prev.experience.filter((exp) => exp.id !== id),
    }));
    showNotification('Experience entry removed', 'info');
  };

  // Education
  const addEducation = (item: Omit<EducationItem, 'id'>) => {
    const newItem: EducationItem = {
      ...item,
      id: 'edu-' + Date.now(),
    };
    commitPortfolioChange((prev) => ({
      ...prev,
      education: [newItem, ...prev.education],
    }));
    showNotification(`Added education at ${item.institution}`);
  };

  const updateEducation = (id: string, item: Partial<EducationItem>) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      education: prev.education.map((edu) => (edu.id === id ? { ...edu, ...item } : edu)),
    }));
    showNotification('Education updated');
  };

  const deleteEducation = (id: string) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      education: prev.education.filter((edu) => edu.id !== id),
    }));
    showNotification('Education entry removed', 'info');
  };

  // Certifications & Awards
  const addCertification = (item: Omit<CertificationItem, 'id'>) => {
    const newItem: CertificationItem = {
      ...item,
      id: 'cert-' + Date.now(),
    };
    commitPortfolioChange((prev) => ({
      ...prev,
      certifications: [newItem, ...prev.certifications],
    }));
    showNotification(`Added award/certification: ${item.name}`);
  };

  const updateCertification = (id: string, item: Partial<CertificationItem>) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      certifications: prev.certifications.map((cert) => (cert.id === id ? { ...cert, ...item } : cert)),
    }));
    showNotification('Award/certification updated');
  };

  const deleteCertification = (id: string) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((cert) => cert.id !== id),
    }));
    showNotification('Award/certification removed', 'info');
  };

  // Skills
  const addSkillCategory = (categoryName: string) => {
    const newCat: SkillCategory = {
      id: 'cat-' + Date.now(),
      category: categoryName.trim(),
      skills: [],
    };
    commitPortfolioChange((prev) => ({
      ...prev,
      skills: [...prev.skills, newCat],
    }));
    showNotification(`Created skill category "${categoryName}"`);
  };

  const updateSkillCategoryName = (categoryId: string, newName: string) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      skills: prev.skills.map((c) => (c.id === categoryId ? { ...c, category: newName } : c)),
    }));
    showNotification('Category name updated');
  };

  const deleteSkillCategory = (categoryId: string) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      skills: prev.skills.filter((c) => c.id !== categoryId),
    }));
    showNotification('Skill category removed', 'info');
  };

  const addSkill = (categoryId: string, skill: Omit<SkillItem, 'id'>) => {
    const newSkill: SkillItem = {
      ...skill,
      id: 'sk-' + Date.now(),
    };
    commitPortfolioChange((prev) => ({
      ...prev,
      skills: prev.skills.map((c) => (c.id === categoryId ? { ...c, skills: [...c.skills, newSkill] } : c)),
    }));
    showNotification(`Added skill "${skill.name}"`);
  };

  const updateSkill = (categoryId: string, skillId: string, skill: Partial<SkillItem>) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      skills: prev.skills.map((c) =>
        c.id === categoryId
          ? {
              ...c,
              skills: c.skills.map((s) => (s.id === skillId ? { ...s, ...skill } : s)),
            }
          : c
      ),
    }));
    showNotification('Skill updated');
  };

  const deleteSkill = (categoryId: string, skillId: string) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      skills: prev.skills.map((c) =>
        c.id === categoryId ? { ...c, skills: c.skills.filter((s) => s.id !== skillId) } : c
      ),
    }));
    showNotification('Skill removed', 'info');
  };

  // Activities
  const addActivity = (item: Omit<ActivityItem, 'id'>) => {
    const newItem: ActivityItem = {
      ...item,
      id: 'act-' + Date.now(),
    };
    commitPortfolioChange((prev) => ({
      ...prev,
      activities: [newItem, ...prev.activities],
    }));
    showNotification(`Added project/activity "${item.title}"`);
  };

  const updateActivity = (id: string, item: Partial<ActivityItem>) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      activities: prev.activities.map((act) => (act.id === id ? { ...act, ...item } : act)),
    }));
    showNotification('Project/Activity updated');
  };

  const deleteActivity = (id: string) => {
    recordDeletedActivityId(id);
    commitPortfolioChange((prev) => ({
      ...prev,
      activities: prev.activities.filter((act) => act.id !== id),
    }));
    showNotification('Project/Activity removed', 'info');
  };

  // Hobbies
  const addHobby = (item: Omit<HobbyItem, 'id'>) => {
    const newItem: HobbyItem = {
      ...item,
      id: 'hob-' + Date.now(),
    };
    commitPortfolioChange((prev) => ({
      ...prev,
      hobbies: [...prev.hobbies, newItem],
    }));
    showNotification(`Added hobby "${item.name}"`);
  };

  const updateHobby = (id: string, item: Partial<HobbyItem>) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      hobbies: prev.hobbies.map((hob) => (hob.id === id ? { ...hob, ...item } : hob)),
    }));
    showNotification('Hobby updated');
  };

  const deleteHobby = (id: string) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      hobbies: prev.hobbies.filter((hob) => hob.id !== id),
    }));
    showNotification('Hobby removed', 'info');
  };

  // Admin Portal Navigation & Auth
  const openAdminPortal = useCallback(() => {
    if (isAdminAuthenticated) {
      setCurrentView('admin');
    } else {
      setCurrentView('login');
    }
  }, [isAdminAuthenticated]);

  const logoutAdmin = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: authHeaders(),
      });
    } catch {
      // Ignore network sign-out error
    }
    adminTokenRef.current = null;
    setIsAdminAuthenticated(false);
    setCurrentView('portfolio');
    setData((prev) => ({ ...prev, messages: [] }));
    showNotification('Signed out cleanly', 'info');
  };

  // Contact messages
  const submitContactMessage = async (msg: {
    name: string;
    email: string;
    subject: string;
    message: string;
    category: string;
  }): Promise<boolean> => {
    const cleanName = (msg.name || '').trim().slice(0, 120);
    const cleanEmail = (msg.email || '').trim().slice(0, 254);
    const cleanSubject = (msg.subject || '').trim().slice(0, 160);
    const cleanMessage = (msg.message || '').trim().slice(0, 4000);
    const cleanCategory = ((msg.category || 'General Inquiry').trim() || 'General Inquiry').slice(0, 60);

    if (!cleanName || !cleanMessage || cleanEmail.length < 5 || !EMAIL_REGEX.test(cleanEmail)) {
      showNotification('Please fill in your name, a valid email address, and your message.', 'error');
      return false;
    }

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage,
          category: cleanCategory,
        }),
      });
      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        showNotification(errJson.error || 'Could not send message right now.', 'error');
        return false;
      }
      showNotification('Thank you! Your message has been sent successfully.');
      return true;
    } catch {
      showNotification('Could not send message right now. Please try again.', 'error');
      return false;
    }
  };

  const markMessageRead = (id: string, read: boolean) => {
    if (!isAdminAuthenticated) return;
    setData((prev) => ({
      ...prev,
      messages: (prev.messages || []).map((m) => (m.id === id ? { ...m, read } : m)),
    }));
    void fetch(`/api/contact/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify({ read }),
    }).catch(() => {});
  };

  const toggleStarMessage = (id: string) => {
    if (!isAdminAuthenticated) return;
    const current = (dataRef.current.messages || []).find((m) => m.id === id);
    const nextStarred = !current?.starred;
    setData((prev) => ({
      ...prev,
      messages: (prev.messages || []).map((m) => (m.id === id ? { ...m, starred: nextStarred } : m)),
    }));
    void fetch(`/api/contact/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify({ starred: nextStarred }),
    }).catch(() => {});
  };

  const deleteMessage = (id: string) => {
    if (!isAdminAuthenticated) return;
    setData((prev) => ({
      ...prev,
      messages: (prev.messages || []).filter((m) => m.id !== id),
    }));
    void fetch(`/api/contact/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }).catch(() => {});
    showNotification('Message deleted', 'info');
  };

  // Visitor Reviews
  const submitReview = async (review: {
    name: string;
    role: string;
    company: string;
    avatarUrl?: string;
    rating: number;
    comment: string;
  }): Promise<{ success: boolean; error?: string }> => {
    const cleanName = (review.name || '').trim().slice(0, 100);
    const cleanRole = ((review.role || '').trim() || 'Client / Colleague').slice(0, 100);
    const cleanCompany = (review.company || '').trim().slice(0, 100);
    const cleanComment = (review.comment || '').trim().slice(0, 1500);
    const safeRating = Math.min(5, Math.max(1, Math.round(review.rating || 5)));
    const safeAvatarUrl = sanitizeAvatarUrlForServer(review.avatarUrl);

    if (!cleanName) {
      return { success: false, error: 'Please enter your name.' };
    }
    if (cleanComment.length < 10) {
      return { success: false, error: 'Please write at least 10 characters in your review.' };
    }

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          role: cleanRole,
          company: cleanCompany,
          avatarUrl: safeAvatarUrl,
          rating: safeRating,
          comment: cleanComment,
        }),
      });
      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        return { success: false, error: errJson.error || 'Could not submit review right now.' };
      }
      showNotification('Thank you! Your review has been submitted for approval.');
      return { success: true };
    } catch {
      return { success: false, error: 'Could not submit review right now. Please try again.' };
    }
  };

  const setReviewApproval = async (id: string, approved: boolean) => {
    if (!isAdminAuthenticated) return;
    setData((prev) => ({
      ...prev,
      reviews: (prev.reviews || []).map((r) => (r.id === id ? { ...r, approved } : r)),
    }));
    try {
      const res = await fetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({ approved }),
      });
      if (!res.ok) {
        showNotification('Failed to update review approval status.', 'error');
        return;
      }
      showNotification(
        approved ? 'Review approved & published to your profile' : 'Review hidden from public profile',
        approved ? 'success' : 'info'
      );
    } catch {
      showNotification('Failed to update review approval status.', 'error');
    }
  };

  const deleteReview = async (id: string) => {
    if (!isAdminAuthenticated) return;
    setData((prev) => ({
      ...prev,
      reviews: (prev.reviews || []).filter((r) => r.id !== id),
    }));
    try {
      const res = await fetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) {
        showNotification('Failed to delete review.', 'error');
        return;
      }
      showNotification('Review deleted', 'info');
    } catch {
      showNotification('Failed to delete review.', 'error');
    }
  };

  // AI & Theme
  const updateAiConfig = (config: Partial<AiConfig>) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      aiConfig: { ...prev.aiConfig, ...config },
    }));
    showNotification('Preferences saved');
  };

  const updateTheme = (theme: Partial<PortfolioTheme>) => {
    if (typeof theme.darkMode === 'boolean') {
      try {
        localStorage.setItem(THEME_PREF_KEY, theme.darkMode ? 'dark' : 'light');
      } catch {
        // Ignore storage errors
      }
    }
    commitPortfolioChange((prev) => ({
      ...prev,
      theme: { ...prev.theme, ...theme },
    }));
    showNotification('Theme preferences updated');
  };

  const toggleTheme = () => {
    setData((prev) => {
      const nextDark = !(prev.theme?.darkMode ?? true);
      try {
        localStorage.setItem(THEME_PREF_KEY, nextDark ? 'dark' : 'light');
      } catch {
        // Ignore storage errors
      }
      return {
        ...prev,
        theme: {
          ...(prev.theme || initialPortfolioData.theme),
          darkMode: nextDark,
        },
      };
    });
  };

  // Import / Export / Reset
  const resetToDefault = () => {
    if (window.confirm('Are you sure you want to reset all portfolio data to default? This will overwrite your changes.')) {
      const next: PortfolioData = {
        ...initialPortfolioData,
        messages: dataRef.current.messages,
        reviews: dataRef.current.reviews,
      };
      dataRef.current = next;
      setData(next);
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(THEME_PREF_KEY);
      void persistPortfolioToServer(next);
      showNotification('Portfolio reset to default', 'info');
    }
  };

  const exportJson = () => {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-backup-${(data.personal.name || 'portfolio').toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('Portfolio JSON backup downloaded');
  };

  const importJson = (jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.personal || !parsed.experience || !parsed.skills) {
        return { success: false, error: 'Invalid portfolio JSON structure.' };
      }
      const next: PortfolioData = {
        ...initialPortfolioData,
        ...parsed,
        personal: {
          ...initialPortfolioData.personal,
          ...parsed.personal,
          phone: '',
        },
        messages: dataRef.current.messages,
        reviews: dataRef.current.reviews,
        theme: {
          ...initialPortfolioData.theme,
          ...(parsed.theme || {}),
        },
      };
      dataRef.current = next;
      setData(next);
      void persistPortfolioToServer(next);
      showNotification('Portfolio restored & saved!');
      return { success: true };
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Invalid JSON format.';
      return { success: false, error: msg };
    }
  };

  const importData = (newData: PortfolioData) => {
    const next: PortfolioData = {
      ...initialPortfolioData,
      ...newData,
      personal: {
        ...initialPortfolioData.personal,
        ...newData.personal,
        phone: '',
      },
      messages: dataRef.current.messages,
      reviews: dataRef.current.reviews,
      theme: {
        ...initialPortfolioData.theme,
        ...(newData.theme || {}),
      },
    };
    dataRef.current = next;
    setData(next);
    void persistPortfolioToServer(next);
    showNotification('Portfolio restored & saved!');
  };

  return (
    <PortfolioContext.Provider
      value={{
        data,
        currentView,
        setCurrentView,
        isAdminAuthenticated,
        authReady,
        adminAuthStatus,
        refreshAdminStatus,
        setupAdminPassword,
        loginAdmin,
        changeAdminPassword,
        openAdminPortal,
        logoutAdmin,
        activeDashboardTab,
        setActiveDashboardTab,
        notification,
        showNotification,
        updatePersonal,
        addExperience,
        updateExperience,
        deleteExperience,
        addEducation,
        updateEducation,
        deleteEducation,
        addCertification,
        updateCertification,
        deleteCertification,
        addSkillCategory,
        updateSkillCategoryName,
        deleteSkillCategory,
        addSkill,
        updateSkill,
        deleteSkill,
        addActivity,
        updateActivity,
        deleteActivity,
        addHobby,
        updateHobby,
        deleteHobby,
        submitContactMessage,
        markMessageRead,
        toggleStarMessage,
        deleteMessage,
        submitReview,
        setReviewApproval,
        deleteReview,
        updateAiConfig,
        updateTheme,
        isDarkMode,
        toggleTheme,
        resetToDefault,
        exportJson,
        importJson,
        importData,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
};
