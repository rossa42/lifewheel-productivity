import { describe, expect, it } from 'vitest';
import {
  addQuest,
  calculateAverageScore,
  calculateLevel,
  calculateXpProgress,
  clampScore,
  completeQuest,
  createDemoState,
  deleteQuest,
  DIFFICULTY_REWARDS,
  getLifeStageProfile,
  LIFE_STAGE_PROFILES,
  setLifeStage,
  XP_PER_LEVEL,
} from './engine';
import { LIFE_STAGE_IDS, WHEEL_DIMENSIONS, type PlayerState } from './types';
import {
  clearPlayerState,
  loadPlayerState,
  parsePlayerState,
  savePlayerState,
  STORAGE_KEY,
  type StorageLike,
} from '../storage/persistence';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

describe('XP and Leveling', () => {
  it('computes levels at 100 XP per level starting at Level 1', () => {
    expect(XP_PER_LEVEL).toBe(100);
    expect(calculateLevel(0)).toBe(1);
    expect(calculateLevel(99)).toBe(1);
    expect(calculateLevel(100)).toBe(2);
    expect(calculateLevel(199)).toBe(2);
    expect(calculateLevel(250)).toBe(3);
  });

  it('handles negative or non-finite XP safely', () => {
    expect(calculateLevel(-50)).toBe(1);
    expect(calculateLevel(Number.NaN)).toBe(1);
    expect(calculateLevel(Number.POSITIVE_INFINITY)).toBe(1);
  });

  it('calculates progress within the current level', () => {
    expect(calculateXpProgress(245)).toEqual({
      level: 3,
      xpIntoLevel: 45,
      xpForNextLevel: 100,
      progressPercent: 45,
    });
  });
});

describe('Score Clamping', () => {
  it('clamps scores strictly between 0 and 100', () => {
    expect(clampScore(-15)).toBe(0);
    expect(clampScore(0)).toBe(0);
    expect(clampScore(64.6)).toBe(65);
    expect(clampScore(100)).toBe(100);
    expect(clampScore(135)).toBe(100);
    expect(clampScore(Number.NaN)).toBe(0);
  });

  it('clamps dimension score at 100 when completing a quest near max', () => {
    const base = createDemoState();
    const nearMaxState: PlayerState = {
      ...base,
      scores: {
        ...base.scores,
        Career: 96,
      },
    };
    const withHardQuest = addQuest(
      nearMaxState,
      { title: 'Lead major launch', dimension: 'Career', difficulty: 'hard' },
      '2026-01-12T10:00:00.000Z',
      'q-hard-career',
    );

    const updated = completeQuest(withHardQuest, 'q-hard-career', '2026-01-12T11:00:00.000Z');
    expect(updated.scores.Career).toBe(100);
    expect(updated.totalXp).toBe(base.totalXp + DIFFICULTY_REWARDS.hard.xp);
  });
});

describe('Quest Lifecycle & Flat XP Loop', () => {
  it('awards +15, +30, and +50 XP for easy, medium, and hard quests and increments level', () => {
    let state: PlayerState = {
      ...createDemoState(),
      totalXp: 85,
      level: 1,
      quests: [],
    };

    state = addQuest(
      state,
      { title: 'Easy walk', dimension: 'Health', difficulty: 'easy' },
      '2026-01-12T08:00:00.000Z',
      'q-easy',
    );
    state = addQuest(
      state,
      { title: 'Medium budget', dimension: 'Finance', difficulty: 'medium' },
      '2026-01-12T08:05:00.000Z',
      'q-medium',
    );
    state = addQuest(
      state,
      { title: 'Hard milestone', dimension: 'Career', difficulty: 'hard' },
      '2026-01-12T08:10:00.000Z',
      'q-hard',
    );

    const healthBefore = state.scores.Health;
    state = completeQuest(state, 'q-easy', '2026-01-12T09:00:00.000Z');
    expect(state.totalXp).toBe(100);
    expect(state.level).toBe(2);
    expect(state.scores.Health).toBe(healthBefore + DIFFICULTY_REWARDS.easy.scoreDelta);

    const financeBefore = state.scores.Finance;
    state = completeQuest(state, 'q-medium', '2026-01-12T09:30:00.000Z');
    expect(state.totalXp).toBe(130);
    expect(state.level).toBe(2);
    expect(state.scores.Finance).toBe(financeBefore + DIFFICULTY_REWARDS.medium.scoreDelta);

    const careerBefore = state.scores.Career;
    state = completeQuest(state, 'q-hard', '2026-01-12T10:00:00.000Z');
    expect(state.totalXp).toBe(180);
    expect(state.level).toBe(2);
    expect(state.scores.Career).toBe(careerBefore + DIFFICULTY_REWARDS.hard.scoreDelta);
  });

  it('is idempotent when completing an already completed quest or unknown ID', () => {
    const base = createDemoState();
    const alreadyDoneId = base.quests.find((q) => q.completed)?.id;
    expect(alreadyDoneId).toBeDefined();

    const afterDuplicate = completeQuest(base, alreadyDoneId!);
    expect(afterDuplicate).toBe(base);

    const afterUnknown = completeQuest(base, 'non-existent-id');
    expect(afterUnknown).toBe(base);
  });

  it('ignores blank quest titles and supports deleting quests', () => {
    const base = createDemoState();
    const unchanged = addQuest(base, {
      title: '   ',
      dimension: 'Health',
      difficulty: 'easy',
    });
    expect(unchanged).toBe(base);

    const added = addQuest(
      base,
      { title: '  Evening stretch  ', dimension: 'Health', difficulty: 'easy' },
      '2026-01-12T12:00:00.000Z',
      'q-stretch',
    );
    expect(added.quests[0]?.title).toBe('Evening stretch');

    const removed = deleteQuest(added, 'q-stretch');
    expect(removed.quests.some((q) => q.id === 'q-stretch')).toBe(false);
  });
});

