import React from 'react';
import { useLanguage } from '../LanguageContext';

const StopsPanel = ({ stops, onClose }) => {
  const { t, td } = useLanguage();
  return (
    <div className="stops-panel">
      <div className="stops-panel-header">
        <span>{t.allStops} · {stops.length}</span>
        <button className="stops-close-btn" onClick={onClose}>✕</button>
      </div>

      <div className="stops-scroll">
        {stops.map((stop, i) => {
          const isPassed = stop.state === 'passed';
          const isNext   = stop.state === 'next';
          return (
            <div key={i} className="stop-container">
              <div className={`stop-node ${isPassed ? 'stop-node-passed' : ''}`}>
                <div className="stop-bullet" style={{
                  background: isPassed ? '#9CA3AF' : isNext ? '#F97316' : '#FBC02D',
                  borderColor: isNext ? '#FED7AA' : 'white',
                  transform: isNext ? 'scale(1.15)' : 'scale(1)',
                }}>
                  {isPassed ? <span style={{ color: 'white', fontSize: 13 }}>✓</span> :
                   isNext   ? <span style={{ color: 'white', fontSize: 11 }}>▶</span> :
                              <span style={{ color: 'white', fontSize: 13 }}>•</span>}
                </div>
                <div className="stop-node-info" title={td(stop.name)}>
                  <span className={`stop-node-name ${isPassed ? 'stop-name-passed' : ''}`}>{td(stop.name)}</span>
                  {stop.arrivalTime && (
                    <span className="stop-node-time" style={{ color: isNext ? '#F97316' : '' }}>
                      {td(stop.arrivalTime.replace(/:00 /g, ' '))}
                    </span>
                  )}
                </div>
              </div>
              {i < stops.length - 1 && (
                <div className="stop-connector-h" style={{
                  background: isPassed ? '#E5E7EB' : isNext ? '#FDBA74' : '#FEF08A'
                }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StopsPanel;
