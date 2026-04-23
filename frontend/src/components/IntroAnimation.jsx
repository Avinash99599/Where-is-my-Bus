import React, { useEffect, useState, useCallback } from 'react';
import { useLanguage } from '../LanguageContext';

const STARS = [
  {cx:5,cy:8,r:1.5},{cx:12,cy:22,r:1},{cx:21,cy:5,r:2},{cx:30,cy:18,r:1.2},
  {cx:40,cy:10,r:1.8},{cx:48,cy:25,r:1},{cx:58,cy:6,r:2.2},{cx:65,cy:20,r:1.5},
  {cx:73,cy:12,r:1},{cx:82,cy:28,r:1.8},{cx:88,cy:8,r:1.2},{cx:93,cy:18,r:2},
  {cx:15,cy:35,r:1},{cx:35,cy:30,r:1.5},{cx:55,cy:38,r:1},{cx:70,cy:32,r:1.8},
  {cx:85,cy:40,r:1.2},{cx:95,cy:15,r:1.5},
];

const BUILDINGS = [
  [0,120,55,80],[65,70,35,150],[108,90,75,130],[192,45,28,175],
  [228,78,58,142],[296,115,42,105],[345,52,48,165],[400,30,24,190],
  [432,82,62,138],[502,58,36,162],[546,95,52,125],[606,48,42,172],
  [656,85,68,140],[732,38,28,182],[768,68,56,152],[832,108,48,112],
  [888,52,36,168],[932,72,62,148],[1002,42,40,178],[1050,85,52,135],
  [1110,58,46,162],[1164,95,36,125],
];
const WINDOWS = [
  [70,90],[82,90],[70,110],[350,68],[362,68],[612,62],[624,62],
  [893,66],[906,66],[1007,58],[1019,58],
];
const BUILDING_COLORS = ['#162447','#1a2a5e','#1f3472'];

