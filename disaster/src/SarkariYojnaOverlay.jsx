import React, { useEffect, useRef, useState } from 'react';
import './SarkariYojnaOverlay.css';

const YOJNA_SCHEMES = [
  {
    title: 'Pradhan Mantri Free Server Crash Yojna',
    image: '/neta1.png',
    slogan: 'Server uptime: 0.01% — a historic milestone in scheduled maintenance.',
  },
  {
    title: 'Har Ghar Captcha Yojna',
    image: '/neta2.png',
    slogan: 'One household, one more CAPTCHA. Har click mein vikas.',
  },
  {
    title: 'Mukhyamantri Mouse Tod Yojna',
    image: '/neta3.png',
    slogan: 'Empowering every cursor to take the scenic route.',
  },
  {
    title: 'Digital Pariksha Waiting List Yojna',
    image: '/neta4.png',
    slogan: 'A waiting list for every waiting list. Patience for all.',
  },
  {
    title: 'Atmanirbhar Scrollbar Yojna',
    image: '/neta5.png',
    slogan: 'Scroll independently. Refresh proudly. Repeat indefinitely.',
  },
];

const FALLBACK_PALETTES = [
  { background: '#e8dcc5', jacket: '#26384a', shirt: '#f5f0e8' },
  { background: '#e5e9dd', jacket: '#4a3444', shirt: '#f6f1e8' },
  { background: '#dce8e7', jacket: '#315b58', shirt: '#f5f0e8' },
  { background: '#e9e1d4', jacket: '#4c4a3f', shirt: '#f6f1e8' },
  { background: '#e5dfe8', jacket: '#38475c', shirt: '#f5f0e8' },
];

