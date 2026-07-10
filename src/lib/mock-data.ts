import type {
  AiInsight,
  CallInsight,
  Coach,
  Company,
  DailyQuest,
  JournalEntry,
  LeaderboardEntry,
  Manager,
  Seller,
  Team,
  TeamBusinessMetrics,
  TrainingModule,
} from "./types";
import { calcProjectedRevenue } from "./utils";

export const CURRENT_SELLER_ID = "seller-1";
export const CURRENT_COACH_ID = "coach-1";
export const CURRENT_MANAGER_ID = "manager-1";

export const companies: Company[] = [
  {
    id: "company-1",
    name: "TechCorp AB",
    logo: "TC",
    brandColor: "#5856d6",
    industry: "SaaS / Tech",
    avgDealValue: 285_000,
    closeRate: 22,
    salesCycleDays: 45,
    contactName: "Henrik Svensson",
    contactRole: "VD & Säljchef",
    employees: 85,
    annualRevenue: 42_000_000,
  },
  {
    id: "company-2",
    name: "FinanceFlow",
    logo: "FF",
    brandColor: "#0071e3",
    industry: "Fintech",
    avgDealValue: 520_000,
    closeRate: 15,
    salesCycleDays: 90,
    contactName: "Maria Lindberg",
    contactRole: "Säljchef",
    employees: 120,
    annualRevenue: 78_000_000,
  },
];

export const coach: Coach = {
  id: "coach-1",
  name: "Anna Lindqvist",
  email: "anna@adviserpartner.se",
  avatar: "AL",
  teamIds: ["team-1", "team-2"],
};

export const managers: Manager[] = [
  {
    id: "manager-1",
    name: "Henrik Svensson",
    role: "VD & Säljchef",
    companyId: "company-1",
    avatar: "HS",
  },
  {
    id: "manager-2",
    name: "Maria Lindberg",
    role: "Säljchef",
    companyId: "company-2",
    avatar: "ML",
  },
];

export const teams: Team[] = [
  {
    id: "team-1",
    name: "Nordic Sales Team",
    companyId: "company-1",
    coachId: "coach-1",
    sellerIds: ["seller-1", "seller-2", "seller-3", "seller-4"],
    program: "Strategic Selling Mastery",
    startDate: "2026-05-15",
    avgProgress: 68,
    activeStreak: 12,
    pipelineValue: 4_200_000,
    activeDeals: 18,
  },
  {
    id: "team-2",
    name: "Enterprise Squad",
    companyId: "company-2",
    coachId: "coach-1",
    sellerIds: ["seller-5", "seller-6"],
    program: "Enterprise Discovery",
    startDate: "2026-06-01",
    avgProgress: 45,
    activeStreak: 5,
    pipelineValue: 2_600_000,
    activeDeals: 7,
  },
];