const IntroAnimation = ({ onComplete }) => {
  const [phase, setPhase] = useState('show');
  const { t } = useLanguage();

  const dismiss = useCallback(() => {
    if (phase === 'fadeout') return;
    setPhase('fadeout');
    setTimeout(onComplete, 700);
  }, [phase, onComplete]);

  useEffect(() => {
    const time = setTimeout(dismiss, 3800);
    return () => clearTimeout(time);
  }, []); // eslint-disable-line

  // Helper to split "WHERE IS MY BUS!" to style parts (like the word "BUS!" in orange if needed)
  // For now, applying the style to the whole title or just the last word based on standard string matching.
  const renderTitle = () => {
    const titleObj = t.appTitle;
    let mainT = titleObj;
    let liveWord = '';
    // If the title ends with an exclamation mark, let's just make the last word coloured.
    const words = titleObj.split(' ');
    if (words.length > 1) {
      liveWord = words.pop();
      mainT = words.join(' ') + ' ';
    }
    return <>{mainT}<span className="intro-live-word">{liveWord}</span></>;
  };

  return (
    <div className={`intro-screen ${phase === 'fadeout' ? 'intro-fadeout' : ''}`} onClick={dismiss}>
      {/* ── Twinkling star field ── */}
      <svg className="intro-stars-svg" viewBox="0 0 100 50" preserveAspectRatio="xMidYMid slice">
        {STARS.map((s, i) => (
          <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill="white"
            opacity={0.5 + (i % 3) * 0.17}
            style={{ animation: `starTwinkle ${1.4 + (i % 3) * 0.8}s ease-in-out ${(i % 5) * 0.4}s infinite` }}
          />
        ))}
      </svg>

      {/* ── Brand block ── */}
      <div className="intro-brand">
        <div className="intro-logo-ring">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="3" width="22" height="13" rx="2"/>
            <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v9a2 2 0 0 1-2 2h-2"/>
            <circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>
          </svg>
        </div>
        <h1 className="intro-heading">{renderTitle()}</h1>
        <p className="intro-tagline">{t.tagline}</p>
        <div className="intro-gps-badge">
          <span className="intro-badge-dot"></span>
          {t.gpsBadge}
        </div>
      </div>

      {/* ── City scene at bottom ── */}
      <div className="intro-bottom-scene">
        {/* Skyline */}
        <svg className="intro-skyline" viewBox="0 0 1200 220" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          {BUILDINGS.map(([x, y, w, h], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} fill={BUILDING_COLORS[i % 3]} />
          ))}
          {WINDOWS.map(([x, y], i) => (
            <rect key={i} x={x} y={y} width={5} height={4} fill="#ffd700" opacity={0.35 + (i % 3) * 0.2}/>
          ))}
        </svg>

        {/* Road */}
        <div className="intro-road">
          <div className="intro-road-dash"></div>
        </div>

        {/* Animated bus */}
        <div className="intro-bus-container">
          <div className="bus-exhaust">
            <div className="exhaust-puff ep1"></div>
            <div className="exhaust-puff ep2"></div>
            <div className="exhaust-puff ep3"></div>
          </div>

          {/* Detailed bus SVG */}
          <svg viewBox="0 0 210 92" width="236" height="92"
            xmlns="http://www.w3.org/2000/svg" overflow="visible">
            <defs>
              <linearGradient id="busBody" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FBBF24"/>
                <stop offset="50%" stopColor="#F59E0B"/>
                <stop offset="100%" stopColor="#D97706"/>
              </linearGradient>
              <radialGradient id="hlBeam" cx="0%" cy="50%" r="100%">
                <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.5"/>
                <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0"/>
              </radialGradient>
              <filter id="hlGlow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
            {/* Ground shadow */}
            <ellipse cx="100" cy="88" rx="90" ry="5" fill="rgba(0,0,0,0.18)"/>
            {/* Headlight beam */}
            <polygon points="196,32 250,8 250,74 196,58" fill="url(#hlBeam)" opacity="0.8"/>
            {/* ── BODY ── */}
            <rect x="4" y="5" width="190" height="58" rx="9" fill="url(#busBody)"/>
            <rect x="4" y="5" width="190" height="18" rx="7" fill="#D97706"/>
            <rect x="4" y="19" width="190" height="4" fill="#B45309" opacity="0.5"/>
            <rect x="4" y="59" width="164" height="4" rx="1" fill="#B45309" opacity="0.55"/>
            {/* ── FRONT SECTION ── */}
            <rect x="172" y="5" width="22" height="58" rx="7" fill="#B45309"/>
            <rect x="173" y="8" width="18" height="28" rx="4" fill="#7DD3FC" opacity="0.88"/>
            <rect x="174" y="9" width="5" height="24" rx="2" fill="white" opacity="0.22"/>
            <rect x="170" y="12" width="9" height="7" rx="2" fill="#B45309"/>
            <rect x="171" y="13" width="6" height="5" rx="1" fill="#7DD3FC" opacity="0.5"/>
            <rect x="172" y="59" width="22" height="6" rx="2" fill="#78350F"/>
            <rect x="186" y="30" width="12" height="20" rx="3" fill="#FEF3C7" filter="url(#hlGlow)" className="bus-headlight"/>
            <ellipse cx="192" cy="40" rx="5" ry="8" fill="white" opacity="0.9" filter="url(#hlGlow)" className="bus-headlight"/>
            {/* ── SIDE WINDOWS (5) ── */}
            {[14, 46, 78, 108, 136].map((x, i) => (
              <g key={i}>
                <rect x={x} y={8} width="22" height="18" rx="3" fill="#BAE6FD" opacity="0.9"/>
                <rect x={x+1} y={9} width="6" height="15" rx="2" fill="white" opacity="0.22"/>
              </g>
            ))}
            {/* ── DOOR ── */}
            <rect x="5" y="30" width="18" height="30" rx="3" fill="#92400E"/>
            <rect x="7" y="32" width="14" height="18" rx="2" fill="#7DD3FC" opacity="0.65"/>
            <circle cx="23" cy="46" r="2.5" fill="#D97706"/>
            {/* ── BRANDING REMOVED NO TSRTC ── */}
            <circle cx="60" cy="42" r="12" fill="white" opacity="0.3"/>
            <rect x="80" y="38" width="60" height="8" rx="4" fill="white" opacity="0.3"/>
            <rect x="42" y="55" width="92" height="2.5" rx="1" fill="white" opacity="0.25"/>
            {/* ── REAR WHEEL ── */}
            <g className="bus-wheel-group">
              <circle cx="36" cy="74" r="14" fill="#111827"/>
              <circle cx="36" cy="74" r="9"  fill="#374151"/>
              <circle cx="36" cy="74" r="3.5" fill="#6B7280"/>
              <line x1="36" y1="60" x2="36" y2="88" stroke="#4B5563" strokeWidth="2"/>
              <line x1="23.9" y1="67" x2="48.1" y2="81" stroke="#4B5563" strokeWidth="2"/>
              <line x1="23.9" y1="81" x2="48.1" y2="67" stroke="#4B5563" strokeWidth="2"/>
            </g>
            {/* ── FRONT WHEEL ── */}
            <g className="bus-wheel-group">
              <circle cx="162" cy="74" r="14" fill="#111827"/>
              <circle cx="162" cy="74" r="9"  fill="#374151"/>
              <circle cx="162" cy="74" r="3.5" fill="#6B7280"/>
              <line x1="162" y1="60" x2="162" y2="88" stroke="#4B5563" strokeWidth="2"/>
              <line x1="149.9" y1="67" x2="174.1" y2="81" stroke="#4B5563" strokeWidth="2"/>
              <line x1="149.9" y1="81" x2="174.1" y2="67" stroke="#4B5563" strokeWidth="2"/>
            </g>
          </svg>
        </div>
      </div>
      <div className="intro-skip-hint">{t.skipIntro}</div>
    </div>
  );
};
export default IntroAnimation;
