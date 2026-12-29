import React, { useEffect, useRef, useState } from 'react';

type ConnectionPreference = { saveData?: boolean };

const CinematicBackground: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [allowedMotion, setAllowedMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & { connection?: ConnectionPreference }).connection;
    const sync = () => {
      setEnabled(root.dataset.experience === 'cinematic');
      setAllowedMotion(!media.matches && !connection?.saveData);
    };
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['data-experience'] });
    media.addEventListener('change', sync);
    sync();
    return () => {
      observer.disconnect();
      media.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    setPaused(false);
  }, [enabled]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const syncPlayback = () => {
      if (paused || document.hidden) video.pause();
      else void video.play().catch(() => { /* The static poster remains visible. */ });
    };
    document.addEventListener('visibilitychange', syncPlayback);
    syncPlayback();
    return () => document.removeEventListener('visibilitychange', syncPlayback);
  }, [enabled, allowedMotion, paused]);

  if (!enabled) return null;

  return (
    <>
      <div className="cinematic-background" aria-hidden="true">
        {allowedMotion && <video ref={videoRef} className="cinematic-video" autoPlay muted loop playsInline preload="none" poster="/cinematic-aurora.jpg" aria-hidden="true">
          <source src="/cinematic-aurora.mp4" type="video/mp4"/>
        </video>}
        <div className="cinematic-veil"/>
      </div>
      {allowedMotion && <button type="button" className="cinematic-pause" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
        <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span> {paused ? 'Play background' : 'Pause background'}
      </button>}
    </>
  );
};

export default CinematicBackground;