function FallbackPortrait({ variant }) {
  const palette = FALLBACK_PALETTES[variant % FALLBACK_PALETTES.length];

  return (
    <svg viewBox="0 0 160 220" width="100%" height="100%" aria-hidden="true">
      <rect width="160" height="220" fill={palette.background} />
      <circle cx="80" cy="72" r="37" fill="#d5a681" />
      <path d="M43 69c1-30 17-47 38-47 22 0 36 17 37 45-10-10-23-15-38-15-14 0-27 6-37 17Z" fill="#4a3b32" />
      <path d="M29 220c3-42 19-66 51-72l21 13 22-13c27 7 39 34 42 72Z" fill={palette.jacket} />
      <path d="m63 146 17 22 17-22 12 10-15 24H67l-16-24Z" fill={palette.shirt} />
      <path d="m76 171 8 0 7 49H69Z" fill="#8d3033" />
      <path d="M64 76h9m14 0h9" stroke="#48372e" strokeWidth="3" strokeLinecap="round" />
      <path d="M72 96c5 4 11 4 16 0" fill="none" stroke="#7d493b" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PoliticianPortrait({ src, alt, variant, className, style }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className={className} role="img" aria-label={alt} style={style}>
      {imageFailed ? (
        <FallbackPortrait variant={variant} />
      ) : (
        <img
          src={src}
          alt=""
          onError={() => setImageFailed(true)}
          style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
        />
      )}
    </div>
  );
}

export default function SarkariYojnaOverlay() {
  const [schemeIndex, setSchemeIndex] = useState(0);
  const [popupVisible, setPopupVisible] = useState(true);
  const [escapeWarning, setEscapeWarning] = useState(false);
  const closeButtonRef = useRef(null);
  const activeScheme = YOJNA_SCHEMES[schemeIndex];

  useEffect(() => {
    if (popupVisible) return undefined;

    const timeoutId = window.setTimeout(() => {
      setSchemeIndex((index) => (index + 1) % YOJNA_SCHEMES.length);
      setPopupVisible(true);
    }, 45000);

    return () => window.clearTimeout(timeoutId);
  }, [popupVisible]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setEscapeWarning(true);
        setPopupVisible(true);
      } else if (event.key === 'Tab' && popupVisible) {
        event.preventDefault();
        closeButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [popupVisible]);

  useEffect(() => {
    if (!popupVisible) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [popupVisible]);

  useEffect(() => {
    if (!escapeWarning) return undefined;
    const timeoutId = window.setTimeout(() => setEscapeWarning(false), 3500);
    return () => window.clearTimeout(timeoutId);
  }, [escapeWarning]);

  const posters = [
    { image: '/neta1.png', alt: 'Sarkari poster portrait 1', variant: 0, side: 'left', vertical: 'top' },
    { image: '/neta2.png', alt: 'Sarkari poster portrait 2', variant: 1, side: 'left', vertical: 'bottom' },
    { image: '/neta3.png', alt: 'Sarkari poster portrait 3', variant: 2, side: 'right', vertical: 'top' },
    { image: '/neta4.png', alt: 'Sarkari poster portrait 4', variant: 3, side: 'right', vertical: 'bottom' },
  ];

  return (
    <div className="sarkari-yojna-overlay" style={{ position: 'fixed', inset: 0, zIndex: 950, pointerEvents: 'none' }}>
      {posters.map((poster) => (
        <PoliticianPortrait
          key={poster.image}
          src={poster.image}
          alt={poster.alt}
          variant={poster.variant}
          className={`sarkari-yojna-poster ${poster.side} ${poster.vertical}`}
        />
      ))}

      <PoliticianPortrait
        src="/neta5.png"
        alt="Sarkari poster watermark portrait"
        variant={4}
        className="sarkari-yojna-watermark"
      />

      {popupVisible && (
        <div
          className="sarkari-yojna-backdrop"
          onWheel={(event) => {
            if (event.target === event.currentTarget) event.preventDefault();
          }}
          onTouchMove={(event) => {
            if (event.target === event.currentTarget) event.preventDefault();
          }}
          style={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100vh',
            zIndex: 950,
            background: 'rgba(0, 0, 0, 0.82)',
            pointerEvents: 'auto',
          }}
        >
          <aside
            className="sarkari-yojna-poster-frame"
            role="dialog"
            aria-modal="true"
            aria-label="Bharat Sarkar Yojna announcement"
          >
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close Sarkari Yojna"
              className="sarkari-yojna-close"
              onClick={() => setPopupVisible(false)}
            >
              [X]
            </button>
            <header className="sarkari-yojna-poster-header">
              <h2>🇮🇳 BHARAT SARKAR — JANHIT MEIN JAARI</h2>
            </header>
            <p className="sarkari-yojna-poster-kicker">राष्ट्रीय डिजिटल जनहित घोषणा • PUBLIC SERVICE PORTAL</p>
            <h1 className="sarkari-yojna-headline">{activeScheme.title}</h1>
            <div className="sarkari-yojna-poster-content">
              <PoliticianPortrait
                src={activeScheme.image}
                alt={`${activeScheme.title} portrait`}
                variant={schemeIndex}
                className="sarkari-yojna-hero-portrait"
              />
              <div className="sarkari-yojna-achievements">
                <h3>JANHIT ACHIEVEMENTS</h3>
                <p className="sarkari-yojna-slogan">{activeScheme.slogan}</p>
                <ul>
                  <li>Forms processed successfully, including all enthusiastic refreshes.</li>
                  <li>Waiting time proudly shared equally among all applicants.</li>
                  <li>Every click brings the portal one step closer to loading.</li>
                </ul>
                <strong className="sarkari-yojna-motto">SABKA FORM • SABKA WAIT • SABKA VIKAS</strong>
              </div>
            </div>
            <footer className="sarkari-yojna-poster-footer">
              An official-looking announcement for entertainment. Please wait patiently.
            </footer>
            {escapeWarning && (
              <div className="sarkari-yojna-escape-warning" role="status">
                Esc key is reserved for VIPs only. Please click [X].
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
