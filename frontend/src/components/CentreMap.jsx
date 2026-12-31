import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import {
  Search,
  Navigation,
  Crosshair,
  Plus,
  Minus,
  X,
  ExternalLink,
  Car,
  Footprints,
  Route,
  ChevronDown,
  ChevronUp,
  Radio,
} from 'lucide-react';
import { predictWaitAndCounter } from '../data/mockData';
import { useQueue } from '../context/QueueContext';
import { tr } from '../data/translations';

const MAP_LABELS = {
  en: {
    searchPlaceholder: 'Search centre or start place...',
    from: 'From',
    to: 'To',
    selectDest: 'Select destination',
    myLocation: 'My Location',
    routeHere: 'Route Here',
    directions: 'Directions',
    openGoogleMaps: 'Open in Google Maps',
    drive: 'Drive',
    walk: 'Walk',
    clear: 'Clear',
    trackLive: 'Track Live',
    stopTrack: 'Stop Tracking',
    findingRoute: 'Calculating route...',
    routeError: 'Could not load route right now.',
    geoError: 'Location permission denied or unavailable.',
    geoUnsupported: 'Geolocation is not supported on this device.',
    noSteps: 'Follow the highlighted route on the map.',
    setAsStart: 'Set as Start',
    centresHeading: 'Service Centres',
    placesHeading: 'Places (OpenStreetMap)',
    min: 'min',
    km: 'km',
    steps: 'Turn-by-turn steps',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    pickStartHint: 'Tap GPS or search a start place to draw a route.',
  },
  hi: {
    searchPlaceholder: 'केंद्र या शुरुआती स्थान खोजें...',
    from: 'से',
    to: 'तक',
    selectDest: 'गंतव्य चुनें',
    myLocation: 'मेरी लोकेशन',
    routeHere: 'यहाँ का मार्ग',
    directions: 'दिशा-निर्देश',
    openGoogleMaps: 'Google Maps में खोलें',
    drive: 'ड्राइव',
    walk: 'पैदल',
    clear: 'हटाएँ',
    trackLive: 'लाइव ट्रैक',
    stopTrack: 'ट्रैकिंग रोकें',
    findingRoute: 'मार्ग खोजा जा रहा है...',
    routeError: 'अभी मार्ग लोड नहीं हो सका।',
    geoError: 'लोकेशन अनुमति अस्वीकार या अनुपलब्ध।',
    geoUnsupported: 'इस डिवाइस पर लोकेशन समर्थित नहीं है।',
    noSteps: 'मानचित्र पर हाइलाइट किए गए मार्ग का अनुसरण करें।',
    setAsStart: 'शुरुआत चुनें',
    centresHeading: 'सेवा केंद्र',
    placesHeading: 'स्थान (OpenStreetMap)',
    min: 'मि.',
    km: 'किमी',
    steps: 'चरण-दर-चरण दिशा',
    zoomIn: 'ज़ूम इन',
    zoomOut: 'ज़ूम आउट',
    pickStartHint: 'मार्ग देखने के लिए GPS दबाएँ या शुरुआती स्थान खोजें।',
  },
  mr: {
    searchPlaceholder: 'केंद्र किंवा सुरुवातीचे ठिकाण शोधा...',
    from: 'पासून',
    to: 'पर्यंत',
    selectDest: 'गंतव्य निवडा',
    myLocation: 'माझे लोकेशन',
    routeHere: 'येथे मार्ग दाखवा',
    directions: 'दिशा-निर्देश',
    openGoogleMaps: 'Google Maps मध्ये उघडा',
    drive: 'वाहन',
    walk: 'चालत',
    clear: 'काढा',
    trackLive: 'लाइव्ह ट्रॅक',
    stopTrack: 'ट्रॅकिंग थांबवा',
    findingRoute: 'मार्ग शोधत आहे...',
    routeError: 'सध्या मार्ग लोड होऊ शकला नाही.',
    geoError: 'लोकेशन परवानगी नाकारली किंवा उपलब्ध नाही.',
    geoUnsupported: 'या डिव्हाइसवर लोकेशन समर्थित नाही.',
    noSteps: 'नकाशावर दाखवलेल्या मार्गाचे अनुसरण करा.',
    setAsStart: 'सुरुवात म्हणून निवडा',
    centresHeading: 'सेवा केंद्रे',
    placesHeading: 'ठिकाणे (OpenStreetMap)',
    min: 'मि.',
    km: 'किमी',
    steps: 'टप्प्याटप्प्याने दिशा',
    zoomIn: 'झूम इन',
    zoomOut: 'झूम आउट',
    pickStartHint: 'मार्ग पाहण्यासाठी GPS दाबा किंवा सुरुवातीचे ठिकाण शोधा.',
  },
};