describe('Life Stage Target Mapping', () => {
  it('defines all 5 life stages with valid target scores for all 8 dimensions', () => {
    expect(LIFE_STAGE_IDS).toHaveLength(5);

    for (const stageId of LIFE_STAGE_IDS) {
      const profile = getLifeStageProfile(stageId);
      expect(profile).toBe(LIFE_STAGE_PROFILES[stageId]);
      expect(profile.label.length).toBeGreaterThan(0);
      expect(profile.focusAreas.length).toBeGreaterThan(0);

      for (const focus of profile.focusAreas) {
        expect(WHEEL_DIMENSIONS).toContain(focus);
      }

      for (const dim of WHEEL_DIMENSIONS) {
        const target = profile.targetScores[dim];
        expect(target).toBeGreaterThanOrEqual(0);
        expect(target).toBeLessThanOrEqual(100);
      }
    }
  });

  it('updates player life stage cleanly', () => {
    const base = createDemoState();
    const updated = setLifeStage(base, 'family-parenting');
    expect(updated.lifeStage).toBe('family-parenting');
    expect(setLifeStage(updated, 'family-parenting')).toBe(updated);
  });

  it('computes rounded average score across all 8 dimensions', () => {
    const base = createDemoState();
    const expected = Math.round(
      WHEEL_DIMENSIONS.reduce((sum, dim) => sum + base.scores[dim], 0) / 8,
    );
    expect(calculateAverageScore(base.scores)).toBe(expected);
  });
});

describe('Persistence and Zod Schema Validation', () => {
  it('saves and loads valid player state round-trip', () => {
    const storage = createMemoryStorage();
    const state = setLifeStage(createDemoState(), 'consolidation');

    expect(savePlayerState(state, storage)).toBe(true);
    const loaded = loadPlayerState(storage);
    expect(loaded).toEqual(state);
  });

  it('recomputes level from totalXp when parsing persisted state', () => {
    const state = createDemoState();
    const parsed = parsePlayerState({
      ...state,
      totalXp: 350,
      level: 1, // stale level
    });
    expect(parsed).not.toBeNull();
    expect(parsed?.level).toBe(4);
  });

  it('falls back to demo state on missing, corrupted, or invalid schema data', () => {
    const emptyStorage = createMemoryStorage();
    expect(loadPlayerState(emptyStorage)).toEqual(createDemoState());

    const corruptStorage = createMemoryStorage({
      [STORAGE_KEY]: '{not valid json',
    });
    expect(loadPlayerState(corruptStorage)).toEqual(createDemoState());

    const invalidScoreStorage = createMemoryStorage({
      [STORAGE_KEY]: JSON.stringify({
        ...createDemoState(),
        scores: {
          ...createDemoState().scores,
          Health: 999, // violates 0-100 schema
        },
      }),
    });
    expect(loadPlayerState(invalidScoreStorage)).toEqual(createDemoState());

    const invalidStageStorage = createMemoryStorage({
      [STORAGE_KEY]: JSON.stringify({
        ...createDemoState(),
        lifeStage: 'retired-astronaut',
      }),
    });
    expect(loadPlayerState(invalidStageStorage)).toEqual(createDemoState());
  });

  it('handles null storage and clearPlayerState gracefully', () => {
    expect(loadPlayerState(null)).toEqual(createDemoState());
    expect(savePlayerState(createDemoState(), null)).toBe(false);

    const storage = createMemoryStorage();
    savePlayerState(createDemoState(), storage);
    expect(storage.getItem(STORAGE_KEY)).not.toBeNull();
    clearPlayerState(storage);
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
  });
});
