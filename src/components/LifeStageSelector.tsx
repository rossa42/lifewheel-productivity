import {
  calculateXpProgress,
  DIMENSION_METADATA,
  getLifeStageProfile,
  LIFE_STAGE_PROFILES,
} from '../domain/engine';
import {
  LIFE_STAGE_IDS,
  type LifeStageId,
  type WheelDimension,
} from '../domain/types';

interface LifeStageSelectorProps {
  readonly lifeStage: LifeStageId;
  readonly totalXp: number;
  readonly selectedDimension: WheelDimension | null;
  readonly onSelectLifeStage: (stage: LifeStageId) => void;
  readonly onSelectDimension: (dimension: WheelDimension | null) => void;
  readonly onResetDemo: () => void;
}

export function LifeStageSelector({
  lifeStage,
  totalXp,
  selectedDimension,
  onSelectLifeStage,
  onSelectDimension,
  onResetDemo,
}: LifeStageSelectorProps) {
  const profile = getLifeStageProfile(lifeStage);
  const xpProgress = calculateXpProgress(totalXp);

  return (
    <header className="top-bar">
      <div className="top-bar-row">
        <div className="brand-block">
          <div className="brand-icon" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="28" height="28" fill="none">
              <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="2.2" />
              <line x1="16" y1="3" x2="16" y2="29" stroke="currentColor" strokeWidth="1.4" opacity="0.65" />
              <line x1="3" y1="16" x2="29" y2="16" stroke="currentColor" strokeWidth="1.4" opacity="0.65" />
              <line x1="6.8" y1="6.8" x2="25.2" y2="25.2" stroke="currentColor" strokeWidth="1.4" opacity="0.65" />
              <line x1="25.2" y1="6.8" x2="6.8" y2="25.2" stroke="currentColor" strokeWidth="1.4" opacity="0.65" />
              <circle cx="16" cy="16" r="4.5" fill="currentColor" />
            </svg>
          </div>
          <div>
            <h1 className="app-title">LifeWheel RPG</h1>
            <p className="app-tagline">Balance all 8 dimensions through real-life quests</p>
          </div>
        </div>

        <div className="player-hud">
          <div className="level-badge" aria-label={`Level ${xpProgress.level}`}>
            <span className="level-label">LVL</span>
            <span className="level-number">{xpProgress.level}</span>
          </div>

          <div className="xp-block">
            <div className="xp-meta">
              <span className="xp-total">{totalXp} Total XP</span>
              <span className="xp-next">
                {xpProgress.xpIntoLevel} / {xpProgress.xpForNextLevel} XP to Lvl {xpProgress.level + 1}
              </span>
            </div>
            <div
              className="xp-bar-track"
              role="progressbar"
              aria-valuenow={xpProgress.xpIntoLevel}
              aria-valuemin={0}
              aria-valuemax={xpProgress.xpForNextLevel}
              aria-label="Experience points toward next level"
            >
              <div
                className="xp-bar-fill"
                style={{ width: `${xpProgress.progressPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onResetDemo}
            title="Restore pre-populated starter profile and sample quests"
          >
            <svg
              viewBox="0 0 20 20"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3.5 10a6.5 6.5 0 1 0 1.9-4.6L3.5 7.3" />
              <path d="M3.5 3.5v3.8h3.8" />
            </svg>
            Reset Demo Data
          </button>
        </div>
      </div>

      <div className="stage-panel" aria-label="Life Stage profile switcher">
        <div className="stage-controls">
          <span className="stage-label">Life Stage:</span>
          <div className="stage-pills" role="group" aria-label="Select your Life Stage">
            {LIFE_STAGE_IDS.map((stageId) => {
              const stage = LIFE_STAGE_PROFILES[stageId];
              const isActive = stageId === lifeStage;
              return (
                <button
                  key={stageId}
                  type="button"
                  className={`stage-pill ${isActive ? 'is-active' : ''}`}
                  aria-pressed={isActive}
                  onClick={() => onSelectLifeStage(stageId)}
                >
                  {stage.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="stage-summary-row">
          <p className="stage-summary">{profile.summary}</p>
          <div className="focus-areas">
            <span className="focus-areas-label">Focus areas:</span>
            {profile.focusAreas.map((dim) => {
              const meta = DIMENSION_METADATA[dim];
              const isSelected = selectedDimension === dim;
              return (
                <button
                  key={dim}
                  type="button"
                  className={`focus-chip ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onSelectDimension(isSelected ? null : dim)}
                  aria-pressed={isSelected}
                >
                  <span
                    className="dimension-dot"
                    style={{ backgroundColor: meta.color }}
                    aria-hidden="true"
                  />
                  {dim}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