function formatDistance(meters, kmLabel) {
  if (!Number.isFinite(meters)) return '—';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} ${kmLabel}`;
}

function formatDuration(seconds, minLabel) {
  if (!Number.isFinite(seconds)) return '—';
  const mins = Math.max(1, Math.round(seconds / 60));
  if (mins < 60) return `${mins} ${minLabel}`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem ? `${hrs}h ${rem} ${minLabel}` : `${hrs}h`;
}

function formatStepInstruction(step) {
  if (step.name) {
    const type = (step.maneuver?.type || 'continue').replace(/_/g, ' ');
    const mod = step.maneuver?.modifier ? ` ${step.maneuver.modifier}` : '';
    if (type === 'depart') return `Head${mod} on ${step.name}`;
    if (type === 'arrive') return 'Arrive at destination';
    if (type === 'turn') return `Turn${mod} onto ${step.name}`;
    if (type === 'roundabout' || type === 'rotary') return `At roundabout, exit onto ${step.name}`;
    return `${type.charAt(0).toUpperCase()}${type.slice(1)}${mod} on ${step.name}`;
  }
  const fallback = (step.maneuver?.type || 'Continue').replace(/_/g, ' ');
  const mod = step.maneuver?.modifier ? ` ${step.maneuver.modifier}` : '';
  if (fallback === 'arrive') return 'Arrive at destination';
  return `${fallback.charAt(0).toUpperCase()}${fallback.slice(1)}${mod}`;
}

function MapController({ mapRef, focusTarget, routeCoords }) {
  const map = useMap();

  useEffect(() => {
    mapRef.current = map;
    const t1 = setTimeout(() => map.invalidateSize(), 100);
    const t2 = setTimeout(() => map.invalidateSize(), 400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [map, mapRef]);

  useEffect(() => {
    if (routeCoords && routeCoords.length > 1) {
      const bounds = L.latLngBounds(routeCoords);
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 16 });
    }
  }, [map, routeCoords]);

  useEffect(() => {
    if (focusTarget && (!routeCoords || routeCoords.length < 2)) {
      map.flyTo([focusTarget.lat, focusTarget.lng], focusTarget.zoom || 15, {
        duration: 0.7,
      });
    }
  }, [map, focusTarget, routeCoords]);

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

const sourcePinIcon = L.divIcon({
  className: 'custom-source-pin',
  html: `<div style="
    width: 24px;
    height: 24px;
    border-radius: 9999px;
    background: #10b981;
    border: 3px solid #ffffff;
    box-shadow: 0 0 0 5px rgba(16, 185, 129, 0.28), 0 4px 10px rgba(15, 23, 42, 0.25);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
    font-weight: 800;
    font-size: 11px;
  ">S</div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

