import { Languages } from 'lucide-react';
import { AIProcessingState as SharedAIProcessingState } from '../common/AIProcessingState';
import { CATALOGER_PROCESSING_STAGES } from '../../data/dummyData';

/**
 * Delegates to the shared AIProcessingState for unified AI UX across the app.
 */
export function AIProcessingCard({ progress, stageIndex, languageLabel }) {
  return (
    <SharedAIProcessingState
      title="Crafting your multilingual catalog…"
      description={`Translating from ${languageLabel} into clear English & Hindi listings (demo preview).`}
      stages={CATALOGER_PROCESSING_STAGES}
      progress={progress}
      stageIndex={stageIndex}
      tone="forest"
      icon={Languages}
    />
  );
}
