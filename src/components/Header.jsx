import { useState, useEffect, useRef, useCallback } from 'react';
import './Header.css';

export default function Header() {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const startedRef = useRef(false);

  // Try to autoplay; if blocked, retry on every user interaction until it works
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.15;
    audio.loop = true;

    const handleInteraction = () => {
      if (startedRef.current) {
        // Already playing — clean up all listeners
        document.removeEventListener('click', handleInteraction, true);
        document.removeEventListener('pointerdown', handleInteraction, true);
        document.removeEventListener('keydown', handleInteraction, true);
        return;
      }
      audio.play().then(() => {
        startedRef.current = true;
        document.removeEventListener('click', handleInteraction, true);
        document.removeEventListener('pointerdown', handleInteraction, true);
        document.removeEventListener('keydown', handleInteraction, true);
      }).catch(() => {});
    };

    // Attempt autoplay first
    audio.play().then(() => {
      startedRef.current = true;
    }).catch(() => {
      // Autoplay blocked — listen for user interaction (capture phase for reliability)
      document.addEventListener('click', handleInteraction, true);
      document.addEventListener('pointerdown', handleInteraction, true);
      document.addEventListener('keydown', handleInteraction, true);
    });

    return () => {
      document.removeEventListener('click', handleInteraction, true);
      document.removeEventListener('pointerdown', handleInteraction, true);
      document.removeEventListener('keydown', handleInteraction, true);
    };
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().catch(() => {});
      startedRef.current = true;
      setPlaying(true);
    }
  }, [playing]);

  return (
    <header className="header">
      <div className="header-decoration left">&#9670; &#9670; &#9670;</div>
      <h1 className="header-title">Pixel Spellcraft</h1>
      <div className="header-decoration right">&#9670; &#9670; &#9670;</div>
      <button className="bgm-toggle" onClick={toggle} title={playing ? 'Mute BGM' : 'Play BGM'}>
        {playing ? '♫' : '♪'}
      </button>
      <audio ref={audioRef} src="/bgm.mp3" preload="auto" />
    </header>
  );
}
