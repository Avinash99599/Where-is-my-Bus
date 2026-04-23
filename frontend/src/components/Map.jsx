import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import { ArrowLeft, Map, Satellite } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

// ─── TILE CONFIGS ─────────────────────────────────────────
const TILES = {
  map: {
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attr: '&copy; <a href="https://carto.com/">Carto</a>',
  },
  satellite: {
    // Google Maps Hybrid (Satellite + Roads/Labels)
    url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    attr: '&copy; Google Maps',
  },
};

// ─── ICONS ────────────────────────────────────────────────
const createRedPinIcon = () => L.divIcon({
  html: `<div class="custom-red-pin"><div class="pin-head"></div><div class="pin-tail"></div></div>`,
  className: '', iconSize: [22, 34], iconAnchor: [11, 34], popupAnchor: [0, -36],
});

const createStopIcon = (variant) => {
  const cfgs = {
    upcoming: { cls: 'stop-dot-upcoming',  sz: 22, anchor: 11 },
    next:     { cls: 'stop-dot-next',      sz: 28, anchor: 14 },
    passed:   { cls: 'stop-dot-passed',    sz: 22, anchor: 11 },
  };
  const { cls, sz, anchor } = cfgs[variant] || cfgs.upcoming;
  const pulse  = variant === 'next' ? `<div class="next-stop-ring"></div>` : '';
  const checkmark = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
  const bus = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="22" height="13" rx="2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>`;
  const arrow = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>`;
  const icon  = variant === 'passed' ? checkmark : variant === 'next' ? arrow : bus;
  return L.divIcon({
    html: `<div class="${cls}">${pulse}${icon}</div>`,
    className: '',
    iconSize: [sz, sz], iconAnchor: [anchor, anchor], tooltipAnchor: [0, -anchor - 2],
  });
};

const createLiveBusIcon = () => L.divIcon({
  html: `<div class="live-bus-icon"><div class="live-pulse-ring"></div>
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="1" y="3" width="22" height="13" rx="2"/>
      <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v9a2 2 0 0 1-2 2h-2"/>
      <circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>
    </svg></div>`,
  className: '', iconSize: [44, 44], iconAnchor: [22, 22], popupAnchor: [0, -26],
});

const createSmallBusIcon = () => L.divIcon({
  html: `<div class="small-bus-icon">
    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none"
      stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="1" y="3" width="22" height="13" rx="2"/>
      <circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>
    </svg></div>`,
  className: '', iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -18],
});

const RED_PIN   = createRedPinIcon();
const UPCOMING  = createStopIcon('upcoming');
const NEXT_STOP = createStopIcon('next');
const PASSED    = createStopIcon('passed');
const LIVE_BUS  = createLiveBusIcon();
const SMALL_BUS = createSmallBusIcon();

// ─── FIT BOUNDS CONTROLLER ────────────────────────────────
const FitBounds = ({ roadRoute }) => {
  const map = useMap();
  const prev = useRef(null);
  useEffect(() => {
    if (roadRoute && roadRoute !== prev.current && roadRoute.length > 1) {
      prev.current = roadRoute;
      try { map.fitBounds(L.latLngBounds(roadRoute), { padding: [55, 55], maxZoom: 14, animate: true }); }
      catch (_) {}
    }
    if (!roadRoute && prev.current) {
      prev.current = null;
      map.flyTo([17.4334, 78.4482], 12, { animate: true });
    }
  }, [roadRoute, map]);
  return null;
};

// ─── STABLE BUS MARKER ────────────────────────────────────
const BusMarker = React.memo(({ bus, isSelected, t, td }) => {
  const markerRef = useRef(null);
  const prevPos = useRef([bus.currentLoc.lat, bus.currentLoc.lng]);
  useEffect(() => {
    if (markerRef.current) {
      const p = [bus.currentLoc.lat, bus.currentLoc.lng];
      if (p[0] !== prevPos.current[0] || p[1] !== prevPos.current[1]) {
        markerRef.current.setLatLng(p);
        prevPos.current = p;
      }
    }
  }, [bus.currentLoc.lat, bus.currentLoc.lng]);

  return (
    <Marker ref={markerRef} position={[bus.currentLoc.lat, bus.currentLoc.lng]}
      icon={isSelected ? LIVE_BUS : SMALL_BUS} zIndexOffset={isSelected ? 1000 : 0}>
      <Popup>
        <div className="popup-content">
          <h3>{bus.id}</h3>
          <p className="route-name">{td(bus.routeName)}</p>
          <div className="status-row">
            <span>{t.next}: <strong>{td(bus.path[bus.targetIndex]?.name) || t.endPoint}</strong></span>
          </div>
          {bus.speedKmh && <div className="status-row" style={{ marginTop: 4 }}>⚡ {bus.speedKmh} km/h</div>}
          <div className="status-row-speed">
            <span className="live-dot"></span>
            <span>{t.liveActive}</span>
          </div>
        </div>
      </Popup>
    </Marker>
  );
});
BusMarker.displayName = 'BusMarker';

// ─── MAP VIEW ─────────────────────────────────────────────
const MapView = ({ buses, selectedBus, roadRoute, routeLoading, stopsWithStates, onBack }) => {
  const [mapView, setMapView] = useState('map');
  const isFocusMode = Boolean(selectedBus);
  const { t, td } = useLanguage();

  return (
    <div className="map-wrapper">
      <MapContainer
        center={[17.4334, 78.4482]} zoom={12}
        className="leaflet-container"
        dragging={true} scrollWheelZoom={true}
        doubleClickZoom={true} touchZoom={true}
        boxZoom={true} keyboard={true} zoomControl={true}
      >
        {/* Tile layer — key forces remount on switch */}
        <TileLayer key={mapView} url={TILES[mapView].url} attribution={TILES[mapView].attr} />
        <FitBounds roadRoute={roadRoute} />

        {/* Road polyline */}
        {isFocusMode && roadRoute && roadRoute.length > 1 && (
          <>
            <Polyline positions={roadRoute} color="#0d47a1" weight={10} opacity={0.12} />
            <Polyline positions={roadRoute} color="#1565C0" weight={5} opacity={0.92}
              lineCap="round" lineJoin="round" />
          </>
        )}

        {/* Stop markers with 4 states */}
        {isFocusMode && stopsWithStates.map((stop, i) => {
          const pos = [stop.lat, stop.lng];
          if (stop.state === 'start' || stop.state === 'end') {
            return (
              <Marker key={`s${i}`} position={pos} icon={RED_PIN} zIndexOffset={600}>
                <Tooltip permanent direction={stop.state === 'start' ? 'right' : 'left'}
                  className="pin-label-tooltip">
                  <div className="pin-tooltip-inner">
                    <span className="pin-tooltip-type">{stop.state === 'start' ? t.startPoint : t.endPoint}</span>
                    <span className="pin-tooltip-name">{td(stop.name)}</span>
                  </div>
                </Tooltip>
              </Marker>
            );
          }
          if (stop.state === 'next') {
            return (
              <Marker key={`s${i}`} position={pos} icon={NEXT_STOP} zIndexOffset={700}>
                <Tooltip permanent direction="top" className="next-stop-tooltip">
                  <div className="next-stop-tooltip-inner">
                    <span className="nst-label">▶ {t.nextStop}</span>
                    <span className="nst-name">{td(stop.name)}</span>
                    {stop.arrivalTime && <span className="nst-time">{td(stop.arrivalTime)}</span>}
                  </div>
                </Tooltip>
              </Marker>
            );
          }
          if (stop.state === 'passed') {
            return (
              <Marker key={`s${i}`} position={pos} icon={PASSED} zIndexOffset={200} opacity={0.65}>
                <Tooltip direction="top" className="stop-hover-tooltip">
                  <span className="stt-passed">✓ {td(stop.name)}</span>
                </Tooltip>
              </Marker>
            );
          }
          return (
            <Marker key={`s${i}`} position={pos} icon={UPCOMING} zIndexOffset={400}>
              <Tooltip direction="top" className="stop-hover-tooltip">
                <span className="stt-name">{td(stop.name)}</span>
                {stop.arrivalTime && <span className="stt-time"> · {td(stop.arrivalTime)}</span>}
              </Tooltip>
            </Marker>
          );
        })}

        {/* Bus markers */}
        {isFocusMode
          ? <BusMarker key={selectedBus.id} bus={selectedBus} isSelected={true} t={t} td={td} />
          : buses.map(bus => <BusMarker key={bus.id} bus={bus} isSelected={false} t={t} td={td} />)
        }
      </MapContainer>

      {/* ── Floating info banner ── */}
      {selectedBus && (
        <div className="map-info-banner">
          <span className="map-bus-chip">{selectedBus.id}</span>
          <div className="map-info-center">
            <span className="map-route-title">{td(selectedBus.routeName)}</span>
            <span className="live-badge-banner">{t.live}</span>
          </div>
          <div className="map-info-meta">
            <span>⚡ {selectedBus.speedKmh || 35} km/h</span>
            <span className="meta-dot">·</span>
            <span>🕐 {t.justNow}</span>
          </div>
        </div>
      )}

      {/* ── Back to all buses ── */}
      {isFocusMode && (
        <button className="back-to-all-btn" onClick={onBack}>
          <ArrowLeft size={15} />
          <span>{t.backToAll}</span>
        </button>
      )}

      {/* ── Map / Satellite toggle ── */}
      <div className="map-view-toggle">
        <button className={mapView === 'map' ? 'mvt-active' : ''} onClick={() => setMapView('map')}>
          <Map size={13} /> {t.map}
        </button>
        <button className={mapView === 'satellite' ? 'mvt-active' : ''} onClick={() => setMapView('satellite')}>
          🛰️ {t.satellite}
        </button>
      </div>

      {/* ── Route loading indicator ── */}
      {routeLoading && (
        <div className="map-route-badge"><div className="spinner-sm"></div>{t.loadingRoute}</div>
      )}
    </div>
  );
};

export default MapView;
