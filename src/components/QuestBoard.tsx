import { useEffect, useState, type FormEvent } from 'react';
import { DIFFICULTY_REWARDS, DIMENSION_METADATA } from '../domain/engine';
import {
  type NewQuestInput,
  QUEST_DIFFICULTIES,
  type Quest,
  type QuestDifficulty,
  WHEEL_DIMENSIONS,
  type WheelDimension,
} from '../domain/types';

interface QuestBoardProps {
  readonly quests: readonly Quest[];
  readonly selectedDimension: WheelDimension | null;
  readonly onSelectDimension: (dimension: WheelDimension | null) => void;
  readonly onAddQuest: (input: NewQuestInput) => void;
  readonly onCompleteQuest: (questId: string) => void;
  readonly onDeleteQuest: (questId: string) => void;
}

type StatusFilter = 'active' | 'completed';

export function QuestBoard({
  quests,
  selectedDimension,
  onSelectDimension,
  onAddQuest,
  onCompleteQuest,
  onDeleteQuest,
}: QuestBoardProps) {
  const [title, setTitle] = useState('');
  const [dimension, setDimension] = useState<WheelDimension>(selectedDimension ?? 'Health');
  const [difficulty, setDifficulty] = useState<QuestDifficulty>('medium');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('active');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedDimension) {
      setDimension(selectedDimension);
    }
  }, [selectedDimension]);

  const dimensionFilteredQuests = selectedDimension
    ? quests.filter((q) => q.dimension === selectedDimension)
    : quests;

  const activeCount = dimensionFilteredQuests.filter((q) => !q.completed).length;
  const completedCount = dimensionFilteredQuests.filter((q) => q.completed).length;

  const visibleQuests = dimensionFilteredQuests.filter((q) =>
    statusFilter === 'active' ? !q.completed : q.completed,
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setFormError('Enter a quest title before adding.');
      return;
    }
    onAddQuest({
      title: trimmed,
      dimension,
      difficulty,
    });
    setTitle('');
    setFormError(null);
    setStatusFilter('active');
  };

  return (
    <section className="card quest-card" aria-labelledby="quest-board-heading">
      <div className="card-header">
        <div>
          <h2 id="quest-board-heading" className="card-title">
            Quest &amp; Habit Board
          </h2>
          <p className="card-subtitle">
            {selectedDimension
              ? `Filtered by ${selectedDimension}`
              : 'Showing quests across all 8 dimensions'}
          </p>
        </div>
        <div className="status-tabs" role="tablist" aria-label="Quest completion filter">
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'active'}
            className={`status-tab ${statusFilter === 'active' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('active')}
          >
            Active <span className="count-badge">{activeCount}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'completed'}
            className={`status-tab ${statusFilter === 'completed' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('completed')}
          >
            Completed <span className="count-badge">{completedCount}</span>
          </button>
        </div>
      </div>

      {/* Dimension filter pills */}
      <div className="filter-bar" role="group" aria-label="Filter quests by dimension">
        <button
          type="button"
          className={`filter-pill ${selectedDimension === null ? 'is-active' : ''}`}
          aria-pressed={selectedDimension === null}
          onClick={() => onSelectDimension(null)}
        >
          All ({quests.filter((q) => !q.completed).length})
        </button>
        {WHEEL_DIMENSIONS.map((dim) => {
          const meta = DIMENSION_METADATA[dim];
          const isSelected = selectedDimension === dim;
          const openForDim = quests.filter((q) => !q.completed && q.dimension === dim).length;
          return (
            <button
              key={dim}
              type="button"
              className={`filter-pill ${isSelected ? 'is-active' : ''}`}
              aria-pressed={isSelected}
              onClick={() => onSelectDimension(isSelected ? null : dim)}
            >
              <span
                className="dimension-dot"
                style={{ backgroundColor: meta.color }}
                aria-hidden="true"
              />
              {meta.shortLabel}
              {openForDim > 0 && <span className="pill-count">{openForDim}</span>}
            </button>
          );
        })}
      </div>

      {/* Create custom quest form */}
      <form className="quest-form" onSubmit={handleSubmit} noValidate>
        <div className="quest-form-row">
          <label className="sr-only" htmlFor="quest-title-input">
            Quest title
          </label>
          <input
            id="quest-title-input"
            type="text"
            className="text-input"
            placeholder="Add a new quest or habit (e.g., 20-min walk, review budget)..."
            value={title}
            maxLength={120}
            onChange={(e) => {
              setTitle(e.target.value);
              if (formError) setFormError(null);
            }}
          />
          <button type="submit" className="btn btn-primary">
            <svg
              viewBox="0 0 20 20"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M10 4v12M4 10h12" />
            </svg>
            Add Quest
          </button>
        </div>

        <div className="quest-form-options">
          <div className="form-field">
            <label htmlFor="quest-dimension-select" className="field-label">
              Dimension
            </label>
            <select
              id="quest-dimension-select"
              className="select-input"
              value={dimension}
              onChange={(e) => setDimension(e.target.value as WheelDimension)}
            >
              {WHEEL_DIMENSIONS.map((dim) => (
                <option key={dim} value={dim}>
                  {dim}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="difficulty-fieldset">
            <legend className="field-label">Difficulty</legend>
            <div className="difficulty-group">
              {QUEST_DIFFICULTIES.map((diff) => {
                const reward = DIFFICULTY_REWARDS[diff];
                const isSelected = difficulty === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    className={`difficulty-btn difficulty-${diff} ${isSelected ? 'is-active' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => setDifficulty(diff)}
                  >
                    {reward.label} (+{reward.xp} XP)
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {formError && (
          <p className="form-error" role="alert">
            {formError}
          </p>
        )}
      </form>

      {/* Quest list */}
      {visibleQuests.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-title">
            {statusFilter === 'active'
              ? selectedDimension
                ? `No active quests in ${selectedDimension}.`
                : 'All active quests completed!'
              : selectedDimension
                ? `No completed quests in ${selectedDimension} yet.`
                : 'No completed quests yet.'}
          </p>
          <p className="empty-state-hint">
            {statusFilter === 'active'
              ? 'Create a new quest above or clear the dimension filter.'
              : 'Complete an active quest to earn XP and boost your Wheel of Life.'}
          </p>
          {selectedDimension && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onSelectDimension(null)}
            >
              Show all dimensions
            </button>
          )}
        </div>
      ) : (
        <ul className="quest-list" aria-label={`${statusFilter} quests`}>
          {visibleQuests.map((quest) => {
            const meta = DIMENSION_METADATA[quest.dimension];
            const reward = DIFFICULTY_REWARDS[quest.difficulty];
            return (
              <li
                key={quest.id}
                className={`quest-item ${quest.completed ? 'is-completed' : ''}`}
              >
                <div className="quest-item-main">
                  <div className="quest-badges">
                    <span
                      className="dimension-badge"
                      style={{
                        borderColor: meta.color,
                        color: meta.color,
                      }}
                    >
                      <span
                        className="dimension-dot"
                        style={{ backgroundColor: meta.color }}
                        aria-hidden="true"
                      />
                      {quest.dimension}
                    </span>
                    <span className={`difficulty-tag difficulty-${quest.difficulty}`}>
                      {reward.label}
                    </span>
                    <span className="reward-tag">
                      +{reward.xp} XP · +{reward.scoreDelta} pts
                    </span>
                  </div>
                  <p className="quest-title">{quest.title}</p>
                </div>

                <div className="quest-actions">
                  {quest.completed ? (
                    <span className="completed-badge" aria-label="Quest completed">
                      <svg
                        viewBox="0 0 20 20"
                        width="15"
                        height="15"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M4.5 10.5l3.5 3.5 7.5-8" />
                      </svg>
                      Done
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-complete"
                      onClick={() => onCompleteQuest(quest.id)}
                      aria-label={`Complete quest: ${quest.title}`}
                    >
                      <svg
                        viewBox="0 0 20 20"
                        width="16"
                        height="16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M4.5 10.5l3.5 3.5 7.5-8" />
                      </svg>
                      Complete
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn-icon-delete"
                    onClick={() => onDeleteQuest(quest.id)}
                    aria-label={`Delete quest: ${quest.title}`}
                    title="Delete quest"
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
                      <path d="M5 6h10M8 6V4.5h4V6M6.5 6l.7 9.5h5.6l.7-9.5" />
                    </svg>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