export const sellers: Seller[] = [
  {
    id: "seller-1",
    name: "Erik Johansson",
    email: "erik@techcorp.se",
    teamId: "team-1",
    avatar: "EJ",
    level: 7,
    xp: 2340,
    xpToNextLevel: 3000,
    coins: 1240,
    streak: 14,
    badges: [
      { id: "b1", name: "Cold Call King", icon: "CC", earnedAt: "2026-06-20" },
      { id: "b2", name: "Streak Master", icon: "SM", earnedAt: "2026-07-01" },
      { id: "b3", name: "Closer", icon: "CL" },
    ],
    weeklyGoal: 5,
    weeklyProgress: 4,
    callsThisWeek: 47,
    meetingsBooked: 8,
    conversionRate: 17,
    dealsClosed: 3,
    rank: 1,
    lastActive: "2026-07-09",
    bonusEligible: true,
  },
  {
    id: "seller-2",
    name: "Sara Nilsson",
    email: "sara@techcorp.se",
    teamId: "team-1",
    avatar: "SN",
    level: 6,
    xp: 1890,
    xpToNextLevel: 2500,
    coins: 980,
    streak: 8,
    badges: [
      { id: "b4", name: "Discovery Pro", icon: "DP", earnedAt: "2026-06-28" },
    ],
    weeklyGoal: 5,
    weeklyProgress: 3,
    callsThisWeek: 38,
    meetingsBooked: 6,
    conversionRate: 16,
    dealsClosed: 2,
    rank: 2,
    lastActive: "2026-07-09",
    bonusEligible: true,
  },
  {
    id: "seller-3",
    name: "Marcus Berg",
    email: "marcus@techcorp.se",
    teamId: "team-1",
    avatar: "MB",
    level: 5,
    xp: 1200,
    xpToNextLevel: 2000,
    coins: 420,
    streak: 3,
    badges: [],
    weeklyGoal: 5,
    weeklyProgress: 2,
    callsThisWeek: 22,
    meetingsBooked: 3,
    conversionRate: 14,
    dealsClosed: 1,
    rank: 4,
    lastActive: "2026-07-08",
    bonusEligible: false,
  },
  {
    id: "seller-4",
    name: "Lisa Andersson",
    email: "lisa@techcorp.se",
    teamId: "team-1",
    avatar: "LA",
    level: 6,
    xp: 1650,
    xpToNextLevel: 2500,
    coins: 870,
    streak: 11,
    badges: [
      { id: "b5", name: "Team Player", icon: "TP", earnedAt: "2026-07-05" },
    ],
    weeklyGoal: 5,
    weeklyProgress: 5,
    callsThisWeek: 41,
    meetingsBooked: 7,
    conversionRate: 17,
    dealsClosed: 2,
    rank: 3,
    lastActive: "2026-07-09",
    bonusEligible: true,
  },
  {
    id: "seller-5",
    name: "Johan Ek",
    email: "johan@financeflow.se",
    teamId: "team-2",
    avatar: "JE",
    level: 4,
    xp: 890,
    xpToNextLevel: 1500,
    coins: 310,
    streak: 5,
    badges: [],
    weeklyGoal: 4,
    weeklyProgress: 2,
    callsThisWeek: 19,
    meetingsBooked: 2,
    conversionRate: 11,
    dealsClosed: 0,
    rank: 5,
    lastActive: "2026-07-07",
    bonusEligible: false,
  },
  {
    id: "seller-6",
    name: "Emma Holm",
    email: "emma@financeflow.se",
    teamId: "team-2",
    avatar: "EH",
    level: 3,
    xp: 520,
    xpToNextLevel: 1000,
    coins: 180,
    streak: 2,
    badges: [],
    weeklyGoal: 4,
    weeklyProgress: 1,
    callsThisWeek: 12,
    meetingsBooked: 1,
    conversionRate: 8,
    dealsClosed: 0,
    rank: 6,
    lastActive: "2026-07-06",
    bonusEligible: false,
  },
];

export const dailyQuests: DailyQuest[] = [
  {
    id: "q1",
    sellerId: "seller-1",
    title: "Ring 10 samtal",
    description: "Genomför minst 10 samtal idag",
    xpReward: 50,
    coinReward: 25,
    progress: 7,
    target: 10,
    completed: false,
    type: "calls",
  },
  {
    id: "q2",
    sellerId: "seller-1",
    title: "Avsluta ett träningspass",
    description: "Slutför modul 3 i träningen",
    xpReward: 75,
    coinReward: 40,
    progress: 0,
    target: 1,
    completed: false,
    type: "training",
  },
  {
    id: "q3",
    sellerId: "seller-1",
    title: "Dokumentera en win",
    description: "Skriv en dagboksanteckning om dagens bästa samtal",
    xpReward: 30,
    coinReward: 15,
    progress: 1,
    target: 1,
    completed: true,
    type: "journal",
  },
];

