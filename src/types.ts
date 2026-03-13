export interface Program {
  id: number;
  name: string;
  university: string;
  description: string;
  series_compatible: string[];
  key_subjects: Record<string, number>;
  difficulty: string;
  career_paths: string;
  success_rate: number;
  trait?: "analytical" | "creative" | "social" | "technical";
}

export interface Recommendation {
  id: number;
  name: string;
  university: string;
  universityId?: number;
  compatibilityScore: number;
  explanation: string;
  success_rate?: number;
  difficulty?: string;
  career_paths?: string;
  scoreBreakdown?: Record<string, number>;
  trait?: "analytical" | "creative" | "social" | "technical";
  successPrediction?: string;
  salaryPotential?: string;
  internationalProspects?: boolean;
}

export interface AnalysisResult {
  analysis: {
    dominantSubjects: string[];
    skills: Record<string, number>;
    profileSummary: string;
  };
  recommendations: Recommendation[];
  strategicAdvice: string;
}

export interface UserGrades {
  Maths?: number;
  SVT?: number;
  PC?: number;
  Français?: number;
  Philosophie?: number;
  Anglais?: number;
  [key: string]: number | undefined;
}

export interface AnalysisData {
  firstName: string;
  lastName: string;
  bacSeries: string;
  gpa: number;
  grades: UserGrades;
  email?: string;
  year: number;
  region: string;
  gender: "M" | "F" | "";
}

export interface PsychotechResult {
  analytical: number;
  creative: number;
  social: number;
  technical: number;
}

export interface University {
  id: number;
  name: string;
  acronym: string;
  description: string;
  location: string;
  faculties: string[];
  admission_requirements: string[];
  website: string;
  logo_url: string;
  programs?: Program[];
}
