export interface Experience {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface Education {
  institution: string;
  degree: string;
  graduationYear: string;
}

export interface Project {
  title: string;
  link: string;
  description: string;
  technologies: string;
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
  description?: string;
}

export interface SocialLink {
  platform: string;
  url: string;
}

export interface CustomSection {
  id: string;
  title: string;
  content: string;
}

export interface SectionStyle {
  fontSize?: number;
  color?: string;
  fontFamily?: string;
}

export interface ResumeConfig {
  fontFamily: string;
  fontSize: number;
  primaryColor: string;
  multiPage: boolean;
  personalInfoOrder?: string[];
  personalInfoHorizontal?: boolean;
}

export interface ResumeData {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  github?: string;
  summary: string;
  photoUrl: string | null;
  config: ResumeConfig;
  sectionStyles: { [key: string]: SectionStyle };
  experience: Experience[];
  education: Education[];
  skills: string;
  projects: Project[];
  certifications: Certification[];
  socialLinks: SocialLink[];
  customSections: CustomSection[];
}
