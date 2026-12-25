// The setting's name, as the app's own setting has it (LimitRadioGroup), or light grey while
// the setting is disabled (faded).
interface SettingNameProps {
  faded?: boolean;
}

export function SettingName({ faded = false }: SettingNameProps) {
  return <p className={`text-control font-semibold ${faded ? 'text-muted-foreground' : 'text-foreground'}`}>Concurrent sessions</p>;
}
