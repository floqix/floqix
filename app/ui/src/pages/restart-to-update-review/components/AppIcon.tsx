import icon from '../../../../build/icons/128x128.png';

// Floqix's icon, size pixels wide and tall. It's decorative, as the words beside it say Floqix.
interface AppIconProps {
  size: number;
}

export function AppIcon({ size }: AppIconProps) {
  return <img src={icon} alt="" width={size} height={size} draggable={false} className="shrink-0" />;
}