export default function CentreMap({ centres, onBook }) {
  const { lang, t } = useQueue();
  const L_UI = MAP_LABELS[lang] || MAP_LABELS.en;
  const mapRef = useRef(null);
  const watchIdRef = useRef(null);

  const [query, setQuery] = useState('');
  const [placeResults, setPlaceResults] = useState([]);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [source, setSource] = useState(null); // { lat, lng, label }
  const [destId, setDestId] = useState('');
  const [travelMode, setTravelMode] = useState('driving'); // 'driving' | 'foot'
  const [tracking, setTracking] = useState(false);

  const [routeCoords, setRouteCoords] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null); // { distance, duration, steps }
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState('');
  const [stepsExpanded, setStepsExpanded] = useState(true);
  const [focusTarget, setFocusTarget] = useState(null);

  const center = centres[0] ? [centres[0].lat, centres[0].lng] : [18.5204, 73.8567];
  const destination = useMemo(
    () => centres.find((c) => c.id === destId) || null,
    [centres, destId]
  );

  // Clean up live GPS watch on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  // Filter local centres immediately by search query
  const matchedCentres = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return centres.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [centres, query]);

  // Debounced OpenStreetMap Nominatim place search
  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) {
      setPlaceResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearchingPlaces(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=4&q=${encodeURIComponent(q)}`,
          { headers: { 'Accept-Language': lang || 'en' } }
        );
        if (res.ok) {
          const data = await res.json();
          setPlaceResults(Array.isArray(data) ? data : []);
        }
      } catch {
        setPlaceResults([]);
      } finally {
        setSearchingPlaces(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [query, lang]);

  // Fetch route from free OSRM router whenever source, destination, or travelMode changes
  useEffect(() => {
    if (!source || !destination) {
      setRouteCoords([]);
      setRouteInfo(null);
      setRouteError('');
      return;
    }

    let cancelled = false;
    const fetchRoute = async () => {
      setRouteLoading(true);
      setRouteError('');
      try {
        const profile = travelMode === 'foot' ? 'foot' : 'driving';
        const url = `https://router.project-osrm.org/route/v1/${profile}/${source.lng},${source.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson&steps=true`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Route request failed');
        const data = await res.json();
        const best = data?.routes?.[0];
        if (!best || !best.geometry?.coordinates?.length) {
          throw new Error('No route found');
        }
        if (cancelled) return;
        const coords = best.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        const steps = (best.legs?.[0]?.steps || []).map((s) => ({
          instruction: formatStepInstruction(s),
          distance: s.distance,
        }));
        setRouteCoords(coords);
        setRouteInfo({
          distance: best.distance,
          duration: best.duration,
          steps,
        });
      } catch {
        if (!cancelled) {
          setRouteCoords([
            [source.lat, source.lng],
            [destination.lat, destination.lng],
          ]);
          setRouteInfo(null);
          setRouteError(L_UI.routeError);
        }
      } finally {
        if (!cancelled) setRouteLoading(false);
      }
    };

    fetchRoute();
    return () => {
      cancelled = true;
    };
  }, [source, destination, travelMode, L_UI.routeError]);

  const handleUseMyLocation = (optionalDestId = null) => {
    if (!navigator.geolocation) {
      setRouteError(L_UI.geoUnsupported);
      return;
    }
    setRouteError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextSource = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: L_UI.myLocation,
        };
        setSource(nextSource);
        setFocusTarget({ lat: nextSource.lat, lng: nextSource.lng, zoom: 14 });
        if (optionalDestId) setDestId(optionalDestId);
      },
      () => {
        setRouteError(L_UI.geoError);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleToggleTracking = () => {
    if (tracking) {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setTracking(false);
      return;
    }
    if (!navigator.geolocation) {
      setRouteError(L_UI.geoUnsupported);
      return;
    }
    setRouteError('');
    setTracking(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setSource({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: L_UI.myLocation,
        });
      },
      () => {
        setRouteError(L_UI.geoError);
        setTracking(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
  };

  const handleRouteHere = (centre) => {
    setDestId(centre.id);
    if (!source) {
      handleUseMyLocation(centre.id);
    }
  };

  const handleClearRoute = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setTracking(false);
    setSource(null);
    setDestId('');
    setRouteCoords([]);
    setRouteInfo(null);
    setRouteError('');
  };

  const handleSelectPlace = (place) => {
    const lat = Number(place.lat);
    const lng = Number(place.lon);
    const shortName = (place.display_name || '').split(',').slice(0, 2).join(', ');
    setSource({ lat, lng, label: shortName || 'Start' });
    setFocusTarget({ lat, lng, zoom: 14 });
    setQuery('');
    setSearchOpen(false);
    setPlaceResults([]);
  };

  const handleSelectCentreFromSearch = (centre) => {
    setFocusTarget({ lat: centre.lat, lng: centre.lng, zoom: 16 });
    setDestId(centre.id);
    setQuery('');
    setSearchOpen(false);
    setPlaceResults([]);
  };

  const googleMapsUrl = (dst) => {
    const modeParam = travelMode === 'foot' ? 'walking' : 'driving';
    if (source) {
      return `https://www.google.com/maps/dir/?api=1&origin=${source.lat},${source.lng}&destination=${dst.lat},${dst.lng}&travelmode=${modeParam}`;
    }
    return `https://www.google.com/maps/dir/?api=1&destination=${dst.lat},${dst.lng}&travelmode=${modeParam}`;
  };

  return (
    <div className="space-y-3">
      {/* Top Search & Source/Destination Controls */}
      <div className="glass rounded-2xl p-3 space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder={L_UI.searchPlaceholder}
            className="w-full glass-input rounded-xl pl-9 pr-8 py-2 text-xs sm:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setPlaceResults([]);
                setSearchOpen(false);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {searchOpen && (matchedCentres.length > 0 || placeResults.length > 0 || searchingPlaces) && (
            <div className="absolute left-0 right-0 top-full mt-1.5 z-30 glass-strong rounded-2xl p-2 shadow-xl max-h-60 overflow-y-auto space-y-1">
              {matchedCentres.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1">
                    {L_UI.centresHeading}
                  </p>
                  {matchedCentres.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCentreFromSearch(c)}
                      className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-sky-500/10 transition flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{tr(c.name, lang)}</p>
                        <p className="text-[11px] text-slate-500 truncate">{tr(c.address, lang)}</p>
                      </div>
                      <span className="text-[10px] font-bold text-sky-600 shrink-0">
                        {L_UI.to}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {searchingPlaces && (
                <p className="text-[11px] text-slate-500 px-2.5 py-1.5">Searching...</p>
              )}

              {placeResults.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1">
                    {L_UI.placesHeading}
                  </p>
                  {placeResults.map((p) => (
                    <button
                      key={`${p.place_id}`}
                      type="button"
                      onClick={() => handleSelectPlace(p)}
                      className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-emerald-500/10 transition flex items-center justify-between gap-2"
                    >
                      <p className="text-xs text-slate-800 truncate">{p.display_name}</p>
                      <span className="text-[10px] font-bold text-emerald-600 shrink-0">
                        {L_UI.setAsStart}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Source -> Destination bar */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-center">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleUseMyLocation()}
              className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 border transition ${
                source
                  ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-800'
                  : 'glass-pill text-slate-700 hover:bg-white'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{source ? `${L_UI.from}: ${source.label}` : L_UI.myLocation}</span>
            </button>
          </div>

          <select
            value={destId}
            onChange={(e) => setDestId(e.target.value)}
            className="w-full glass-input rounded-xl px-3 py-2 text-xs font-semibold"
          >
            <option value="">{L_UI.to}: {L_UI.selectDest}</option>
            {centres.map((c) => (
              <option key={c.id} value={c.id}>
                {tr(c.name, lang)}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5">
            <div className="inline-flex rounded-xl bg-slate-200/60 p-0.5 border border-white/80">
              <button
                type="button"
                onClick={() => setTravelMode('driving')}
                title={L_UI.drive}
                className={`p-1.5 rounded-lg transition ${
                  travelMode === 'driving' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500'
                }`}
              >
                <Car className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setTravelMode('foot')}
                title={L_UI.walk}
                className={`p-1.5 rounded-lg transition ${
                  travelMode === 'foot' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500'
                }`}
              >
                <Footprints className="w-3.5 h-3.5" />
              </button>
            </div>
            {(source || destId) && (
              <button
                type="button"
                onClick={handleClearRoute}
                className="px-2.5 py-1.5 rounded-xl glass-pill text-[11px] font-bold text-slate-600 hover:text-rose-600 transition"
              >
                {L_UI.clear}
              </button>
            )}
          </div>
        </div>

        {!source && !routeError && (
          <p className="text-[11px] text-slate-500">{L_UI.pickStartHint}</p>
        )}
        {routeError && (
          <p className="text-[11px] font-semibold text-rose-600">{routeError}</p>
        )}
      </div>

      {/* Interactive Map */}
      <div className="glass rounded-3xl overflow-hidden h-[400px] sm:h-[460px] relative">
        <MapContainer
          center={center}
          zoom={13}
          scrollWheelZoom={true}
          zoomControl={false}
          className="w-full h-full z-0"
        >
          <MapController
            mapRef={mapRef}
            focusTarget={focusTarget}
            routeCoords={routeCoords}
          />
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />

          {/* Source to Destination Route Line */}
          {routeCoords.length > 1 && (
            <Polyline
              positions={routeCoords}
              pathOptions={{
                color: '#0284c7',
                weight: 5,
                opacity: 0.9,
              }}
            />
          )}

          {/* Source Marker */}
          {source && (
            <Marker position={[source.lat, source.lng]} icon={sourcePinIcon}>
              <Popup>
                <div className="p-1 text-xs font-bold text-slate-900">
                  {L_UI.from}: {source.label}
                </div>
              </Popup>
            </Marker>
          )}

          {/* Service Centre Markers */}
          {centres.map((centre) => {
            const ai = predictWaitAndCounter(centre);
            return (
              <Marker
                key={centre.id}
                position={[centre.lat, centre.lng]}
                icon={createGlassPin(centre.category, centre.crowdLevel)}
              >
                <Popup>
                  <div className="p-1 min-w-[200px]">
                    <p className="font-bold text-sm text-slate-900">{tr(centre.name, lang)}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{tr(centre.address, lang)}</p>
                    <div className="flex items-center justify-between mt-2 text-xs">
                      <span className="text-sky-600 font-bold">
                        {t.estWait}: {ai.minWait}-{ai.maxWait} {L_UI.min}
                      </span>
                      <span className="text-emerald-600 font-bold">
                        {ai.confidence}% {t.aiConf}
                      </span>
                    </div>
                    <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleRouteHere(centre)}
                        className="py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] inline-flex items-center justify-center gap-1 transition"
                      >
                        <Route className="w-3 h-3" />
                        {L_UI.routeHere}
                      </button>
                      <a
                        href={googleMapsUrl(centre)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] inline-flex items-center justify-center gap-1 transition"
                      >
                        <ExternalLink className="w-3 h-3" />
                        {L_UI.directions}
                      </a>
                    </div>
                    <button
                      onClick={() => onBook(centre)}
                      className="mt-1.5 w-full py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition"
                    >
                      {t.bookToken}
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {/* Custom Glass Zoom & Locate Controls */}
        <div className="absolute right-3 bottom-6 z-[400] flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn()}
            title={L_UI.zoomIn}
            aria-label={L_UI.zoomIn}
            className="w-9 h-9 rounded-xl glass-strong text-slate-800 hover:bg-white flex items-center justify-center shadow-md transition"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut()}
            title={L_UI.zoomOut}
            aria-label={L_UI.zoomOut}
            className="w-9 h-9 rounded-xl glass-strong text-slate-800 hover:bg-white flex items-center justify-center shadow-md transition"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleUseMyLocation()}
            title={L_UI.myLocation}
            aria-label={L_UI.myLocation}
            className={`w-9 h-9 rounded-xl glass-strong flex items-center justify-center shadow-md transition ${
              source ? 'text-emerald-600' : 'text-slate-800 hover:bg-white'
            }`}
          >
            <Crosshair className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Turn-by-Turn Directions Panel */}
      {source && destination && (
        <div className="glass rounded-2xl p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0">
                <Navigation className="w-4 h-4 text-sky-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-slate-900 truncate">
                  {source.label} → {tr(destination.name, lang)}
                </p>
                <p className="text-[11px] text-slate-600">
                  {routeLoading ? (
                    L_UI.findingRoute
                  ) : routeInfo ? (
                    <>
                      <strong className="text-sky-700">
                        {formatDistance(routeInfo.distance, L_UI.km)}
                      </strong>{' '}
                      ·{' '}
                      <strong className="text-emerald-700">
                        {formatDuration(routeInfo.duration, L_UI.min)}
                      </strong>{' '}
                      ({travelMode === 'foot' ? L_UI.walk : L_UI.drive})
                    </>
                  ) : (
                    L_UI.noSteps
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleTracking}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 transition ${
                  tracking
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-500/12 border border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/20'
                }`}
              >
                <Radio className={`w-3.5 h-3.5 ${tracking ? 'animate-pulse' : ''}`} />
                {tracking ? L_UI.stopTrack : L_UI.trackLive}
              </button>
              <a
                href={googleMapsUrl(destination)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold inline-flex items-center gap-1 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {L_UI.openGoogleMaps}
              </a>
            </div>
          </div>

          {routeInfo && routeInfo.steps.length > 0 && (
            <div className="border-t border-slate-200/70 pt-2.5">
              <button
                type="button"
                onClick={() => setStepsExpanded((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-bold text-slate-700 hover:text-slate-900"
              >
                <span>
                  {L_UI.steps} ({routeInfo.steps.length})
                </span>
                {stepsExpanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
              {stepsExpanded && (
                <ol className="mt-2 max-h-48 overflow-y-auto space-y-1.5 pr-1">
                  {routeInfo.steps.map((step, i) => (
                    <li
                      key={i}
                      className="text-xs text-slate-700 bg-white/65 border border-slate-200/70 rounded-xl px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <span>
                        <strong className="text-sky-700 mr-1.5">{i + 1}.</strong>
                        {step.instruction}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 shrink-0">
                        {formatDistance(step.distance, L_UI.km)}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
