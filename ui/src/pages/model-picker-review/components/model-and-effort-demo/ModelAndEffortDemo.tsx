import { useState } from 'react';
import { DropdownMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/menuStyles';
import { DemoChat } from '@/pages/model-picker-review/components/DemoChat';
import { ModelButtonText } from '@/pages/model-picker-review/components/ModelButtonText';
import { ModelRows } from '@/pages/model-picker-review/components/ModelRows';
import { PickerMenu } from '@/pages/model-picker-review/components/PickerMenu';
import { DemoModels } from '@/pages/model-picker-review/lib/demoModels';
import { EffortStrip } from './components/EffortStrip';

// Option B: the model label becomes a button that opens one menu for both, the models
// and, at its foot, the picked model's effort levels. The button says both, as the label
// does today. A level picked stays picked across models, and a model without it works at
// the highest level it has below it.
export function ModelAndEffortDemo() {
  const [picked, setPicked] = useState('default');
  const [wanted, setWanted] = useState('max');
  const model = DemoModels.modelOf(picked);
  const effort = DemoModels.effortFor(model, wanted);

  return (
    <DemoChat>
      <PickerMenu
        button={<ModelButtonText model={model} effort={effort} />}
        label={`Model: ${model.runs}${effort ? `, ${effort.name} effort` : ''}`}
        title="Model and effort level for the next message"
        wide
      >
        <ModelRows value={picked} onPick={setPicked} />
        <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
        <EffortStrip model={model} effort={effort} onPick={setWanted} />
      </PickerMenu>
    </DemoChat>
  );
}
