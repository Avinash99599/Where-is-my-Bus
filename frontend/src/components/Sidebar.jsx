import React from 'react';
import { MapPin, Clock, ChevronRight, Bus, Info, ArrowLeft, CheckCircle, Globe } from 'lucide-react';
import SearchPanel from './SearchPanel';
import { useLanguage } from '../LanguageContext';

const STATE_COLORS = {
  start: '#E53935', end: '#E53935', next: '#F97316', upcoming: '#FBC02D', passed: '#9CA3AF',
};

const getEta = (bus) => Math.max(2, (bus.path.length - bus.targetIndex) * 4);

// ── Brand strip (always visible at top of sidebar) ────────
const BrandStrip = ({ t, lang, changeLang }) => (
  <div className="brand-strip">
    <div className="brand-inner">
      <div className="brand-icon-wrap">
        <Bus size={22} color="white" />
      </div>
      <div className="brand-text">
        <div className="brand-title">{t.appTitle}</div>
      </div>
      <div className="lang-toggle">
        <Globe size={13} color="rgba(255,255,255,0.7)" />
        <select value={lang} onChange={(e) => changeLang(e.target.value)}>
          <option value="en">EN</option>
          <option value="te">తెలుగు</option>
          <option value="hi">हिन्दी</option>
        </select>
      </div>
    </div>
  </div>
);

const Sidebar = ({
  buses, allBusCount, selectedBus, setSelectedBus,
  stopsWithStates, nextStop, nextStopEta, passedStops,
  allStopNames, onSearch, filteredCount,
}) => {
  const { t, lang, changeLang, td } = useLanguage();

  // ──────────── FOCUS MODE ─────────────────────────────────
  if (selectedBus) {
    return (
      <div className="sidebar">
        <BrandStrip t={t} lang={lang} changeLang={changeLang} />

        <div className="focus-header">
          <button className="focus-back-btn" onClick={() => setSelectedBus(null)}>
            <ArrowLeft size={16} /><span>{t.allBuses}</span>
          </button>
          <div className="focus-route-badge">{selectedBus.routeId}</div>
        </div>

        <div className="focus-route-name">{td(selectedBus.routeName)}</div>

        <div className="focus-live-row">
          <div className="live-pill"><span className="live-dot-sm"></span>{t.live}</div>
          <span className="focus-speed">⚡ {selectedBus.speedKmh || 35} km/h</span>
        </div>

        {/* Next Stop Card */}
        {nextStop && (
          <div className="next-stop-card">
            <div className="nsc-header">
              <span className="nsc-icon">▶</span>
              <span className="nsc-label">{t.nextStop}</span>
            </div>
            <div className="nsc-name">{td(nextStop)}</div>
            {nextStopEta && <div className="nsc-eta">{t.arrivingIn} ~ {nextStopEta} {t.mins}</div>}
          </div>
        )}

        {/* Passed stops chips */}
        {passedStops.length > 0 && (
          <div className="passed-section">
            <div className="passed-section-label">
              <CheckCircle size={12} /> {t.passedStops}
            </div>
            <div className="passed-stop-tags">
              {passedStops.map(name => (
                <span key={name} className="passed-tag">{td(name)}</span>
              ))}
            </div>
          </div>
        )}

        {/* Vertical stop list */}
        <div className="focus-stops-divider">{t.allStops} ({stopsWithStates.length})</div>
        <div className="focus-stop-list">
          {stopsWithStates.map((stop, i) => (
            <div key={i} className={`fsl-item fsl-${stop.state}`}>
              <div className="fsl-indicator-col">
                <div className="fsl-dot" style={{ background: STATE_COLORS[stop.state] }}>
                  {stop.state === 'passed' && <CheckCircle size={11} color="white" strokeWidth={3} />}
                  {stop.state === 'next'   && <span className="fsl-arrow">▶</span>}
                </div>
                {i < stopsWithStates.length - 1 && (
                  <div className="fsl-line" style={{ background: stop.state === 'passed' ? '#E5E7EB' : '#DBEAFE' }} />
                )}
              </div>
              <div className="fsl-content">
                <div className="fsl-name">{td(stop.name)}</div>
                <div className="fsl-meta">
                  {stop.state === 'passed'   && <span className="fsl-tag-passed">{t.passed}</span>}
                  {stop.state === 'next'     && <span className="fsl-tag-next">{t.nextStop}</span>}
                  {stop.state === 'start'    && <span className="fsl-tag-start">{t.start}</span>}
                  {stop.state === 'end'      && <span className="fsl-tag-end">{t.end}</span>}
                  {stop.arrivalTime && stop.state !== 'passed' && (
                    <span className="fsl-time">{td(stop.arrivalTime.replace(/:00 /g, ' '))}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ──────────── OVERVIEW MODE ──────────────────────────────
  return (
    <div className="sidebar">
      <BrandStrip t={t} lang={lang} changeLang={changeLang} />

      {/* Logo + Search */}
      <div className="sidebar-top">
        <div className="sidebar-logo">
          <div className="logo-icon-wrap"><Bus size={20} color="white" /></div>
          <div>
            <h1>{t.appTitle.replace('!', '')}</h1>
            <p>{allBusCount} {t.activeBuses}</p>
          </div>
        </div>
        {/* Smart search panel */}
        <SearchPanel
          allStops={allStopNames}
          onSearch={onSearch}
          resultCount={filteredCount}
        />
      </div>

      {/* Bus list */}
      <div className="bus-list">
        {buses.map(bus => (
          <div key={bus.id} className="bus-card">
            <div className="bus-card-header">
              <div className="bus-id-badge"><Bus size={12} /><span>{bus.id}</span></div>
              <div className="live-pill"><span className="live-dot-sm"></span>{t.live}</div>
            </div>
            <div className="bus-route-name">{td(bus.routeName)}</div>
            <div className="bus-details">
              <div className="detail-item">
                <Clock size={12} className="detail-icon" />
                <span>{t.next}: <strong>{td(bus.path[bus.targetIndex]?.name) || t.end}</strong></span>
              </div>
              <div className="detail-item">
                <MapPin size={12} className="detail-icon" />
                <span>{t.eta}: ~ {getEta(bus)} {t.mins}</span>
              </div>
            </div>
            <button className="view-details-btn" onClick={() => setSelectedBus(bus)}>
              {t.viewRoute} <ChevronRight size={15} />
            </button>
          </div>
        ))}
        {buses.length === 0 && (
          <div className="empty-state">
            <div style={{ fontSize: 32, marginBottom: 8 }}>🔍</div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{t.noRoutes}</div>
            <div style={{ fontSize: 12 }}>{t.tryDifferent}</div>
          </div>
        )}
      </div>

      <div className="sidebar-hint">
        <Info size={14} />
        <span>{t.sidebarHint}</span>
      </div>
    </div>
  );
};

export default Sidebar;
