import { useState } from 'react';
import { RadioGroup } from 'radix-ui';
import type { PermissionDecision, PermissionRequest } from '@/lib/bridge';
import { CardButtons } from '../lib/cardButtons';
import { AskCard } from './AskCard';
import { Demo } from './Demo';
import { DenyButton } from './DenyButton';

// How long an Allow lasts: this once, the rest of the session, or from now on.
type Scope = 'once' | 'session' | 'always';

// The picker's track and its choices, as the Add a host popup draws its tabs, at the
// card's buttons' height: the grey track, 28px tall, and the choice picked white, raised
// by a 1px line under it, with near-black text, the others grey, darkening as you point
// at them. Kept whole for Tailwind to find.
const TRACK = 'inline-flex shrink-0 gap-0.5 rounded-full bg-secondary p-0.5';
const CHOICE =
  'h-6 cursor-pointer rounded-full px-2.5 text-small whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// Option D: no menu. At the left of the buttons, a picker of how long to allow it,
// Once to start with; Allow then says exactly what it will do, with the words the menu
// has today.
export function HowLongDemo() {
  return (
    <Demo
      hint="Pick how long at the left, and watch Allow say what it will do. It starts at Once on every card."
      card={(request, onAnswer) => <ScopeCard request={request} onAnswer={onAnswer} />}
    />
  );
}

interface ScopeCardProps {
  request: PermissionRequest;
  onAnswer: (decision: PermissionDecision) => void;
}

function ScopeCard({ request, onAnswer }: ScopeCardProps) {
  const [scope, setScope] = useState<Scope>('once');

  // The scopes the call can be allowed for, with each one's name in the picker, what
  // Allow says while it's picked, and the answer Allow then gives.
  const scopes: { value: Scope; name: string; label: string; decision: PermissionDecision }[] = [
    { value: 'once', name: 'Once', label: 'Allow once', decision: 'allow' },
  ];
  if (request.sessionAllow) scopes.push({ value: 'session', name: 'This session', label: request.sessionAllow, decision: 'allow-session' });
  if (request.alwaysAllow) scopes.push({ value: 'always', name: 'Always', label: request.alwaysAllow, decision: 'allow-always' });
  const picked = scopes.find((each) => each.value === scope) ?? scopes[0];

  // Radix hands back the picked scope's value as a string, which is one of scopes'.
  function handleValueChange(next: string) {
    const found = scopes.find((each) => each.value === next);
    if (found) setScope(found.value);
  }

  return (
    <AskCard request={request} onDeny={() => onAnswer('deny')}>
      <div className="mt-2 flex flex-wrap items-center justify-end gap-1.5">
        {scopes.length > 1 && (
          <div className="mr-auto">
            <RadioGroup.Root value={picked.value} onValueChange={handleValueChange} aria-label="How long to allow it" orientation="horizontal" className={TRACK}>
              {scopes.map((each) => (
                <RadioGroup.Item key={each.value} value={each.value} className={CHOICE}>
                  {each.name}
                </RadioGroup.Item>
              ))}
            </RadioGroup.Root>
          </div>
        )}
        <DenyButton onDeny={() => onAnswer('deny')} />
        <button type="button" data-allow="" onClick={() => onAnswer(picked.decision)} className={CardButtons.ALLOW}>
          {picked.label}
        </button>
      </div>
    </AskCard>
  );
}
