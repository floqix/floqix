import { RadioGroup } from 'radix-ui';
import type { AccountKind } from '@/pages/sign-in-terminal-review/lib/mockSignIn';

// The accounts claude signs in with, in the words of claude auth login --help.
const ACCOUNTS: { value: AccountKind; label: string }[] = [
  { value: 'subscription', label: 'Claude subscription' },
  { value: 'console', label: 'Anthropic Console' },
];

// A chip, as those that pick the system Add a container's command is for (see CommandBox).
// Kept whole for Tailwind to find.
const CHIP =
  'h-6 cursor-pointer rounded-md px-2 text-small font-medium whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// Which account to sign in with (value), as claude auth login has it: a Claude
// subscription, or the Anthropic Console. The one you pick goes to onChange. Both are
// always offered, as Anthropic's terms ask that no way of signing in is taken away.
interface AccountChipsProps {
  value: AccountKind;
  disabled: boolean;
  onChange: (account: AccountKind) => void;
}

export function AccountChips({ value, disabled, onChange }: AccountChipsProps) {
  // Radix hands back the value of the chip picked, which is one of the accounts.
  function handleValueChange(next: string) {
    const picked = ACCOUNTS.find((account) => account.value === next);
    if (picked) onChange(picked.value);
  }

  return (
    <RadioGroup.Root value={value} onValueChange={handleValueChange} disabled={disabled} orientation="horizontal" aria-label="Account to sign in with" className="flex gap-0.5">
      {ACCOUNTS.map((account) => (
        <RadioGroup.Item key={account.value} value={account.value} className={CHIP}>
          {account.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
