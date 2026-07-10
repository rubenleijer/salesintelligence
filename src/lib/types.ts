export type Role = "coach" | "seller" | "manager";

export interface Badge {
  id: string;
  name: string;
  icon: string;
  earnedAt?: string;
}

export interface Company {
  id: string;
  name: string;
  logo: string;
  brandColor: string;
  industry: string;
  avgDealValue: number;
  closeRate: number;
  salesCycleDays: number;
  contactName: string;
  contactRole: string;
  employees: number;
  annualRevenue: number;
}

export interface DailyQuest {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  xpReward: number;
  coinReward: number;
  progress: number;
  target: number;
  completed: boolean;
  type: "calls" | "training" | "journal" | "meetings";
}

export interface TrainingModule {
  id: string;
  title: string;
  description: string;
  category: "discovery" | "objection" | "closing" | "pipeline" | "mindset";
  xpReward: number;
  durationMinutes: number;
  completed: boolean;
  progress: number;
  locked: boolean;
}

export interface JournalEntry {
  id: string;
  sellerId: string;
  date: string;
  type: "win" | "lesson" | "goal" | "call";
  title: string;
  content: string;
  sharedWithTeam: boolean;
  sharedWithCoach: boolean;
}

export interface CallInsight {
  id: string;
  sellerId: string;
  date: string;
  duration: number;
  score: number;
  strengths: string[];
  improvements: string[];
  aiSummary: string;
}

export interface Seller {
  id: string;
  name: string;
  email: string;
  teamId: string;
  avatar: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  coins: number;
  streak: number;
  badges: Badge[];
  weeklyGoal: number;
  weeklyProgress: number;
  callsThisWeek: number;
  meetingsBooked: number;
  conversionRate: number;
  dealsClosed: number;
  rank: number;
  lastActive: string;
  bonusEligible: boolean;
}

export interface Team {
  id: string;
  name: string;
  companyId: string;
  coachId: string;
  sellerIds: string[];
  program: string;
  startDate: string;
  avgProgress: number;
  activeStreak: number;
  pipelineValue: number;
  activeDeals: number;
}

export interface Coach {
  id: string;
  name: string;
  email: string;
  avatar: string;
  teamIds: string[];
}

export interface Manager {
  id: string;
  name: string;
  role: string;
  companyId: string;
  avatar: string;
}

export interface LeaderboardEntry {
  rank: number;
  sellerId: string;
  name: string;
  avatar: string;
  xp: number;
  streak: number;
  weeklyProgress: number;
  isCurrentUser?: boolean;
}

export interface AiInsight {
  id: string;
  teamId: string;
  type: "alert" | "opportunity" | "success";
  title: string;
  description: string;
  action?: string;
  sellerId?: string;
}

export interface TeamBusinessMetrics {
  avgDealValue: number;
  closeRate: number;
  meetingsThisWeek: number;
  projectedMonthlyRevenue: number;
  projectedQuarterlyRevenue: number;
  pipelineValue: number;
  activeDeals: number;
  revenuePerSeller: number;
  trainingROI: number;
}
