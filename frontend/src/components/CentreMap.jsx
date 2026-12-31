import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { predictWaitAndCounter } from '../data/mockData';
import { useQueue } from '../context/QueueContext';
import { tr } from '../data/translations';

function InvalidateSizeOnMount() {
  const map = useMap();
  useEffect(() => {
    const t1 = setTimeout(() => map.invalidateSize(), 100);
    const t2 = setTimeout(() => map.invalidateSize(), 400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [map]);
  return null;
}

const createGlassPin = (category, crowdLevel) => {
  const colorMap = {
    hospital: '#0284c7',
    bank: '#4f46e5',
    ration: '#0d9488',
    govt: '#d97706',
  };
  const ring =
    crowdLevel === 'High'
      ? '#e11d48'
      : crowdLevel === 'Medium'
      ? '#d97706'
      : '#059669';
  const fill = colorMap[category] || '#0284c7';

  return L.divIcon({
    className: 'custom-glass-pin',
    html: `<div style="
      width: 30px;
      height: 30px;
      border-radius: 9999px;
      background: ${fill};
      border: 3px solid ${ring};
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.25);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-weight: 800;
      font-size: 12px;
    ">${category[0].toUpperCase()}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
};

export default function CentreMap({ centres, onBook }) {
  const { lang, t } = useQueue();
  const unitMin = lang === 'en' ? 'min' : 'मि.';
  const center = centres[0] ? [centres[0].lat, centres[0].lng] : [18.5204, 73.8567];

  return (
    <div className="glass rounded-3xl overflow-hidden h-[380px] sm:h-[440px] relative">
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={false}
        className="w-full h-full z-0"
      >
        <InvalidateSizeOnMount />
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        {centres.map((centre) => {
          const ai = predictWaitAndCounter(centre);
          return (
            <Marker
              key={centre.id}
              position={[centre.lat, centre.lng]}
              icon={createGlassPin(centre.category, centre.crowdLevel)}
            >
              <Popup>
                <div className="p-1 min-w-[180px]">
                  <p className="font-bold text-sm text-slate-900">{tr(centre.name, lang)}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{tr(centre.address, lang)}</p>
                  <div className="flex items-center justify-between mt-2 text-xs">
                    <span className="text-sky-600 font-bold">
                      {t.estWait}: {ai.minWait}-{ai.maxWait} {unitMin}
                    </span>
                    <span className="text-emerald-600 font-bold">
                      {ai.confidence}% {t.aiConf}
                    </span>
                  </div>
                  <button
                    onClick={() => onBook(centre)}
                    className="mt-2.5 w-full py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition"
                  >
                    {t.bookToken}
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
