import { useEffect, useState } from 'react';
import { LifeStageSelector } from './components/LifeStageSelector';
import { QuestBoard } from './components/QuestBoard';
import { WheelOfLifeSVG } from './components/WheelOfLifeSVG';
import {
  addQuest,
  completeQuest,
  createDemoState,
  deleteQuest,
  DIFFICULTY_REWARDS,
  setLifeStage,
} from './domain/engine';
import type {
  LifeStageId,
  NewQuestInput,
  PlayerState,
  WheelDimension,
} from './domain/types';
import { loadPlayerState, savePlayerState } from './storage/persistence';

export function App() {
  const [playerState, setPlayerState] = useState<PlayerState>(() => loadPlayerState());
  const [selectedDimension, setSelectedDimension] = useState<WheelDimension | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    savePlayerState(playerState);
  }, [playerState]);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  const handleSelectLifeStage = (stage: LifeStageId) => {
    setPlayerState((prev) => setLifeStage(prev, stage));
  };

  const handleAddQuest = (input: NewQuestInput) => {
    setPlayerState((prev) => addQuest(prev, input));
    setStatusMessage(`Added quest in ${input.dimension}.`);
  };

  const handleCompleteQuest = (questId: string) => {
    const quest = playerState.quests.find((q) => q.id === questId);
    if (!quest || quest.completed) return;

    const reward = DIFFICULTY_REWARDS[quest.difficulty];
    const prevLevel = playerState.level;
    const nextState = completeQuest(playerState, questId);
    setPlayerState(nextState);

    if (nextState.level > prevLevel) {
      setStatusMessage(
        `Level Up! Reached Level ${nextState.level} (+${reward.xp} XP, ${quest.dimension} +${reward.scoreDelta}).`,
      );
    } else {
      setStatusMessage(
        `Quest complete: +${reward.xp} XP, ${quest.dimension} now ${nextState.scores[quest.dimension]}/100.`,
      );
    }
  };

  const handleDeleteQuest = (questId: string) => {
    setPlayerState((prev) => deleteQuest(prev, questId));
  };

  const handleResetDemo = () => {
    const demo = createDemoState();
    setPlayerState(demo);
    setSelectedDimension(null);
    setStatusMessage('Demo profile restored.');
  };

  return (
    <div className="app-shell">
      <LifeStageSelector
        lifeStage={playerState.lifeStage}
        totalXp={playerState.totalXp}
        selectedDimension={selectedDimension}
        onSelectLifeStage={handleSelectLifeStage}
        onSelectDimension={setSelectedDimension}
        onResetDemo={handleResetDemo}
      />

      <div className="toast-slot" aria-live="polite" aria-atomic="true">
        {statusMessage && <div className="toast-banner">{statusMessage}</div>}
      </div>

      <main className="main-grid">
        <WheelOfLifeSVG
          scores={playerState.scores}
          lifeStage={playerState.lifeStage}
          selectedDimension={selectedDimension}
          onSelectDimension={setSelectedDimension}
        />

        <QuestBoard
          quests={playerState.quests}
          selectedDimension={selectedDimension}
          onSelectDimension={setSelectedDimension}
          onAddQuest={handleAddQuest}
          onCompleteQuest={handleCompleteQuest}
          onDeleteQuest={handleDeleteQuest}
        />
      </main>
    </div>
  );
}

export default App;
