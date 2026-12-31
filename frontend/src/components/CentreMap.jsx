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
    searchExplore: 'Search place or centre on map...',
    searchSource: 'Search starting point (Source)...',
    searchDest: 'Search destination (place or centre)...',
    modeExplore: 'Search Only',
    modeSource: 'Source',
    modeDest: 'Destination',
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
    setAsStart: 'Start',
    setAsDest: 'Dest',
    viewOnMap: 'View',
    centresHeading: 'Service Centres',
    placesHeading: 'Places (OpenStreetMap)',
    min: 'min',
    km: 'km',
    steps: 'Turn-by-turn steps',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    pickStartHint: 'Choose Search Only, Source, or Destination — or tap GPS to draw a route.',
  },
  hi: {
    searchExplore: 'नक्शे पर स्थान या केंद्र खोजें...',
    searchSource: 'शुरुआती स्थान (स्रोत) खोजें...',
    searchDest: 'गंतव्य स्थान या केंद्र खोजें...',
    modeExplore: 'केवल खोज',
    modeSource: 'स्रोत',
    modeDest: 'गंतव्य',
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
    setAsStart: 'शुरू',
    setAsDest: 'गंतव्य',
    viewOnMap: 'देखें',
    centresHeading: 'सेवा केंद्र',
    placesHeading: 'स्थान (OpenStreetMap)',
    min: 'मि.',
    km: 'किमी',
    steps: 'चरण-दर-चरण दिशा',
    zoomIn: 'ज़ूम इन',
    zoomOut: 'ज़ूम आउट',
    pickStartHint: 'केवल खोज, स्रोत, या गंतव्य चुनें — या GPS दबाकर मार्ग देखें।',
  },
  mr: {
    searchExplore: 'नकाशावर ठिकाण किंवा केंद्र शोधा...',
    searchSource: 'सुरुवातीचे ठिकाण (स्रोत) शोधा...',
    searchDest: 'गंतव्य ठिकाण किंवा केंद्र शोधा...',
    modeExplore: 'फक्त शोध',
    modeSource: 'स्रोत',
    modeDest: 'गंतव्य',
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
    setAsStart: 'सुरू',
    setAsDest: 'गंतव्य',
    viewOnMap: 'पहा',
    centresHeading: 'सेवा केंद्रे',
    placesHeading: 'ठिकाणे (OpenStreetMap)',
    min: 'मि.',
    km: 'किमी',
    steps: 'टप्प्याटप्प्याने दिशा',
    zoomIn: 'झूम इन',
    zoomOut: 'झूम आउट',
    pickStartHint: 'फक्त शोध, स्रोत किंवा गंतव्य निवडा — किंवा मार्ग पाहण्यासाठी GPS दाबा.',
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

const destPinIcon = L.divIcon({
  className: 'custom-dest-pin',
  html: `<div style="
    width: 24px;
    height: 24px;
    border-radius: 9999px;
    background: #0284c7;
    border: 3px solid #ffffff;
    box-shadow: 0 0 0 5px rgba(2, 132, 199, 0.28), 0 4px 10px rgba(15, 23, 42, 0.25);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
    font-weight: 800;
    font-size: 11px;
  ">D</div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const searchPinIcon = L.divIcon({
  className: 'custom-search-pin',
  html: `<div style="
    width: 22px;
    height: 22px;
    border-radius: 9999px;
    background: #6366f1;
    border: 3px solid #ffffff;
    box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.24), 0 4px 10px rgba(15, 23, 42, 0.22);
  "></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

export default function CentreMap({ centres, onBook }) {
  const { lang, t } = useQueue();
  const L_UI = MAP_LABELS[lang] || MAP_LABELS.en;
  const mapRef = useRef(null);
  const watchIdRef = useRef(null);

  const [query, setQuery] = useState('');
  const [searchMode, setSearchMode] = useState('explore'); // 'explore' | 'source' | 'dest'
  const [placeResults, setPlaceResults] = useState([]);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchedPin, setSearchedPin] = useState(null); // { lat, lng, label }

  const [source, setSource] = useState(null); // { lat, lng, label }
  const [destId, setDestId] = useState('');
  const [customDest, setCustomDest] = useState(null); // { lat, lng, label }
  const [travelMode, setTravelMode] = useState('driving'); // 'driving' | 'foot'
  const [tracking, setTracking] = useState(false);

  const [routeCoords, setRouteCoords] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null); // { distance, duration, steps }
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState('');
  const [stepsExpanded, setStepsExpanded] = useState(true);
  const [focusTarget, setFocusTarget] = useState(null);

  const center = centres[0] ? [centres[0].lat, centres[0].lng] : [18.5204, 73.8567];
  const destination = useMemo(() => {
    if (customDest) return customDest;
    const found = centres.find((c) => c.id === destId);
    if (!found) return null;
    return {
      id: found.id,
      lat: found.lat,
      lng: found.lng,
      label: tr(found.name, lang),
      isCentre: true,
    };
  }, [centres, destId, customDest, lang]);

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
    setCustomDest(null);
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
    setCustomDest(null);
    setSearchedPin(null);
    setRouteCoords([]);
    setRouteInfo(null);
    setRouteError('');
  };

  const applyItemAction = (item, action) => {
    const point = { lat: item.lat, lng: item.lng, label: item.label };
    if (action === 'source') {
      setSource(point);
      setSearchedPin(null);
      setFocusTarget({ lat: point.lat, lng: point.lng, zoom: 14 });
    } else if (action === 'dest') {
      if (item.centreId) {
        setCustomDest(null);
        setDestId(item.centreId);
      } else {
        setDestId('');
        setCustomDest(point);
      }
      setSearchedPin(null);
      setFocusTarget({ lat: point.lat, lng: point.lng, zoom: 15 });
    } else {
      // explore / only search: fly to location without changing source/destination
      setSearchedPin(item.centreId ? null : point);
      setFocusTarget({ lat: point.lat, lng: point.lng, zoom: 16 });
    }
    setQuery('');
    setSearchOpen(false);
    setPlaceResults([]);
  };

  const handleSelectPlace = (place, explicitAction = null) => {
    const lat = Number(place.lat);
    const lng = Number(place.lon);
    const shortName = (place.display_name || '').split(',').slice(0, 2).join(', ');
    applyItemAction(
      { lat, lng, label: shortName || 'Place' },
      explicitAction || searchMode
    );
  };

  const handleSelectCentreFromSearch = (centre, explicitAction = null) => {
    applyItemAction(
      {
        lat: centre.lat,
        lng: centre.lng,
        label: tr(centre.name, lang),
        centreId: centre.id,
      },
      explicitAction || searchMode
    );
  };

  const activePlaceholder =
    searchMode === 'source'
      ? L_UI.searchSource
      : searchMode === 'dest'
      ? L_UI.searchDest
      : L_UI.searchExplore;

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
        {/* Search Purpose Switcher */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'explore', label: L_UI.modeExplore, active: 'bg-indigo-600 text-white' },
            { id: 'source', label: L_UI.modeSource, active: 'bg-emerald-600 text-white' },
            { id: 'dest', label: L_UI.modeDest, active: 'bg-sky-600 text-white' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSearchMode(m.id)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                searchMode === m.id
                  ? m.active
                  : 'glass-pill text-slate-600 hover:text-slate-900'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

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
            placeholder={activePlaceholder}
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
            <div className="absolute left-0 right-0 top-full mt-1.5 z-30 glass-strong rounded-2xl p-2 shadow-xl max-h-64 overflow-y-auto space-y-1">
              {matchedCentres.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1">
                    {L_UI.centresHeading}
                  </p>
                  {matchedCentres.map((c) => (
                    <div
                      key={c.id}
                      className="w-full px-2.5 py-2 rounded-xl hover:bg-slate-100/80 transition flex items-center justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectCentreFromSearch(c)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="text-xs font-bold text-slate-900 truncate">{tr(c.name, lang)}</p>
                        <p className="text-[11px] text-slate-500 truncate">{tr(c.address, lang)}</p>
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleSelectCentreFromSearch(c, 'source')}
                          className="px-2 py-1 rounded-lg bg-emerald-500/12 text-emerald-700 text-[10px] font-bold hover:bg-emerald-500/20"
                        >
                          {L_UI.setAsStart}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectCentreFromSearch(c, 'dest')}
                          className="px-2 py-1 rounded-lg bg-sky-500/12 text-sky-700 text-[10px] font-bold hover:bg-sky-500/20"
                        >
                          {L_UI.setAsDest}
                        </button>
                      </div>
                    </div>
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
                    <div
                      key={`${p.place_id}`}
                      className="w-full px-2.5 py-2 rounded-xl hover:bg-slate-100/80 transition flex items-center justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectPlace(p)}
                        className="text-xs text-slate-800 truncate flex-1 text-left"
                      >
                        {p.display_name}
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleSelectPlace(p, 'source')}
                          className="px-2 py-1 rounded-lg bg-emerald-500/12 text-emerald-700 text-[10px] font-bold hover:bg-emerald-500/20"
                        >
                          {L_UI.setAsStart}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectPlace(p, 'dest')}
                          className="px-2 py-1 rounded-lg bg-sky-500/12 text-sky-700 text-[10px] font-bold hover:bg-sky-500/20"
                        >
                          {L_UI.setAsDest}
                        </button>
                      </div>
                    </div>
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
            value={customDest ? '__custom__' : destId}
            onChange={(e) => {
              if (e.target.value === '__custom__') return;
              setCustomDest(null);
              setDestId(e.target.value);
            }}
            className="w-full glass-input rounded-xl px-3 py-2 text-xs font-semibold"
          >
            <option value="">{L_UI.to}: {L_UI.selectDest}</option>
            {customDest && (
              <option value="__custom__">{L_UI.to}: {customDest.label}</option>
            )}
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
            {(source || destId || customDest || searchedPin) && (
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

          {/* Custom Destination Marker (when destination is a searched place) */}
          {customDest && (
            <Marker position={[customDest.lat, customDest.lng]} icon={destPinIcon}>
              <Popup>
                <div className="p-1 min-w-[160px] space-y-1.5">
                  <p className="text-xs font-bold text-slate-900">
                    {L_UI.to}: {customDest.label}
                  </p>
                  <a
                    href={googleMapsUrl(customDest)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-1 px-2 rounded-lg bg-sky-600 text-white font-bold text-[11px] inline-flex items-center justify-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    {L_UI.directions}
                  </a>
                </div>
              </Popup>
            </Marker>
          )}

          {/* Temporary Search-Only Pin */}
          {searchedPin && (
            <Marker position={[searchedPin.lat, searchedPin.lng]} icon={searchPinIcon}>
              <Popup>
                <div className="p-1 min-w-[170px] space-y-1.5">
                  <p className="text-xs font-bold text-slate-900">{searchedPin.label}</p>
                  <div className="grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={() => applyItemAction(searchedPin, 'source')}
                      className="py-1 px-2 rounded-lg bg-emerald-600 text-white font-bold text-[10px]"
                    >
                      {L_UI.setAsStart}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyItemAction(searchedPin, 'dest')}
                      className="py-1 px-2 rounded-lg bg-sky-600 text-white font-bold text-[10px]"
                    >
                      {L_UI.setAsDest}
                    </button>
                  </div>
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
                  {source.label} → {destination.label}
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
