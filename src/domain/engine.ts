import {
  type DifficultyReward,
  type DimensionMetadata,
  type DimensionScores,
  type LifeStageId,
  type LifeStageProfile,
  type NewQuestInput,
  type PlayerState,
  type Quest,
  type QuestDifficulty,
  type WheelDimension,
  WHEEL_DIMENSIONS,
} from './types';

export const XP_PER_LEVEL = 100;
export const MIN_SCORE = 0;
export const MAX_SCORE = 100;

export const DIFFICULTY_REWARDS: Record<QuestDifficulty, DifficultyReward> = {
  easy: { xp: 15, scoreDelta: 4, label: 'Easy' },
  medium: { xp: 30, scoreDelta: 8, label: 'Medium' },
  hard: { xp: 50, scoreDelta: 12, label: 'Hard' },
};

export const DIMENSION_METADATA: Record<WheelDimension, DimensionMetadata> = {
  Health: {
    id: 'Health',
    shortLabel: 'Health',
    color: '#16a34a',
    description: 'Sleep, nutrition, strength, energy, and preventive care.',
  },
  Finance: {
    id: 'Finance',
    shortLabel: 'Finance',
    color: '#ca8a04',
    description: 'Savings, budgeting, debt reduction, and financial resilience.',
  },
  Career: {
    id: 'Career',
    shortLabel: 'Career',
    color: '#2563eb',
    description: 'Craft mastery, meaningful work, and professional momentum.',
  },
  Relationships: {
    id: 'Relationships',
    shortLabel: 'Relations',
    color: '#db2777',
    description: 'Family, friendships, mentorship, and trusted connections.',
  },
  'Personal Growth': {
    id: 'Personal Growth',
    shortLabel: 'Growth',
    color: '#7c3aed',
    description: 'Learning, curiosity, reflection, and deliberate skill building.',
  },
  Recreation: {
    id: 'Recreation',
    shortLabel: 'Recreation',
    color: '#ea580c',
    description: 'Play, hobbies, rest, creativity, and joyful recharging.',
  },
  Environment: {
    id: 'Environment',
    shortLabel: 'Environ.',
    color: '#0d9488',
    description: 'Workspace ergonomics, home order, nature, and daily surroundings.',
  },
  Contribution: {
    id: 'Contribution',
    shortLabel: 'Contrib.',
    color: '#4f46e5',
    description: 'Community impact, mentoring, volunteering, and stewardship.',
  },
};

export const LIFE_STAGE_PROFILES: Record<LifeStageId, LifeStageProfile> = {
  student: {
    id: 'student',
    label: 'Student',
    summary: 'Prioritizing learning foundations, personal growth, friendships, and sustainable health.',
    focusAreas: ['Personal Growth', 'Career', 'Relationships'],
    targetScores: {
      Health: 75,
      Finance: 55,
      Career: 75,
      Relationships: 80,
      'Personal Growth': 90,
      Recreation: 70,
      Environment: 65,
      Contribution: 60,
    },
  },
  'early-career': {
    id: 'early-career',
    label: 'Early Career',
    summary: 'Building career momentum, financial footing, and durable learning habits.',
    focusAreas: ['Career', 'Finance', 'Personal Growth'],
    targetScores: {
      Health: 75,
      Finance: 80,
      Career: 88,
      Relationships: 72,
      'Personal Growth': 82,
      Recreation: 68,
      Environment: 70,
      Contribution: 60,
    },
  },
  'family-parenting': {
    id: 'family-parenting',
    label: 'Family & Parenting',
    summary: 'Anchoring family bonds, a calm home environment, financial stability, and health.',
    focusAreas: ['Relationships', 'Environment', 'Finance'],
    targetScores: {
      Health: 80,
      Finance: 85,
      Career: 72,
      Relationships: 92,
      'Personal Growth': 65,
      Recreation: 68,
      Environment: 85,
      Contribution: 70,
    },
  },
  'career-transition': {
    id: 'career-transition',
    label: 'Career Transition',
    summary: 'Investing heavily in reskilling, strategic networking, and financial runway.',
    focusAreas: ['Personal Growth', 'Career', 'Finance'],
    targetScores: {
      Health: 78,
      Finance: 82,
      Career: 85,
      Relationships: 76,
      'Personal Growth': 90,
      Recreation: 62,
      Environment: 72,
      Contribution: 65,
    },
  },
  consolidation: {
    id: 'consolidation',
    label: 'Consolidation',
    summary: 'Deepening health longevity, community contribution, recreation, and lasting relationships.',
    focusAreas: ['Contribution', 'Health', 'Relationships'],
    targetScores: {
      Health: 88,
      Finance: 82,
      Career: 68,
      Relationships: 88,
      'Personal Growth': 75,
      Recreation: 82,
      Environment: 82,
      Contribution: 90,
    },
  },
};

export function clampScore(score: number): number {
  if (!Number.isFinite(score)) {
    return MIN_SCORE;
  }
  return Math.max(MIN_SCORE, Math.min(MAX_SCORE, Math.round(score)));
}

export function calculateLevel(totalXp: number): number {
  const safeXp = Math.max(0, Math.floor(Number.isFinite(totalXp) ? totalXp : 0));
  return Math.floor(safeXp / XP_PER_LEVEL) + 1;
}

export function calculateXpProgress(totalXp: number): {
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressPercent: number;
} {
  const safeXp = Math.max(0, Math.floor(Number.isFinite(totalXp) ? totalXp : 0));
  const level = calculateLevel(safeXp);
  const xpIntoLevel = safeXp % XP_PER_LEVEL;
  return {
    level,
    xpIntoLevel,
    xpForNextLevel: XP_PER_LEVEL,
    progressPercent: Math.round((xpIntoLevel / XP_PER_LEVEL) * 100),
  };
}

