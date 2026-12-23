import { Calculator } from 'lucide-react';
import { AIProcessingState as SharedAIProcessingState } from '../common/AIProcessingState';
import { PRICING_PROCESSING_STAGES } from '../../data/dummyData';

/**
 * Delegates to the shared AIProcessingState for unified AI UX across the app.
 */
export function AIProcessingState({ progress, stageIndex }) {
  return (
    <SharedAIProcessingState
      title="Analyzing your fair price…"
      description="Balancing your costs, craft effort, and demo positioning bands."
      stages={PRICING_PROCESSING_STAGES}
      progress={progress}
      stageIndex={stageIndex}
      tone="zari"
      icon={Calculator}
    />
  );
}
