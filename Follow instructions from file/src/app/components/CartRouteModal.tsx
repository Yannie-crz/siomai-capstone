import React, { useEffect, useRef, useState } from "react";
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";
import { X, MapPin } from "lucide-react";

// This component attempts to dynamically load react-leaflet at runtime.
// If the package isn't installed, it falls back to an inline SVG preview so the app can build
// and run without forcing the developer to install leaflet during quick testing.
export default function CartRouteModal({ open, onClose, cart, sales }: any) {
  const [playIndex, setPlayIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [RL, setRL] = useState<any>(null);
  const [routeLatLngs, setRouteLatLngs] = useState<Array<[number, number]> | null>(null);
  const [leafletCssLoaded, setLeafletCssLoaded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;
    import("react-leaflet").then((mod) => {
      if (!mounted) return;
      setRL(mod);
      // try loading leaflet css dynamically
      try {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css';
        document.head.appendChild(link);
        setLeafletCssLoaded(true);
      } catch (e) {
        // ignore
      }
    }).catch(() => {
      // leave RL null — fallback will render
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!playing) {
      if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; }
      return;
    }
    timerRef.current = window.setInterval(() => {
      setPlayIndex((i) => {
        const next = i + 1;
        if (!cart || !cart.path) return i;
        if (next >= cart.path.length) {
          setPlaying(false);
          return cart.path.length - 1;
        }
        return next;
      });
    }, 800);
    return () => { if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; } };
  }, [playing, cart]);

  useEffect(() => { setPlayIndex(0); setPlaying(false); }, [cart]);

  // Try to fetch a routed path from the server proxy which in turn calls a routing provider.
  // This effect must be at component level, not conditionally inside the RL block
  useEffect(() => {
    if (!RL || !cart?.path || cart.path.length < 2) {
      setRouteLatLngs(null);
      return;
    }
    let cancelled = false;
    const fetchRoute = async () => {
      const path = cart.path;
      try {
        const coords = path.map((p: any) => `${Number(p.lng)},${Number(p.lat)}`).join(';');
        const url = `${API_BASE}/api/route?coords=${encodeURIComponent(coords)}`;
        const res = await fetch(url, { credentials: 'include' });
        if (!res.ok) {
          // fallback
          if (!cancelled) setRouteLatLngs(null);
          return;
        }
        const json = await res.json();
        const coordsGeo = json?.routes?.[0]?.geometry?.coordinates || json?.raw?.routes?.[0]?.geometry?.coordinates;
        if (Array.isArray(coordsGeo) && coordsGeo.length > 0) {
          const latlng = coordsGeo.map((c: any) => [Number(c[1]), Number(c[0])]);
          if (!cancelled) setRouteLatLngs(latlng);
        } else {
          if (!cancelled) setRouteLatLngs(null);
        }
      } catch (e) {
        if (!cancelled) setRouteLatLngs(null);
      }
    };

    fetchRoute();
    return () => { cancelled = true; };
  }, [RL, cart]);

  if (!open || !cart) return null;
  const path = cart.path || [];

  // If react-leaflet is available, render a proper map. Otherwise show SVG fallback.
  if (RL) {
    const MapContainer = RL.MapContainer;
    const TileLayer = RL.TileLayer;
    const Polyline = RL.Polyline;
    const CircleMarker = RL.CircleMarker;
    const useMap = RL.useMap;

    function FitBounds({ path }: any) {
      const map = useMap();
      useEffect(() => {
        if (!path || path.length === 0) return;
        const latlngs = path.map((p: any) => [Number(p.lat), Number(p.lng)]);
        map.fitBounds(latlngs, { padding: [20, 20] });
      }, [map, path]);
      return null;
    }

    const latlngs = path.map((p: any) => [Number(p.lat), Number(p.lng)]);

    return (
      <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/40" onClick={onClose} />
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-4xl z-70 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-orange-500" />
              <div>
                <p className="font-semibold text-gray-800 dark:text-white">{cart.vendorName}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500">{cart.email}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 dark:bg-slate-950">
              <X className="w-4 h-4 text-gray-500 dark:text-gray-400 dark:text-gray-500" />
            </button>
          </div>

          <div className="p-4">
            <div className="rounded-lg overflow-hidden border border-gray-100 dark:border-slate-800">
              <MapContainer style={{ height: 320, width: '100%' }} center={latlngs[latlngs.length-1] || [14.6565, 121.0322]} zoom={13} scrollWheelZoom={false}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <FitBounds path={path} />
                {/* If a routed polyline is available, draw it; otherwise draw straight connections between recorded points. */}
                {routeLatLngs ? (
                  <Polyline positions={routeLatLngs} pathOptions={{ color: '#f97316', weight: 4 }} />
                ) : (
                  <Polyline positions={latlngs} pathOptions={{ color: '#f97316', weight: 4 }} />
                )}
                {latlngs.slice(0, playIndex+1).map((ll: any, i: number) => (
                  <CircleMarker key={i} center={ll} radius={i === playIndex ? 7 : 4} pathOptions={{ color: i === playIndex ? '#10b981' : '#f97316' }} />
                ))}
              </MapContainer>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <button onClick={() => { setPlaying(!playing); }} className="px-3 py-2 rounded-xl bg-orange-500 text-white text-sm">
                {playing ? 'Pause' : 'Play Route'}
              </button>
              <div className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500">Point {Math.min(playIndex+1, path.length)} / {path.length}</div>
              <div className="ml-auto text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500">Last: {cart.lastLocation?.updatedAt ? new Date(cart.lastLocation.updatedAt).toLocaleString() : (path.length ? new Date(path[path.length-1].createdAt).toLocaleString() : '—')}</div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <p className="text-sm font-semibold text-gray-800 dark:text-white">Path Points</p>
                <p className="text-xs text-gray-400 dark:text-gray-500">{path.length} points recorded</p>
                <div className="mt-2 max-h-40 overflow-y-auto divide-y divide-gray-50">
                  {path.map((p: any, i: number) => (
                    <div key={i} className="py-2 text-xs text-gray-700 dark:text-gray-300 flex items-center justify-between">
                      <div>
                        <p className="font-medium">{p.location ?? `${Number(p.lat).toFixed(4)}, ${Number(p.lng).toFixed(4)}`}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">{p.createdAt ? new Date(p.createdAt).toLocaleString() : ''}</p>
                      </div>
                      <div className="text-gray-500 dark:text-gray-400 dark:text-gray-500">#{i + 1}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-800 dark:text-white">Recent Transactions</p>
                <p className="text-xs text-gray-400 dark:text-gray-500">Vendor's latest sales</p>
                <div className="mt-2 max-h-40 overflow-y-auto divide-y divide-gray-50">
                  {(sales || []).filter((s: any) => s.userId === cart.vendorId).slice(0, 12).map((s: any) => (
                    <div key={s.id} className="py-2 text-xs">
                      <div className="flex justify-between">
                        <div className="text-gray-700 dark:text-gray-300">{s.product} × {s.quantity}</div>
                        <div className="text-green-600">₱{s.total}</div>
                      </div>
                      <div className="text-gray-400 dark:text-gray-500 text-[11px]">{new Date(s.date).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Fallback SVG preview if react-leaflet isn't installed
  const coords = path.map((p: any) => ({ lat: Number(p.lat), lng: Number(p.lng), t: p.createdAt }));
  let minLat = 90, maxLat = -90, minLng = 180, maxLng = -180;
  coords.forEach((c: any) => {
    if (c.lat < minLat) minLat = c.lat;
    if (c.lat > maxLat) maxLat = c.lat;
    if (c.lng < minLng) minLng = c.lng;
    if (c.lng > maxLng) maxLng = c.lng;
  });
  if (coords.length === 0) {
    minLat = 14.65; maxLat = 14.66; minLng = 121.03; maxLng = 121.04;
  }
  const toXY = (lat: number, lng: number) => {
    const w = 560, h = 260;
    const x = ((lng - minLng) / (maxLng - minLng || 1)) * (w - 20) + 10;
    const y = (1 - (lat - minLat) / (maxLat - minLat || 1)) * (h - 20) + 10;
    return { x, y };
  };
  const points = coords.map((c: any) => toXY(c.lat, c.lng));
  const d = points.map((p: any, i: number) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-3xl z-70 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-orange-500" />
            <div>
              <p className="font-semibold text-gray-800 dark:text-white">{cart.vendorName}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500">{cart.email}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 dark:bg-slate-950">
            <X className="w-4 h-4 text-gray-500 dark:text-gray-400 dark:text-gray-500" />
          </button>
        </div>

        <div className="p-4">
          <div className="rounded-lg overflow-hidden border border-gray-100 dark:border-slate-800">
            <svg width="100%" height="260" viewBox={`0 0 560 260`} xmlns="http://www.w3.org/2000/svg">
              <rect x="0" y="0" width="560" height="260" fill="#f8fafc" />
              <path d={d} fill="none" stroke="#f97316" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
              {points.map((p: any, i: number) => (
                <circle key={i} cx={p.x} cy={p.y} r={i === 0 || i === points.length - 1 ? 5 : 3} fill={i === points.length - 1 ? '#10b981' : '#f97316'} />
              ))}
            </svg>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <p className="text-sm font-semibold text-gray-800 dark:text-white">Path Points</p>
              <p className="text-xs text-gray-400 dark:text-gray-500">{path.length} points recorded</p>
              <div className="mt-2 max-h-36 overflow-y-auto divide-y divide-gray-50">
                {path.map((p: any, i: number) => (
                  <div key={i} className="py-2 text-xs text-gray-700 dark:text-gray-300 flex items-center justify-between">
                    <div>
                      <p className="font-medium">{p.location ?? `${Number(p.lat).toFixed(4)}, ${Number(p.lng).toFixed(4)}`}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{p.createdAt ? new Date(p.createdAt).toLocaleString() : ''}</p>
                    </div>
                    <div className="text-gray-500 dark:text-gray-400 dark:text-gray-500">#{i + 1}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-800 dark:text-white">Recent Transactions</p>
              <p className="text-xs text-gray-400 dark:text-gray-500">Vendor's latest sales</p>
              <div className="mt-2 max-h-36 overflow-y-auto divide-y divide-gray-50">
                {(sales || []).filter((s: any) => s.userId === cart.vendorId).slice(0, 12).map((s: any) => (
                  <div key={s.id} className="py-2 text-xs">
                    <div className="flex justify-between">
                      <div className="text-gray-700 dark:text-gray-300">{s.product} × {s.quantity}</div>
                      <div className="text-green-600">₱{s.total}</div>
                    </div>
                    <div className="text-gray-400 dark:text-gray-500 text-[11px]">{new Date(s.date).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