export const trainingModules: TrainingModule[] = [
  {
    id: "t1",
    title: "Öppningsfrasen som funkar",
    description: "Träna på att fånga uppmärksamhet de första 10 sekunderna.",
    category: "discovery",
    xpReward: 50,
    durationMinutes: 5,
    completed: true,
    progress: 100,
    locked: false,
  },
  {
    id: "t2",
    title: "Behovsanalys med SPIN",
    description: "Ställ rätt frågor för att avslöja verkliga behov.",
    category: "discovery",
    xpReward: 75,
    durationMinutes: 8,
    completed: true,
    progress: 100,
    locked: false,
  },
  {
    id: "t3",
    title: "Hantera 'vi har redan en leverantör'",
    description: "Öva på invändningar kring befintliga avtal.",
    category: "objection",
    xpReward: 60,
    durationMinutes: 6,
    completed: false,
    progress: 60,
    locked: false,
  },
  {
    id: "t4",
    title: "Trial close-tekniker",
    description: "Testa köpintresse innan du går till avslut.",
    category: "closing",
    xpReward: 80,
    durationMinutes: 7,
    completed: false,
    progress: 0,
    locked: false,
  },
  {
    id: "t5",
    title: "Pipeline-hygien",
    description: "Håll din pipeline ren och realistisk.",
    category: "pipeline",
    xpReward: 40,
    durationMinutes: 4,
    completed: false,
    progress: 0,
    locked: true,
  },
  {
    id: "t6",
    title: "Motståndskraft efter nej",
    description: "Bygg mental styrka och lär av varje samtal.",
    category: "mindset",
    xpReward: 45,
    durationMinutes: 5,
    completed: false,
    progress: 0,
    locked: true,
  },
];

export const journalEntries: JournalEntry[] = [
  {
    id: "j1",
    sellerId: "seller-1",
    date: "2026-07-09",
    type: "win",
    title: "Bokade demo med CFO",
    content:
      "Använde SPIN-frågorna från modul 2. CFO:n öppnade upp om deras nuvarande problem med rapportering.",
    sharedWithTeam: true,
    sharedWithCoach: true,
  },
  {
    id: "j2",
    sellerId: "seller-1",
    date: "2026-07-08",
    type: "lesson",
    title: "Glömde trial close",
    content:
      "Bra samtal men gick direkt till avslut. Nästa gång: testa intresse med en trial close först.",
    sharedWithTeam: false,
    sharedWithCoach: true,
  },
  {
    id: "j3",
    sellerId: "seller-2",
    date: "2026-07-09",
    type: "win",
    title: "3 möten bokade på en dag",
    content: "Nytt personbästa! Fokuserade på korta, tydliga öppningar.",
    sharedWithTeam: true,
    sharedWithCoach: true,
  },
  {
    id: "j4",
    sellerId: "seller-1",
    date: "2026-07-07",
    type: "goal",
    title: "Veckomål: 5 kvalificerade möten",
    content: "Siktar på 5 möten denna vecka. Fokus på enterprise-segmentet.",
    sharedWithTeam: true,
    sharedWithCoach: false,
  },
];

export const callInsights: CallInsight[] = [
  {
    id: "c1",
    sellerId: "seller-1",
    date: "2026-07-09",
    duration: 342,
    score: 82,
    strengths: ["Tydlig öppning", "Bra aktiv lyssning", "Naturlig övergång till behov"],
    improvements: ["Ställ fler fördjupande frågor", "Använd trial close"],
    aiSummary:
      "Erik visar stark grund i discovery-fasen. AI rekommenderar att öva på fördjupande SPIN-frågor och avsluta med trial close.",
  },
  {
    id: "c2",
    sellerId: "seller-3",
    date: "2026-07-08",
    duration: 198,
    score: 58,
    strengths: ["Professionell ton"],
    improvements: [
      "Undvik att prata för mycket om produkt",
      "Ställ öppna frågor",
      "Hantera tystnad bättre",
    ],
    aiSummary:
      "Marcus tenderar att pitcha för tidigt. Rekommenderar modul 'Behovsanalys med SPIN' och rollspel med invändningar.",
  },
];