export function getLifeStageProfile(stageId: LifeStageId): LifeStageProfile {
  return LIFE_STAGE_PROFILES[stageId];
}

export function calculateAverageScore(scores: DimensionScores): number {
  const total = WHEEL_DIMENSIONS.reduce((sum, dim) => sum + scores[dim], 0);
  return Math.round(total / WHEEL_DIMENSIONS.length);
}

export function createQuestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `q-${crypto.randomUUID()}`;
  }
  return `q-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function addQuest(
  state: PlayerState,
  input: NewQuestInput,
  nowIso: string = new Date().toISOString(),
  id: string = createQuestId(),
): PlayerState {
  const trimmedTitle = input.title.trim();
  if (trimmedTitle.length === 0) {
    return state;
  }

  const newQuest: Quest = {
    id,
    title: trimmedTitle,
    dimension: input.dimension,
    difficulty: input.difficulty,
    completed: false,
    createdAt: nowIso,
  };

  return {
    ...state,
    quests: [newQuest, ...state.quests],
  };
}

export function completeQuest(
  state: PlayerState,
  questId: string,
  nowIso: string = new Date().toISOString(),
): PlayerState {
  const target = state.quests.find((q) => q.id === questId);
  if (!target || target.completed) {
    return state;
  }

  const reward = DIFFICULTY_REWARDS[target.difficulty];
  const nextTotalXp = state.totalXp + reward.xp;
  const nextLevel = calculateLevel(nextTotalXp);
  const currentDimScore = state.scores[target.dimension];
  const nextDimScore = clampScore(currentDimScore + reward.scoreDelta);

  return {
    ...state,
    totalXp: nextTotalXp,
    level: nextLevel,
    scores: {
      ...state.scores,
      [target.dimension]: nextDimScore,
    },
    quests: state.quests.map((q) =>
      q.id === questId
        ? {
            ...q,
            completed: true,
            completedAt: nowIso,
          }
        : q,
    ),
  };
}

export function deleteQuest(state: PlayerState, questId: string): PlayerState {
  return {
    ...state,
    quests: state.quests.filter((q) => q.id !== questId),
  };
}

export function setLifeStage(state: PlayerState, lifeStage: LifeStageId): PlayerState {
  if (state.lifeStage === lifeStage) {
    return state;
  }
  return {
    ...state,
    lifeStage,
  };
}

export function createDemoState(): PlayerState {
  const totalXp = 245;
  return {
    lifeStage: 'early-career',
    totalXp,
    level: calculateLevel(totalXp),
    scores: {
      Health: 66,
      Finance: 54,
      Career: 72,
      Relationships: 62,
      'Personal Growth': 68,
      Recreation: 46,
      Environment: 58,
      Contribution: 42,
    },
    quests: [
      {
        id: 'demo-1',
        title: '30-minute brisk walk or strength circuit',
        dimension: 'Health',
        difficulty: 'easy',
        completed: false,
        createdAt: '2026-01-10T08:00:00.000Z',
      },
      {
        id: 'demo-2',
        title: 'Review monthly budget and automate savings transfer',
        dimension: 'Finance',
        difficulty: 'medium',
        completed: false,
        createdAt: '2026-01-10T08:15:00.000Z',
      },
      {
        id: 'demo-3',
        title: 'Ship technical design doc for Q2 architecture milestone',
        dimension: 'Career',
        difficulty: 'hard',
        completed: false,
        createdAt: '2026-01-10T09:00:00.000Z',
      },
      {
        id: 'demo-4',
        title: 'Call a close friend or family member for an unhurried catch-up',
        dimension: 'Relationships',
        difficulty: 'easy',
        completed: false,
        createdAt: '2026-01-10T09:30:00.000Z',
      },
      {
        id: 'demo-5',
        title: 'Complete one chapter of a systems design book with notes',
        dimension: 'Personal Growth',
        difficulty: 'medium',
        completed: false,
        createdAt: '2026-01-10T10:00:00.000Z',
      },
      {
        id: 'demo-6',
        title: 'Spend 45 screen-free minutes on a creative hobby',
        dimension: 'Recreation',
        difficulty: 'easy',
        completed: false,
        createdAt: '2026-01-10T10:30:00.000Z',
      },
      {
        id: 'demo-7',
        title: 'Declutter desk cables and reset workspace lighting',
        dimension: 'Environment',
        difficulty: 'easy',
        completed: false,
        createdAt: '2026-01-10T11:00:00.000Z',
      },
      {
        id: 'demo-8',
        title: 'Mentor a junior peer or contribute to a local community group',
        dimension: 'Contribution',
        difficulty: 'hard',
        completed: false,
        createdAt: '2026-01-10T11:30:00.000Z',
      },
      {
        id: 'demo-9',
        title: 'Prep balanced lunches for the next three workdays',
        dimension: 'Health',
        difficulty: 'medium',
        completed: true,
        createdAt: '2026-01-09T18:00:00.000Z',
        completedAt: '2026-01-09T19:15:00.000Z',
      },
      {
        id: 'demo-10',
        title: 'Update portfolio case study with recent project metrics',
        dimension: 'Career',
        difficulty: 'medium',
        completed: true,
        createdAt: '2026-01-08T14:00:00.000Z',
        completedAt: '2026-01-08T16:20:00.000Z',
      },
    ],
  };
}
