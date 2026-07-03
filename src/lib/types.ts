export interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; pages: number };
}

export interface Experience {
  company: string;
  role: string;
  location?: string;
  start: string;
  end?: string;
  current: boolean;
  summary?: string;
  highlights: string[];
}

export interface Education {
  school: string;
  degree: string;
  start?: string;
  end?: string;
}

export interface Certification {
  name: string;
  issuer: string;
  year?: string;
  url?: string;
}

export interface Profile {
  displayName: string;
  headline?: string;
  bio?: string;
  avatarUrl?: string;
  resumeUrl?: string;
  location?: string;
  skills: string[];
  socials: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    website?: string;
    email?: string;
  };
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  availableForHire: boolean;
}

export interface Project {
  _id: string;
  title: string;
  description: string;
  image?: string;
  type: "frontend" | "backend" | "fullstack" | "devops" | "mobile";
  stack: string[];
  codeUrl?: string;
  liveUrl?: string;
  featured: boolean;
  order: number;
}

export interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  coverImage?: string;
  tags: string[];
  publishedAt?: string;
}