export const aiInsights: AiInsight[] = [
  {
    id: "ai1",
    teamId: "team-1",
    type: "alert",
    title: "Marcus tappar momentum",
    description:
      "3 dagars inaktivitet och sjunkande samtalsvolym. Beräknad förlust: 171 tkr/mån baserat på hans snitt.",
    action: "Skicka uppmuntran eller boka 1:1",
    sellerId: "seller-3",
  },
  {
    id: "ai2",
    teamId: "team-1",
    type: "opportunity",
    title: "Erik redo för avancerad träning",
    description:
      "Konsekvent hög aktivitet och 82% AI-score. Hans avslutsfrekvens (22%) ligger över teamsnittet.",
    action: "Lås upp modul 4–6",
    sellerId: "seller-1",
  },
  {
    id: "ai3",
    teamId: "team-1",
    type: "success",
    title: "Teamet slår veckomål",
    description:
      "80% av säljarna har nått sina träningsmål. Beräknad ökad omsättning: +380 tkr denna månad.",
  },
];

export function getCompany(id: string) {
  return companies.find((c) => c.id === id);
}

export function getManager(id: string) {
  return managers.find((m) => m.id === id);
}

export function getSeller(id: string) {
  return sellers.find((s) => s.id === id);
}

export function getTeam(id: string) {
  return teams.find((t) => t.id === id);
}

export function getTeamSellers(teamId: string) {
  return sellers.filter((s) => s.teamId === teamId);
}

export function getTeamBusinessMetrics(teamId: string): TeamBusinessMetrics | null {
  const team = getTeam(teamId);
  if (!team) return null;
  const company = getCompany(team.companyId);
  if (!company) return null;

  const teamSellers = getTeamSellers(teamId);
  const meetingsThisWeek = teamSellers.reduce((a, s) => a + s.meetingsBooked, 0);
  const projectedMonthly = calcProjectedRevenue(
    meetingsThisWeek * 4,
    company.closeRate,
    company.avgDealValue
  );
  const projectedQuarterly = projectedMonthly * 3;

  return {
    avgDealValue: company.avgDealValue,
    closeRate: company.closeRate,
    meetingsThisWeek,
    projectedMonthlyRevenue: projectedMonthly,
    projectedQuarterlyRevenue: projectedQuarterly,
    pipelineValue: team.pipelineValue,
    activeDeals: team.activeDeals,
    revenuePerSeller: Math.round(projectedMonthly / teamSellers.length),
    trainingROI: Math.round((projectedMonthly / 45_000) * 100),
  };
}

export function getLeaderboard(teamId: string): LeaderboardEntry[] {
  return getTeamSellers(teamId)
    .sort((a, b) => b.xp - a.xp)
    .map((s, i) => ({
      rank: i + 1,
      sellerId: s.id,
      name: s.name,
      avatar: s.avatar,
      xp: s.xp,
      streak: s.streak,
      weeklyProgress: s.weeklyProgress,
      isCurrentUser: s.id === CURRENT_SELLER_ID,
    }));
}

export function getSellerJournal(sellerId: string) {
  return journalEntries.filter((j) => j.sellerId === sellerId);
}

export function getTeamJournal(teamId: string) {
  const teamSellerIds = getTeamSellers(teamId).map((s) => s.id);
  return journalEntries
    .filter((j) => teamSellerIds.includes(j.sellerId) && j.sharedWithTeam)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getSellerCallInsights(sellerId: string) {
  return callInsights.filter((c) => c.sellerId === sellerId);
}

export function getTeamAiInsights(teamId: string) {
  return aiInsights.filter((i) => i.teamId === teamId);
}

export function getSellerQuests(sellerId: string) {
  return dailyQuests.filter((q) => q.sellerId === sellerId);
}

export function getCompanyTeams(companyId: string) {
  return teams.filter((t) => t.companyId === companyId);
}

export function getCompanySellers(companyId: string) {
  const companyTeamIds = getCompanyTeams(companyId).map((t) => t.id);
  return sellers.filter((s) => companyTeamIds.includes(s.teamId));
}
