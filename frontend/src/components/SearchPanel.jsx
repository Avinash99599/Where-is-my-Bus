import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Search, Mic, MicOff, ArrowUpDown, MapPin } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

const SearchPanel = ({ allStops, onSearch, resultCount }) => {
  const [expanded, setExpanded] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [activeField, setActiveField] = useState(null); // 'from' | 'to'
  const [listening, setListening] = useState(false);
  const panelRef = useRef(null);
  const fromRef = useRef(null);
  const toRef = useRef(null);

  const { t, lang } = useLanguage();

  // Map our UI lang to Web Speech API locale spec
  const voiceLangMap = { en: 'en-IN', te: 'te-IN', hi: 'hi-IN' };
  const voiceLangCode = voiceLangMap[lang] || 'en-IN';

  // Collapse when clicking outside
  useEffect(() => {
    const out = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setExpanded(false);
        setSuggestions([]);
        setActiveField(null);
      }
    };
    document.addEventListener('mousedown', out);
    return () => document.removeEventListener('mousedown', out);
  }, []);

  // Trigger search whenever from/to changes
  useEffect(() => { onSearch(from, to); }, [from, to]); // eslint-disable-line

  const getSugg = (val) =>
    val.trim()
      ? allStops.filter(s => s.toLowerCase().includes(val.toLowerCase())).slice(0, 6)
      : [];

  const handleFrom = (val) => { setFrom(val); setSuggestions(getSugg(val)); setActiveField('from'); };
  const handleTo   = (val) => { setTo(val);   setSuggestions(getSugg(val)); setActiveField('to');   };

  const selectSugg = (name) => {
    if (activeField === 'from') {
      setFrom(name);
      setActiveField('to');
      setSuggestions([]);
      setTimeout(() => toRef.current?.focus(), 50);
    } else {
      setTo(name);
      setSuggestions([]);
      setActiveField(null);
    }
  };

  const swap = () => { const tmp = from; setFrom(to); setTo(tmp); };

  const clearAll = useCallback(() => {
    setFrom(''); setTo(''); setSuggestions([]); onSearch('', '');
  }, [onSearch]);

  const startVoice = useCallback((e) => {
    e.stopPropagation();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert('Voice search requires Chrome or Edge browser.'); return; }
    if (!expanded) setExpanded(true);
    const r = new SR();
    r.lang = voiceLangCode;
    r.continuous = false;
    r.interimResults = false;
    r.onstart  = () => setListening(true);
    r.onend    = () => setListening(false);
    r.onerror  = () => setListening(false);
    r.onresult = (ev) => {
      const txt = ev.results[0][0].transcript;
      const m = txt.match(/(.+?)\s+(to|నుండి|से)\s+(.+)/i);
      if (m) {
        const f = m[1].trim(), t = m[3].trim();
        setFrom(f); setTo(t); onSearch(f, t);
      } else {
        // Fallback: If it couldn't parse the regex, just dump it in 'from'.
        setFrom(txt.trim());
      }
    };
    r.start();
  }, [expanded, onSearch, voiceLangCode]);

  // ── COLLAPSED VIEW ─────────────────────────────────────
  if (!expanded) {
    return (
      <div className="sp-collapsed" ref={panelRef}>
        <div className="sp-collapsed-inner"
          onClick={() => { setExpanded(true); setTimeout(() => fromRef.current?.focus(), 60); }}>
          <Search size={14} className="sp-c-icon" />
          <span className="sp-c-text">
            {from && to ? `${from} → ${to}` : from || to || t.searchPlaceholderText}
          </span>
          {(from || to) && (
            <span className="sp-c-badge">{resultCount}</span>
          )}
        </div>
        <button
          className={`sp-mic-sm ${listening ? 'sp-mic-listening' : ''}`}
          onClick={startVoice} title="Voice search (Chrome/Edge)">
          {listening ? <MicOff size={14} /> : <Mic size={14} />}
        </button>
      </div>
    );
  }

  // ── EXPANDED VIEW ───────────────────────────────────────
  return (
    <div className="sp-expanded" ref={panelRef}>
      {/* FROM */}
      <div className="sp-row">
        <div className="sp-dot sp-dot-green"></div>
        <input
          ref={fromRef}
          className="sp-input"
          placeholder={t.searchFrom}
          value={from}
          onChange={e => handleFrom(e.target.value)}
          onFocus={() => { setActiveField('from'); setSuggestions(getSugg(from)); }}
          autoFocus
        />
        {from && <button className="sp-clear-x" onClick={() => { setFrom(''); onSearch('', to); }}>✕</button>}
      </div>

      {/* Swap divider */}
      <div className="sp-swap-row">
        <div className="sp-swap-line"></div>
        <button className="sp-swap-btn" onClick={swap} title="Swap From ↔ To">
          <ArrowUpDown size={13} />
        </button>
        <div className="sp-swap-line"></div>
      </div>

      {/* TO */}
      <div className="sp-row">
        <div className="sp-dot sp-dot-red"></div>
        <input
          ref={toRef}
          className="sp-input"
          placeholder={t.searchTo}
          value={to}
          onChange={e => handleTo(e.target.value)}
          onFocus={() => { setActiveField('to'); setSuggestions(getSugg(to)); }}
        />
        {to && <button className="sp-clear-x" onClick={() => { setTo(''); onSearch(from, ''); }}>✕</button>}
      </div>

      {/* Autocomplete suggestions */}
      {suggestions.length > 0 && (
        <div className="sp-suggestions">
          {suggestions.map(name => (
             <div key={name} className="sp-sugg-item" onMouseDown={() => selectSugg(name)}>
              <MapPin size={12} className="sp-sugg-pin" />
              <span>{name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="sp-footer">
        <span className="sp-footer-count">
          {from || to
            ? <><strong>{resultCount}</strong> {resultCount !== 1 ? t.routesFound : t.routeFound}</>
            : t.allRoutesMsg}
        </span>
        <div className="sp-footer-right">
          <button className={`sp-voice-btn ${listening ? 'sp-voice-on' : ''}`} onClick={startVoice}>
            {listening
              ? <><MicOff size={13}/><span>{t.listening}</span></>
              : <><Mic size={13}/><span>{t.voice}</span></>
            }
          </button>
          {(from || to) && (
            <button className="sp-clear-all" onClick={clearAll}>{t.clear}</button>
          )}
        </div>
      </div>
    </div>
  );
};
export default SearchPanel;
