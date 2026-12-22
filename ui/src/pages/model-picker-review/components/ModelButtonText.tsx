import type { DemoEffort } from '@/pages/model-picker-review/lib/interfaces/DemoEffort';
import type { DemoModel } from '@/pages/model-picker-review/lib/interfaces/DemoModel';
import { MaxWarning } from '@/pages/model-picker-review/components/MaxWarning';

// What a model button says, as the model label under the text box says it today: the
// model it runs, then its effort level, when given, in a lighter grey, with the amber
// triangle at Max. In a narrow row the words are cut short from their end with an
// ellipsis; the triangle stays.
interface ModelButtonTextProps {
  model: DemoModel;
  effort?: DemoEffort;
}

export function ModelButtonText({ model, effort }: ModelButtonTextProps) {
  return (
    <>
      <span className="min-w-0 truncate">
        {model.runs}
        {effort && <span className="ml-1 text-passive">{effort.name}</span>}
      </span>
      {effort?.value === 'max' && <MaxWarning />}
    </>
  );
}
