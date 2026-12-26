import { CustomizationPill } from './CustomizationPill';

// A plugin that a task's project gives Claude, by its name (name), whose card says what it
// is, with where it comes from and what it gives Claude (description), in 12px grey.
interface PluginPillProps {
  name: string;
  description: string;
}

export function PluginPill({ name, description }: PluginPillProps) {
  return (
    <CustomizationPill name={name}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-control wrap-anywhere text-foreground">
          {name}
          <span className="text-small text-passive"> · Plugin</span>
        </p>
        <p className="text-small-relaxed wrap-anywhere text-muted-foreground">{description}</p>
      </div>
    </CustomizationPill>
  );
}
