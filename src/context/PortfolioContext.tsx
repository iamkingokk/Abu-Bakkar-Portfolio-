import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  where,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  isAuthorizedOwner,
  OperationType,
  handleFirestoreError,
} from '../firebase';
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
  const flagshipIds = ['act-speednet-khulna-cms', 'act-speed4you-portal', 'act-speednet-rupsha'];

  const DEV_STACK_TAG_REGEX =
    /^(React\s*\d*|TypeScript|Tailwind CSS(\s*v\d+)?|Framer Motion|Vite|Node\.js(\s*\/\s*Express)?|Express|PHP REST API|MySQL|PostgreSQL|Gemini AI(\s*Integration)?|TanStack Query|Glassmorphism CSS|REST APIs?|jsPDF|Lucide Icons|Google Apps Script|PWA)$/i;

  const speedNetKhulnaSeed = initialPortfolioData.activities.find(
    (a) => a.id === 'act-speednet-khulna-cms'
  );
  const speedNetSeed = initialPortfolioData.activities.find(
    (a) => a.id === 'act-speednet-rupsha'
  );
  const speed4YouSeed = initialPortfolioData.activities.find(
    (a) => a.id === 'act-speed4you-portal'
  );
  let next = existing.map((a) => {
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

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

function toIsoTimestamp(val: unknown): string {
  if (
    typeof val === 'object' &&
    val !== null &&
    'toDate' in val &&
    typeof (val as { toDate: () => Date }).toDate === 'function'
  ) {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof val === 'string' && val.trim().length > 0) {
    return val;
  }
  if (typeof val === 'number') {
    return new Date(val).toISOString();
  }
  return new Date().toISOString();
}

function sanitizeAvatarUrlForCloud(url?: string): string {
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

function generateValidDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

function buildPortfolioCloudPayload(source: PortfolioData) {
  const safePersonal: PersonalInfo = {
    ...initialPortfolioData.personal,
    ...source.personal,
    name: (source.personal?.name || initialPortfolioData.personal.name).trim().slice(0, 120) || 'Md Abu Bakkar',
    title: (source.personal?.title || '').trim().slice(0, 200),
    email: (source.personal?.email || '').trim().slice(0, 254),
    location: (source.personal?.location || 'Khulna, Bangladesh').trim().slice(0, 160),
    phone: '',
  };

  return {
    personal: stripUndefined(safePersonal),
    experience: stripUndefined((source.experience || []).slice(0, 30)),
    education: stripUndefined((source.education || []).slice(0, 20)),
    certifications: stripUndefined((source.certifications || []).slice(0, 40)),
    skills: stripUndefined((source.skills || []).slice(0, 20)),
    activities: stripUndefined((source.activities || []).slice(0, 40)),
    hobbies: stripUndefined((source.hobbies || []).slice(0, 20)),
    aiConfig: stripUndefined(source.aiConfig || initialPortfolioData.aiConfig),
    theme: stripUndefined(source.theme || initialPortfolioData.theme),
    updatedAt: serverTimestamp(),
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

interface PortfolioContextType {
  data: PortfolioData;
  currentView: 'portfolio' | 'login' | 'admin';
  setCurrentView: (view: 'portfolio' | 'login' | 'admin') => void;
  isAdminAuthenticated: boolean;
  authReady: boolean;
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
  const [cloudPortfolioStatus, setCloudPortfolioStatus] = useState<'loading' | 'exists' | 'missing'>('loading');
  const hasBootstrappedRef = useRef(false);

  const [activeDashboardTab, setActiveDashboardTab] = useState<string>('overview');
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const isDarkMode = data.theme?.darkMode ?? true;

  const showNotification = useCallback((message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification((prev) => (prev?.message === message ? null : prev));
    }, 4000);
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

  // 1. Firebase Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const authorized = isAuthorizedOwner(user);
      setIsAdminAuthenticated(authorized);
      setAuthReady(true);

      if (authorized) {
        setCurrentView((prev) => (prev === 'login' ? 'admin' : prev));
      } else {
        setData((prev) => (prev.messages.length > 0 ? { ...prev, messages: [] } : prev));
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. Real-time public portfolio document (/portfolio/main)
  useEffect(() => {
    const portfolioDocRef = doc(db, 'portfolio', 'main');
    const unsubscribe = onSnapshot(
      portfolioDocRef,
      (snap) => {
        if (!snap.exists()) {
          setCloudPortfolioStatus('missing');
          return;
        }
        setCloudPortfolioStatus('exists');
        const cloud = snap.data();
        const localDarkMode = getSavedDarkModePref();

        setData((prev) => {
          const cloudPersonal = {
            ...initialPortfolioData.personal,
            ...(cloud.personal || {}),
            phone: '',
          };
          if (
            cloudPersonal.title === 'Admin, IT Officer & Technology Operations Specialist' ||
            cloudPersonal.title === 'Finance Manager, Admin & IT Operations Specialist'
          ) {
            cloudPersonal.title = initialPortfolioData.personal.title;
          }

          const rawCloudExp: ExperienceItem[] = Array.isArray(cloud.experience)
            ? cloud.experience
            : prev.experience;
          const hydratedExp = rawCloudExp.map((e) => {
            if (e.id !== 'exp-1') return e;
            const isLegacyRole =
              e.role === 'Finance Manager, Admin, IT Officer & Technology Operations';
            const missingProgression =
              !Array.isArray(e.progression) ||
              e.progression.length === 0 ||
              e.progression.every((p) => !p.summary);
            if (!isLegacyRole && !missingProgression) return e;
            return {
              ...e,
              role: isLegacyRole ? initialPortfolioData.experience[0].role : e.role,
              progression: missingProgression
                ? initialPortfolioData.experience[0].progression
                : e.progression,
            };
          });

          return {
            ...prev,
            personal: cloudPersonal,
            experience: hydratedExp,
            education: Array.isArray(cloud.education) ? cloud.education : prev.education,
            certifications: Array.isArray(cloud.certifications) ? cloud.certifications : prev.certifications,
            skills: Array.isArray(cloud.skills) ? cloud.skills : prev.skills,
            activities: mergeFeaturedSeedActivities(
              Array.isArray(cloud.activities) ? cloud.activities : prev.activities
            ),
            hobbies: Array.isArray(cloud.hobbies) ? cloud.hobbies : prev.hobbies,
            aiConfig: cloud.aiConfig ? { ...initialPortfolioData.aiConfig, ...cloud.aiConfig } : prev.aiConfig,
            theme: {
              ...initialPortfolioData.theme,
              ...(cloud.theme || {}),
              darkMode: localDarkMode,
            },
          };
        });
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, 'portfolio/main');
        } catch {
          // Structured error logged by handleFirestoreError; keep cached view intact
        }
      }
    );

    return () => unsubscribe();
  }, []);

  // 3. Real-time reviews listener (public sees approved only; owner sees all)
  useEffect(() => {
    if (!authReady) return;

    const reviewsSource = isAdminAuthenticated
      ? collection(db, 'reviews')
      : query(collection(db, 'reviews'), where('approved', '==', true));

    const unsubscribe = onSnapshot(
      reviewsSource,
      (snapshot) => {
        const fetched: ReviewItem[] = snapshot.docs
          .map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              name: typeof raw.name === 'string' ? raw.name : 'Anonymous',
              role: typeof raw.role === 'string' ? raw.role : 'Client / Colleague',
              company: typeof raw.company === 'string' ? raw.company : '',
              avatarUrl:
                typeof raw.avatarUrl === 'string' && raw.avatarUrl.trim().length > 0
                  ? raw.avatarUrl.trim()
                  : undefined,
              rating: typeof raw.rating === 'number' ? raw.rating : 5,
              comment: typeof raw.comment === 'string' ? raw.comment : '',
              approved: Boolean(raw.approved),
              createdAt: toIsoTimestamp(raw.createdAt),
            };
          })
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        if (fetched.length > 0 || cloudPortfolioStatus === 'exists' || isAdminAuthenticated) {
          setData((prev) => ({
            ...prev,
            reviews: fetched,
          }));
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'reviews');
        } catch {
          // Structured error logged by handleFirestoreError
        }
      }
    );

    return () => unsubscribe();
  }, [authReady, isAdminAuthenticated, cloudPortfolioStatus]);

  // 4. Real-time private contact messages listener (STRICTLY owner-only)
  useEffect(() => {
    if (!authReady || !isAdminAuthenticated) return;

    const unsubscribe = onSnapshot(
      collection(db, 'messages'),
      (snapshot) => {
        const fetched: ContactMessage[] = snapshot.docs
          .map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              name: typeof raw.name === 'string' ? raw.name : '',
              email: typeof raw.email === 'string' ? raw.email : '',
              subject: typeof raw.subject === 'string' ? raw.subject : '',
              message: typeof raw.message === 'string' ? raw.message : '',
              category: typeof raw.category === 'string' ? raw.category : 'General Inquiry',
              read: Boolean(raw.read),
              starred: Boolean(raw.starred),
              createdAt: toIsoTimestamp(raw.createdAt),
            };
          })
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        setData((prev) => ({
          ...prev,
          messages: fetched,
        }));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'messages');
        } catch {
          // Structured error logged by handleFirestoreError
        }
      }
    );

    return () => unsubscribe();
  }, [authReady, isAdminAuthenticated]);

  // 5. One-time cloud bootstrap when owner signs in for the first time
  useEffect(() => {
    if (!authReady || !isAdminAuthenticated || cloudPortfolioStatus !== 'missing' || hasBootstrappedRef.current) {
      return;
    }
    hasBootstrappedRef.current = true;

    const bootstrapCloudDatabase = async () => {
      try {
        await setDoc(doc(db, 'portfolio', 'main'), buildPortfolioCloudPayload(dataRef.current));
        const existingReviews = await getDocs(collection(db, 'reviews'));
        if (existingReviews.empty) {
          for (const seed of initialPortfolioData.reviews) {
            const safeSeedId = seed.id.replace(/[^a-zA-Z0-9_-]/g, '-');
            await setDoc(doc(db, 'reviews', safeSeedId), {
              name: seed.name.slice(0, 100),
              role: (seed.role || 'Client / Colleague').slice(0, 100),
              company: (seed.company || '').slice(0, 100),
              avatarUrl: sanitizeAvatarUrlForCloud(seed.avatarUrl),
              rating: Math.min(5, Math.max(1, Math.round(seed.rating || 5))),
              comment: seed.comment.slice(0, 1500),
              approved: true,
              createdAt: serverTimestamp(),
            });
          }
        }
      } catch (error) {
        hasBootstrappedRef.current = false;
        try {
          handleFirestoreError(error, OperationType.WRITE, 'portfolio/main');
        } catch {
          // Logged via handleFirestoreError
        }
      }
    };

    void bootstrapCloudDatabase();
  }, [authReady, isAdminAuthenticated, cloudPortfolioStatus]);

  // Cloud persistence helper for all owner edits
  const persistPortfolioToCloud = useCallback(
    async (nextData: PortfolioData) => {
      if (!isAuthorizedOwner(auth.currentUser)) return;
      try {
        await setDoc(doc(db, 'portfolio', 'main'), buildPortfolioCloudPayload(nextData));
      } catch (error) {
        showNotification('Could not sync changes to cloud database. Please try again.', 'error');
        try {
          handleFirestoreError(error, OperationType.WRITE, 'portfolio/main');
        } catch {
          // Structured error logged by handleFirestoreError
        }
      }
    },
    [showNotification]
  );

  const commitPortfolioChange = useCallback(
    (updater: (prev: PortfolioData) => PortfolioData) => {
      const next = updater(dataRef.current);
      dataRef.current = next;
      setData(next);
      void persistPortfolioToCloud(next);
    },
    [persistPortfolioToCloud]
  );

  // Personal Info
  const updatePersonal = (personal: Partial<PersonalInfo>) => {
    commitPortfolioChange((prev) => ({
      ...prev,
      personal: { ...prev.personal, ...personal, phone: '' },
    }));
    showNotification('Personal information saved to cloud');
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
    showNotification('Experience updated & synced');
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
    showNotification('Education updated & synced');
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
      await signOut(auth);
    } catch {
      // Ignore network sign-out error
    }
    setIsAdminAuthenticated(false);
    setCurrentView('portfolio');
    setData((prev) => ({ ...prev, messages: [] }));
    showNotification('Signed out cleanly', 'info');
  };

  // Contact messages (Firestore /messages/{messageId})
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

    const messageId = generateValidDocId('msg');
    const path = `messages/${messageId}`;

    try {
      await setDoc(doc(db, 'messages', messageId), {
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
        category: cleanCategory,
        read: false,
        starred: false,
        createdAt: serverTimestamp(),
      });
      showNotification('Thank you! Your message has been sent successfully.');
      return true;
    } catch (error) {
      showNotification('Could not send message right now. Please try again.', 'error');
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        // Structured error logged
      }
      return false;
    }
  };

  const markMessageRead = (id: string, read: boolean) => {
    if (!isAdminAuthenticated) return;
    setData((prev) => ({
      ...prev,
      messages: (prev.messages || []).map((m) => (m.id === id ? { ...m, read } : m)),
    }));
    void updateDoc(doc(db, 'messages', id), { read }).catch((error) => {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `messages/${id}`);
      } catch {
        // Logged via handleFirestoreError
      }
    });
  };

  const toggleStarMessage = (id: string) => {
    if (!isAdminAuthenticated) return;
    const current = (dataRef.current.messages || []).find((m) => m.id === id);
    const nextStarred = !current?.starred;
    setData((prev) => ({
      ...prev,
      messages: (prev.messages || []).map((m) => (m.id === id ? { ...m, starred: nextStarred } : m)),
    }));
    void updateDoc(doc(db, 'messages', id), { starred: nextStarred }).catch((error) => {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `messages/${id}`);
      } catch {
        // Logged via handleFirestoreError
      }
    });
  };

  const deleteMessage = (id: string) => {
    if (!isAdminAuthenticated) return;
    setData((prev) => ({
      ...prev,
      messages: (prev.messages || []).filter((m) => m.id !== id),
    }));
    void deleteDoc(doc(db, 'messages', id)).catch((error) => {
      try {
        handleFirestoreError(error, OperationType.DELETE, `messages/${id}`);
      } catch {
        // Logged via handleFirestoreError
      }
    });
    showNotification('Message deleted', 'info');
  };

  // Visitor Reviews (Firestore /reviews/{reviewId})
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
    const safeAvatarUrl = sanitizeAvatarUrlForCloud(review.avatarUrl);

    if (!cleanName) {
      return { success: false, error: 'Please enter your name.' };
    }
    if (cleanComment.length < 10) {
      return { success: false, error: 'Please write at least 10 characters in your review.' };
    }

    const reviewId = generateValidDocId('rev');
    const path = `reviews/${reviewId}`;

    try {
      await setDoc(doc(db, 'reviews', reviewId), {
        name: cleanName,
        role: cleanRole,
        company: cleanCompany,
        avatarUrl: safeAvatarUrl,
        rating: safeRating,
        comment: cleanComment,
        approved: false,
        createdAt: serverTimestamp(),
      });
      showNotification('Thank you! Your review has been submitted for approval.');
      return { success: true };
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        // Structured error logged
      }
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
      await updateDoc(doc(db, 'reviews', id), { approved });
      showNotification(
        approved ? 'Review approved & published to your profile' : 'Review hidden from public profile',
        approved ? 'success' : 'info'
      );
    } catch (error) {
      showNotification('Failed to update review approval status.', 'error');
      try {
        handleFirestoreError(error, OperationType.UPDATE, `reviews/${id}`);
      } catch {
        // Logged via handleFirestoreError
      }
    }
  };

  const deleteReview = async (id: string) => {
    if (!isAdminAuthenticated) return;
    setData((prev) => ({
      ...prev,
      reviews: (prev.reviews || []).filter((r) => r.id !== id),
    }));
    try {
      await deleteDoc(doc(db, 'reviews', id));
      showNotification('Review deleted', 'info');
    } catch (error) {
      showNotification('Failed to delete review.', 'error');
      try {
        handleFirestoreError(error, OperationType.DELETE, `reviews/${id}`);
      } catch {
        // Logged via handleFirestoreError
      }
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
      void persistPortfolioToCloud(next);
      showNotification('Portfolio reset to default & synced to cloud', 'info');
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
      void persistPortfolioToCloud(next);
      showNotification('Portfolio restored & synced to cloud!');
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
    void persistPortfolioToCloud(next);
    showNotification('Portfolio restored & synced to cloud!');
  };

  return (
    <PortfolioContext.Provider
      value={{
        data,
        currentView,
        setCurrentView,
        isAdminAuthenticated,
        authReady,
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
