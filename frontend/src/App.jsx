import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import MapView from './components/Map';
import Sidebar from './components/Sidebar';
import StopsPanel from './components/StopsPanel';
import IntroAnimation from './components/IntroAnimation';
import 'leaflet/dist/leaflet.css';
import { useLanguage } from './LanguageContext';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
const routeCache = {};

async function fetchRoadRoute(path) {
  const wp = path.map(s => `${s.lng},${s.lat}`).join(';');
  const res = await axios.get(
    `https://router.project-osrm.org/route/v1/driving/${wp}?overview=full&geometries=geojson`
  );
  if (res.data.code !== 'Ok') throw new Error('OSRM error');
  return res.data.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
}

function generateStopTimes(path) {
  const now = new Date();
  let mins = 0;
  return path.map((stop, i) => {
    if (i > 0) mins += Math.floor(5 + Math.random() * 5);
    const t = new Date(now.getTime() + mins * 60000);
    return {
      ...stop,
      arrivalTime: t.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
    };
  });
}

function calcEta(bus) {
  if (!bus || bus.targetIndex === 0) return null;
  const target = bus.path[bus.targetIndex];
  if (!target) return 2;
  const dist = Math.sqrt(
    Math.pow(target.lat - bus.currentLoc.lat, 2) +
    Math.pow(target.lng - bus.currentLoc.lng, 2)
  );
  const ticks = dist / (bus.speed || 0.00015);
  return Math.max(1, Math.min(Math.ceil((ticks * 3) / 60), 15));
}

function App() {
  const [introComplete, setIntroComplete] = useState(false);
  const [buses, setBuses] = useState([]);
  const [selectedBus, setSelectedBus] = useState(null);
  const [roadRoute, setRoadRoute] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [stopsWithTimes, setStopsWithTimes] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [searchFrom, setSearchFrom] = useState('');
  const [searchTo, setSearchTo] = useState('');
  const lastRouteId = useRef(null);

  const { td } = useLanguage();

  // All unique stop names for autocomplete — recomputed only when route count changes
  const allStopNames = useMemo(() => {
    const s = new Set();
    buses.forEach(b => b.path.forEach(p => s.add(td(p.name))));
    return Array.from(s).sort();
  }, [buses.length, td]); // eslint-disable-line

  // Filter buses by From/To search — runs on every socket update
  const filteredBuses = useMemo(() => {
    if (!searchFrom && !searchTo) return buses;
    return buses.filter(bus => {
      const names = bus.path.map(p => td(p.name).toLowerCase());
      const fm = !searchFrom || names.some(n => n.includes(searchFrom.toLowerCase()));
      const tm = !searchTo   || names.some(n => n.includes(searchTo.toLowerCase()));
      return fm && tm;
    });
  }, [buses, searchFrom, searchTo, td]);

  // Stable callback — from/to are params, not closure vars
  const handleSearch = useCallback((from, to) => {
    setSearchFrom(from);
    setSearchTo(to);
  }, []);

  // Stop states — reactive to live targetIndex
  const stopsWithStates = useMemo(() => {
    if (!selectedBus || !stopsWithTimes.length) return [];
    const len = selectedBus.path.length;
    return stopsWithTimes.map((stop, i) => {
      if (i === 0) return { ...stop, state: 'start' };
      if (i === len - 1) return { ...stop, state: 'end' };
      if (selectedBus.targetIndex === 0) return { ...stop, state: 'upcoming' };
      if (i < selectedBus.targetIndex) return { ...stop, state: 'passed' };
      if (i === selectedBus.targetIndex) return { ...stop, state: 'next' };
      return { ...stop, state: 'upcoming' };
    });
  }, [selectedBus?.targetIndex, stopsWithTimes]);

  const nextStopEta = useMemo(() => calcEta(selectedBus), [
    selectedBus?.currentLoc?.lat,
    selectedBus?.currentLoc?.lng,
    selectedBus?.targetIndex,
  ]);

  const passedStops = useMemo(
    () => stopsWithStates.filter(s => s.state === 'passed').map(s => s.name),
    [stopsWithStates]
  );

  const nextStop = selectedBus?.path[selectedBus.targetIndex]?.name;

  const loadRoute = useCallback(async (bus) => {
    if (!bus) { setRoadRoute(null); setStopsWithTimes([]); lastRouteId.current = null; return; }
    if (lastRouteId.current === bus.routeId && routeCache[bus.routeId]) {
      setRoadRoute(routeCache[bus.routeId]);
      setStopsWithTimes(prev => prev.length ? prev : generateStopTimes(bus.path));
      return;
    }
    setRouteLoading(true);
    try {
      let coords = routeCache[bus.routeId];
      if (!coords) { coords = await fetchRoadRoute(bus.path); routeCache[bus.routeId] = coords; }
      lastRouteId.current = bus.routeId;
      setRoadRoute(coords);
      setStopsWithTimes(generateStopTimes(bus.path));
    } catch {
      setRoadRoute(bus.path.map(s => [s.lat, s.lng]));
      setStopsWithTimes(generateStopTimes(bus.path));
    } finally { setRouteLoading(false); }
  }, []);

  const handleSelectBus = useCallback((bus) => {
    setSelectedBus(prev => (prev?.id === bus?.id ? null : bus));
  }, []);

  useEffect(() => { loadRoute(selectedBus); }, [selectedBus?.routeId]); // eslint-disable-line

  useEffect(() => {
    axios.get(`${BACKEND_URL}/buses`).then(r => setBuses(r.data)).catch(() => {});
    const socket = io(BACKEND_URL);
    socket.on('connect', () => setIsConnected(true));
    socket.on('buses_update', updated => {
      setBuses(updated);
      setSelectedBus(prev => prev ? updated.find(b => b.id === prev.id) || prev : null);
    });
    socket.on('disconnect', () => setIsConnected(false));
    return () => socket.disconnect();
  }, []);

  return (
    <>
      {!introComplete && <IntroAnimation onComplete={() => setIntroComplete(true)} />}

      <div className="app-layout" style={{
        opacity: introComplete ? 1 : 0,
        transition: 'opacity 0.5s ease 0.1s',
        pointerEvents: introComplete ? 'auto' : 'none',
      }}>
        <Sidebar
          buses={filteredBuses}
          allBusCount={buses.length}
          selectedBus={selectedBus}
          setSelectedBus={handleSelectBus}
          stopsWithStates={stopsWithStates}
          nextStop={nextStop}
          nextStopEta={nextStopEta}
          passedStops={passedStops}
          allStopNames={allStopNames}
          onSearch={handleSearch}
          filteredCount={filteredBuses.length}
        />

        <div className="map-area">
          <MapView
            buses={buses}
            selectedBus={selectedBus}
            roadRoute={roadRoute}
            routeLoading={routeLoading}
            stopsWithStates={stopsWithStates}
            onBack={() => handleSelectBus(null)}
          />
          {selectedBus && stopsWithStates.length > 0 && (
            <StopsPanel stops={stopsWithStates} onClose={() => handleSelectBus(null)} />
          )}
        </div>

        {!isConnected && (
          <div className="connection-overlay">
            <div className="spinner"></div>
            <span>Reconnecting to Live Tracking...</span>
          </div>
        )}
      </div>
    </>
  );
}

export default App;
