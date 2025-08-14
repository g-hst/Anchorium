import { useRef } from 'preact/hooks';

type Props = {
  label: string;         // accessible name
  hotkey?: string;       // shown in tooltip, bind separately if you want
  active?: boolean;
  onClick?: () => void;
  children: preact.ComponentChildren; // put the lucide icon here
};
export default function IconButton({ label, hotkey, active, onClick, children }: Props){
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <button
      ref={ref}
      class="icon-btn has-tip"
      aria-label={label}
      title={hotkey ? `${label} (${hotkey})` : label}
      data-active={active ? 'true':'false'}
      onClick={onClick}
    >
      <span class="icon">{children}</span>
      <span class="tooltip">{hotkey ? `${label} · ${hotkey}` : label}</span>
    </button>
  );
}
