import { useState } from 'react';
import { DemoChat } from '@/pages/model-picker-review/components/DemoChat';
import { ModelButtonText } from '@/pages/model-picker-review/components/ModelButtonText';
import { ModelRows } from '@/pages/model-picker-review/components/ModelRows';
import { PickerMenu } from '@/pages/model-picker-review/components/PickerMenu';
import { DemoModels } from '@/pages/model-picker-review/lib/demoModels';
import { EffortButtonText } from './components/EffortButtonText';
import { EffortRows } from './components/EffortRows';

// Option C: two buttons where the model label is today: the model, which opens a menu of
// models, and beside it the effort level, which opens a menu of the levels the picked
// model has. A model with no levels has no effort button. A level picked stays picked
// across models, and a model without it works at the highest level it has below it.
export function TwoButtonsDemo() {
  const [picked, setPicked] = useState('default');
  const [wanted, setWanted] = useState('max');
  const model = DemoModels.modelOf(picked);
  const effort = DemoModels.effortFor(model, wanted);

  return (
    <DemoChat>
      <PickerMenu button={<ModelButtonText model={model} />} label={`Model: ${model.runs}`} title="Model for the next message">
        <ModelRows value={picked} onPick={setPicked} />
      </PickerMenu>
      {effort && (
        <PickerMenu button={<EffortButtonText effort={effort} />} label={`Effort: ${effort.name}`} title="Effort level for the next message">
          <EffortRows model={model} value={effort.value} onPick={setWanted} />
        </PickerMenu>
      )}
    </DemoChat>
  );
}
