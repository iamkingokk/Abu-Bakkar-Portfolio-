export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  iconName: string;
  handle?: string;
}

export interface QuickStat {
  id: string;
  label: string;
  value: string;
  suffix?: string;
  description?: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  proficiency: 'Native' | 'Fluent' | 'Professional' | 'Conversational' | 'Basic';
}

export interface PersonalInfo {
  name: string;
  title: string;
  tagline: string;
  bio: string;
  detailedAbout: string;
  avatarUrl: string;
  bannerUrl?: string;
  email: string;
  phone: string;
  location: string;
  status: string;
  availableForHire: boolean;
  resumeUrl: string;
  meetingUrl?: string;
  socials: SocialLink[];
  quickStats: QuickStat[];
  languages: LanguageItem[];
}

export interface RoleProgressionStep {
  title: string;
  stage?: string;
  summary?: string;
  current?: boolean;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Remote' | 'Freelance' | 'Internship';
  startDate: string;
  endDate: string;
  current: boolean;
  location: string;
  description: string;
  highlights: string[];
  technologies: string[];
  companyUrl?: string;
  progression?: RoleProgressionStep[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  current: boolean;
  grade?: string;
  highlights: string[];
  location?: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialUrl?: string;
  credentialId?: string;
}

export interface SkillItem {
  id: string;
  name: string;
  level: number; // 0 to 100
  levelLabel?: 'Expert' | 'Advanced' | 'Intermediate' | 'Proficient';
  featured?: boolean;
  yearsOfExperience?: number;
}

export interface SkillCategory {
  id: string;
  category: string;
  skills: SkillItem[];
}

export interface ProjectScreenshot {
  title: string;
  caption?: string;
  url: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  subtitle?: string;
  role: string;
  organization: string;
  period: string;
  category: 'Project' | 'Extracurricular' | 'Leadership' | 'Hackathon' | 'Volunteering' | 'Open Source';
  categoryLabel?: string;
  description: string;
  highlights?: string[];
  image?: string;
  gallery?: ProjectScreenshot[];
  tags: string[];
  demoUrl?: string;
  githubUrl?: string;
  showCaseStudyAction?: boolean;
  featured: boolean;
  metrics?: string;
}

export interface HobbyItem {
  id: string;
  name: string;
  iconName: string;
  description: string;
  details: string;
  tags: string[];
  accentColor?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  category: string;
  createdAt: string;
  read: boolean;
  starred: boolean;
}

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  company: string;
  avatarUrl?: string;
  rating: number;
  comment: string;
  approved: boolean;
  createdAt: string;
}

export interface AiConfig {
  botName: string;
  welcomeMessage: string;
  tone: 'friendly' | 'professional' | 'enthusiastic' | 'concise';
  customInstructions: string;
  suggestedQuestions: string[];
}

export interface PortfolioTheme {
  primaryHue: 'indigo' | 'emerald' | 'amber' | 'cyan' | 'rose' | 'violet' | 'slate';
  darkMode: boolean;
}

export interface PortfolioData {
  personal: PersonalInfo;
  experience: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  skills: SkillCategory[];
  activities: ActivityItem[];
  hobbies: HobbyItem[];
  aiConfig: AiConfig;
  theme: PortfolioTheme;
  messages: ContactMessage[];
  reviews: ReviewItem[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}
