import { useStore } from '../storage/store';

export function SaveStatus() {
  const s = useStore((x) => x.saveState);
  return (
    <span className={`save-status is-${s}`} aria-live="polite">
      {s === 'saving' ? 'Saving…' : s === 'saved' ? 'Saved' : s === 'error' ? 'Not saved — storage full?' : ''}
    </span>
  );
}
