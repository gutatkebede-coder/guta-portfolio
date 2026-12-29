import React, { useEffect, useRef, useState } from 'react';

type Theme = 'light' | 'night' | 'system';
type Experience = 'classic' | 'interactive' | 'animated' | 'cinematic';

const themes: { value: Theme; label: string; description: string }[] = [
  { value: 'light', label: 'Light', description: 'Clean ivory and navy' },
  { value: 'night', label: 'Night', description: 'Deep midnight and teal' },
  { value: 'system', label: 'System', description: 'Match your device' },
];
const experiences: { value: Experience; label: string; description: string }[] = [
  { value: 'classic', label: 'Classic', description: 'Calm, static reading' },
  { value: 'interactive', label: 'Interactive', description: 'Responsive cards and detail' },
  { value: 'animated', label: 'Animated', description: 'Gentle entrances and motion' },
  { value: 'cinematic', label: 'Cinematic', description: 'Silent mathematical video background' },
];

function readPreference<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return allowed.includes(value as T) ? value as T : fallback;
  } catch {
    return fallback;
  }
}

const ThemeIcon: React.FC<{ theme: Theme }> = ({ theme }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {theme === 'night' ? <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/> : theme === 'light' ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></> : <><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></>}
  </svg>
);

const AppearanceControls: React.FC = () => {
  const [theme, setTheme] = useState<Theme>(() => readPreference('gtka-theme', ['light', 'night', 'system'], 'system'));
  const [experience, setExperience] = useState<Experience>(() => readPreference('gtka-experience', ['classic', 'interactive', 'animated', 'cinematic'], 'interactive'));
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const resolved = theme === 'system' ? (media.matches ? 'night' : 'light') : theme;
      document.documentElement.dataset.theme = resolved;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'night' ? '#101b26' : '#f7f8f6');
    };
    apply();
    media.addEventListener('change', apply);
    try { window.localStorage.setItem('gtka-theme', theme); } catch { /* preference remains for this session */ }
    return () => media.removeEventListener('change', apply);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.experience = experience;
    try { window.localStorage.setItem('gtka-experience', experience); } catch { /* preference remains for this session */ }
  }, [experience]);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div className="appearance-control" ref={rootRef}>
      <button className="appearance-trigger" type="button" ref={triggerRef}
        aria-label="Appearance settings" aria-expanded={open} aria-controls="appearance-panel"
        title="Appearance settings" onClick={() => setOpen((value) => !value)}>
        <ThemeIcon theme={theme}/><span className="appearance-label">Display</span>
        <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m2 4 4 4 4-4"/></svg>
      </button>
      {open && <div className="appearance-panel" id="appearance-panel" aria-label="Appearance settings">
        <p className="appearance-title">Make it yours.</p>
        <p className="appearance-caption">Your preferences stay on this device.</p>
        <fieldset>
          <legend>Color theme</legend>
          {themes.map(({ value, label, description }) => (
            <label className="appearance-option" key={value}>
              <input type="radio" name="portfolio-theme" value={value} checked={theme === value} onChange={() => setTheme(value)}/>
              <ThemeIcon theme={value}/>
              <span><strong>{label}</strong><small>{description}</small></span>
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Experience</legend>
          {experiences.map(({ value, label, description }) => (
            <label className="appearance-option" key={value}>
              <input type="radio" name="portfolio-experience" value={value} checked={experience === value} onChange={() => setExperience(value)}/>
              <span><strong>{label}</strong><small>{description}</small></span>
            </label>
          ))}
        </fieldset>
        <p className="appearance-caption">Device reduced-motion preferences are always respected.</p>
        <button className="appearance-done" type="button" onClick={() => { setOpen(false); triggerRef.current?.focus(); }}>Done</button>
      </div>}
    </div>
  );
};

export default AppearanceControls;
