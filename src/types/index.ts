export interface TraumaProfile {
  id?: number;
  createdAt: string;
  updatedAt: string;
  phase1: Phase1Data;
  phase2: Phase2Data;
  phase3: Phase3Data;
  completed: boolean;
}

export interface Phase1Data {
  childhoodSafety: number;
  emotionalNeglect: number;
  physicalSafety: number;
  sexualBoundaries: number;
  emotionalAbuse: number;
  witnessedViolence: number;
  parentalSubstance: number;
  parentalMentalHealth: number;
  parentalIncarceration: number;
  parentalSeparation: number;
  aceScore?: number;
}

export interface Phase2Data {
  bodySymptoms: string[];
  emotionalPatterns: string[];
  relationshipPatterns: string[];
  copingStrategies: string[];
  triggers: string[];
  safetyBehaviors: string[];
}

export interface Phase3Data {
  careerValues: string[];
  selectedJobs: CareerMatch[];
  strengths: string[];
  growthAreas: string[];
}

export interface CareerMatch {
  title: string;
  category: string;
  alignment: number;
  description: string;
}

export interface Exercise {
  id: string;
  number: number;
  title: string;
  description: string;
  category: 'awareness' | 'processing' | 'integration' | 'growth';
  tier: 'free' | 'workbook';
  instructions: string[];
  prompts: string[];
  templateFields?: TemplateField[];
}

export interface TemplateField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'rating' | 'checklist';
  options?: string[];
  placeholder?: string;
}

export interface ExerciseEntry {
  id?: number;
  exerciseId: string;
  exerciseNumber: number;
  createdAt: string;
  updatedAt: string;
  responses: Record<string, any>;
  reflections: string;
  aiReflection?: string;
  rating?: number;
  completed: boolean;
}

export interface ChatMessage {
  id?: number;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  model?: string;
}

export interface HealingPlan {
  id?: number;
  createdAt: string;
  updatedAt: string;
  month1: PlanMonth;
  month2: PlanMonth;
  month3: PlanMonth;
  goals: string[];
  notes: string;
}

export interface PlanMonth {
  focus: string;
  exercises: string[];
  dailyPractices: string[];
  weeklyGoals: string[];
  milestones: string[];
}

export interface FeedbackEntry {
  id?: number;
  timestamp: string;
  page: string;
  rating: number;
  comment: string;
  exerciseNumber?: number;
}

export interface AppSettings {
  id?: number;
  accessCode: string;
  tier: 'free' | 'workbook';
  onboardingComplete: boolean;
  lastVisited: string;
  theme: 'light';
}

export interface UsageMetric {
  id?: number;
  event: string;
  page: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export type TabId = 'discover' | 'exercises' | 'chat' | 'plan' | 'data' | 'about' | 'admin';
