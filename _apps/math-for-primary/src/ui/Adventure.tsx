import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import { useProgress } from '../state/ProgressContext';
import { playSound, stopSounds, type SoundName } from '../lib/sound';
import { Icon } from './Icon';
import {Emblem} from './Emblem';

/** The playground dragon, wherever the app needs a friendly face. */
export function AdventureBuddy({ happy = false, className = '' }: { happy?: boolean; className?: string }) {
  return <Emblem happy={happy} className={`adventure-buddy ${className}`} />;
}

export function SoundToggle({ compact = false }: { compact?: boolean }) {
  const { progress, updateSettings } = useProgress();
  const enabled = progress.settings.sound;
  return <button type="button" className={`sound-toggle ${compact ? 'compact' : ''}`} data-no-tap="true" aria-label={enabled ? 'Mute sound effects' : 'Turn on sound effects'} aria-pressed={enabled} title={enabled ? 'Mute sound effects' : 'Turn on sound effects'} onClick={() => {
    updateSettings({ sound: !enabled });
    if (enabled) stopSounds(); else playSound('toggle', true);
  }}><span className="sound-symbol"><Icon name="speaker" size={20} />{!enabled && <i />}</span>{!compact && <span>Sound {enabled ? 'on' : 'off'}</span>}</button>;
}

const MOTION_KEY = 'math-for-primary.reduced-motion';
const FeedbackSoundContext = createContext(false);
export function useFeedbackSound() {
  const enabled = useContext(FeedbackSoundContext);
  return (name: SoundName) => playSound(name, enabled);
}
export function Experience({ children }: { children: ReactNode }) {
  const { progress } = useProgress();
  useEffect(() => {
    const click = (event: MouseEvent) => {
      const element = event.target instanceof Element ? event.target.closest('button, a, summary, [role="button"]') : null;
      if (!element || element.closest('[data-no-tap]') || element.matches(':disabled, [aria-disabled="true"]')) return;
      playSound(element.hasAttribute('data-hint') ? 'hint' : 'tap', progress.settings.sound);
    };
    document.addEventListener('click', click, true);
    return () => document.removeEventListener('click', click, true);
  }, [progress.settings.sound]);
  useEffect(() => {
    try { document.documentElement.dataset.motion = localStorage.getItem(MOTION_KEY) === 'reduced' ? 'reduced' : 'full'; } catch { /* OS preference still applies. */ }
  }, []);
  return <FeedbackSoundContext.Provider value={progress.settings.sound}>{children}</FeedbackSoundContext.Provider>;
}

export function MotionToggle() {
  const [reduced, setReduced] = useState(() => { try { return localStorage.getItem(MOTION_KEY) === 'reduced'; } catch { return false; } });
  useEffect(() => {
    const sync = () => setReduced(document.documentElement.dataset.motion === 'reduced');
    window.addEventListener('math-motion-change', sync);
    return () => window.removeEventListener('math-motion-change', sync);
  }, []);
  return <button type="button" className="motion-toggle" aria-pressed={reduced} onClick={() => {
    const value = !reduced; setReduced(value); document.documentElement.dataset.motion = value ? 'reduced' : 'full';
    window.dispatchEvent(new Event('math-motion-change'));
    try { localStorage.setItem(MOTION_KEY, value ? 'reduced' : 'full'); } catch { /* Optional preference. */ }
  }}><Icon name={reduced ? 'play' : 'sparkle'} size={18}/>{reduced ? 'Animations paused' : 'Pause animations'}</button>;
}

export function Celebration({ complete = false }: { complete?: boolean }) {
  return <div className={`adventure-confetti ${complete ? 'complete' : ''}`} aria-hidden="true">{Array.from({ length: complete ? 28 : 12 }, (_, i) => <i key={i} style={{ '--i': i, '--x': `${(i * 37 + 11) % 100}%`, '--turn': `${i % 2 ? 230 : -190}deg`, '--delay': `${i % 7 * .055}s`, '--confetti': ['#ffc21f', '#14b88f', '#ff6b4a', '#a08bff', '#45a6ff'][i % 5] } as CSSProperties}></i>)}</div>;
}

export function CompletionParty() {
  const { progress } = useProgress();
  // Celebrate arrival once, including React StrictMode's effect replay.
  const celebrated = useRef(false);
  useEffect(() => { if (celebrated.current) return; celebrated.current = true; playSound('complete', progress.settings.sound); }, []);
  return <Celebration complete />;
}
