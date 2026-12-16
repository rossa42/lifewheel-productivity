import { z } from 'zod';
import { calculateLevel, createDemoState, MAX_SCORE, MIN_SCORE } from '../domain/engine';
import {
  LIFE_STAGE_IDS,
  QUEST_DIFFICULTIES,
  WHEEL_DIMENSIONS,
  type PlayerState,
} from '../domain/types';

export const STORAGE_KEY = 'lifewheel_rpg_state_v1';

const scoreSchema = z.number().finite().min(MIN_SCORE).max(MAX_SCORE);

const dimensionScoresSchema = z.object({
  Health: scoreSchema,
  Finance: scoreSchema,
  Career: scoreSchema,
  Relationships: scoreSchema,
  'Personal Growth': scoreSchema,
  Recreation: scoreSchema,
  Environment: scoreSchema,
  Contribution: scoreSchema,
});

const questSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  dimension: z.enum(WHEEL_DIMENSIONS),
  difficulty: z.enum(QUEST_DIFFICULTIES),
  completed: z.boolean(),
  createdAt: z.string().min(1),
  completedAt: z.string().optional(),
});

export const playerStateSchema = z.object({
  lifeStage: z.enum(LIFE_STAGE_IDS),
  totalXp: z.number().finite().min(0),
  level: z.number().int().min(1),
  scores: dimensionScoresSchema,
  quests: z.array(questSchema),
});

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function parsePlayerState(raw: unknown): PlayerState | null {
  const result = playerStateSchema.safeParse(raw);
  if (!result.success) {
    return null;
  }
  const data = result.data;
  return {
    ...data,
    level: calculateLevel(data.totalXp),
  };
}

export function loadPlayerState(storage: StorageLike | null = getDefaultStorage()): PlayerState {
  if (!storage) {
    return createDemoState();
  }

  try {
    const serialized = storage.getItem(STORAGE_KEY);
    if (!serialized) {
      return createDemoState();
    }
    const parsedJson: unknown = JSON.parse(serialized);
    const validated = parsePlayerState(parsedJson);
    if (!validated) {
      return createDemoState();
    }
    return validated;
  } catch {
    return createDemoState();
  }
}

export function savePlayerState(
  state: PlayerState,
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  if (!storage) {
    return false;
  }
  try {
    const validated = parsePlayerState(state);
    if (!validated) {
      return false;
    }
    storage.setItem(STORAGE_KEY, JSON.stringify(validated));
    return true;
  } catch {
    return false;
  }
}

export function clearPlayerState(storage: StorageLike | null = getDefaultStorage()): void {
  if (!storage) {
    return;
  }
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors in restricted contexts.
  }
}
