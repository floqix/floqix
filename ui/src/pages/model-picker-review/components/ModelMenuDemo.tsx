import { useState } from 'react';
import { DemoChat } from '@/pages/model-picker-review/components/DemoChat';
import { ModelButtonText } from '@/pages/model-picker-review/components/ModelButtonText';
import { ModelRows } from '@/pages/model-picker-review/components/ModelRows';
import { PickerMenu } from '@/pages/model-picker-review/components/PickerMenu';
import { DemoModels } from '@/pages/model-picker-review/lib/demoModels';

// Option A: the model label becomes a button that opens a menu of models. The effort
// level still shows after the model as Claude Code's settings have it, Max where you
// are now, or the highest level below it that the picked model has, and isn't picked
// here.
export function ModelMenuDemo() {
  const [picked, setPicked] = useState('default');
  const model = DemoModels.modelOf(picked);

  return (
    <DemoChat>
      <PickerMenu
        button={<ModelButtonText model={model} effort={DemoModels.effortFor(model, 'max')} />}
        label={`Model: ${model.runs}`}
        title="Model for the next message"
      >
        <ModelRows value={picked} onPick={setPicked} />
      </PickerMenu>
    </DemoChat>
  );
}
