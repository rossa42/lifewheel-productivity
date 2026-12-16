export const WHEEL_DIMENSIONS = [
  'Health',
  'Finance',
  'Career',
  'Relationships',
  'Personal Growth',
  'Recreation',
  'Environment',
  'Contribution',
] as const;

export type WheelDimension = (typeof WHEEL_DIMENSIONS)[number];

export const LIFE_STAGE_IDS = [
  'student',
  'early-career',
  'family-parenting',
  'career-transition',
  'consolidation',
] as const;

export type LifeStageId = (typeof LIFE_STAGE_IDS)[number];

export const QUEST_DIFFICULTIES = ['easy', 'medium', 'hard'] as const;

export type QuestDifficulty = (typeof QUEST_DIFFICULTIES)[number];

export type DimensionScores = Record<WheelDimension, number>;

export interface DimensionMetadata {
  readonly id: WheelDimension;
  readonly shortLabel: string;
  readonly color: string;
  readonly description: string;
}

export interface LifeStageProfile {
  readonly id: LifeStageId;
  readonly label: string;
  readonly summary: string;
  readonly focusAreas: readonly WheelDimension[];
  readonly targetScores: DimensionScores;
}

export interface Quest {
  readonly id: string;
  readonly title: string;
  readonly dimension: WheelDimension;
  readonly difficulty: QuestDifficulty;
  readonly completed: boolean;
  readonly createdAt: string;
  readonly completedAt?: string;
}

export interface PlayerState {
  readonly lifeStage: LifeStageId;
  readonly totalXp: number;
  readonly level: number;
  readonly scores: DimensionScores;
  readonly quests: readonly Quest[];
}

export interface DifficultyReward {
  readonly xp: number;
  readonly scoreDelta: number;
  readonly label: string;
}

export interface NewQuestInput {
  readonly title: string;
  readonly dimension: WheelDimension;
  readonly difficulty: QuestDifficulty;
}
