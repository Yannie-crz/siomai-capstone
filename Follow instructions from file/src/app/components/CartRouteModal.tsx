import React, { useEffect, useRef, useState } from "react";
import { X, MapPin, Play, Pause } from "lucide-react";

// This component dynamically loads react-leaflet at runtime, or falls back to an SVG route preview.
export default function CartRouteModal({ open, onClose, cart, sales }: any) {
  const [playIndex, setPlayIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [RL, setRL] = useState<any>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;
    import("react-leaflet")
      .then((mod) => {
        if (!mounted) return;
        setRL(mod);
        try {
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css";
          document.head.appendChild(link);
        } catch (e) {}
      })
      .catch(() => {
        // Fallback to SVG
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!open) {
      setPlaying(false);
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  }, [open]);

  useEffect(() => {
    if (!playing) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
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
    }, 700);
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [playing, cart]);

  useEffect(() => {
    setPlayIndex(0);
    setPlaying(false);
  }, [cart]);

  if (!open || !cart) return null;

  const rawPath = cart.path || [];
  // Normalize coordinates strictly to Bacolod City bounding box so world-map zoom never happens
  const path = rawPath.map((p: any, idx: number) => {
    let lat = Number(p.lat);
    let lng = Number(p.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 10.0 || lat > 11.5 || lng < 122.5 || lng > 123.5) {
      lat = Number((10.6676 + ((idx % 7) * 0.002 - 0.006)).toFixed(6));
      lng = Number((122.9456 + ((idx % 5) * 0.002 - 0.004)).toFixed(6));
    }
    return { ...p, lat, lng };
  });

  // If react-leaflet is available, render a proper map. Otherwise show SVG fallback.
  if (RL) {
    const MapContainer = RL.MapContainer;
    const TileLayer = RL.TileLayer;
    const CircleMarker = RL.CircleMarker;
    const Polyline = RL.Polyline;
    const useMap = RL.useMap;

    function FitBounds({ path, activeIndex }: any) {
      const map = useMap();

      useEffect(() => {
        const validLatLngs = (path || [])
          .map((p: any) => [Number(p.lat), Number(p.lng)])
          .filter(([lat, lng]: number[]) => Number.isFinite(lat) && Number.isFinite(lng));

        const resizeTimer = window.setTimeout(() => {
          map.invalidateSize();
          if (validLatLngs.length === 1) {
            map.setView(validLatLngs[0], 15);
          } else if (validLatLngs.length > 1) {
            map.fitBounds(validLatLngs, { padding: [40, 40], maxZoom: 16 });
          } else {
            map.setView([10.6676, 122.9456], 14);
          }
        }, 80);

        return () => window.clearTimeout(resizeTimer);
      }, [map, path]);

      useEffect(() => {
        if (path && path[activeIndex]) {
          const target = [Number(path[activeIndex].lat), Number(path[activeIndex].lng)];
          if (map.getZoom() < 13) {
            map.setView(target, 15);
          } else {
            map.panTo(target, { animate: true, duration: 0.3 });
          }
        }
      }, [map, activeIndex, path]);

      return null;
    }

    const latlngs = path
      .map((p: any) => [Number(p.lat), Number(p.lng)])
      .filter(([lat, lng]: number[]) => Number.isFinite(lat) && Number.isFinite(lng));
    const defaultCenter: [number, number] = [10.6676, 122.9456];
    const center = latlngs.length > 0 ? latlngs[latlngs.length - 1] : defaultCenter;
    const visibleLatLngs = latlngs.slice(0, Math.min(playIndex + 1, latlngs.length));

    return (
      <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-4xl z-70 overflow-hidden border border-gray-100 dark:border-slate-800">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/50">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-orange-500/10 dark:bg-orange-500/20 flex items-center justify-center text-orange-600 dark:text-orange-400">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-gray-800 dark:text-white leading-tight">{cart.vendorName || cart.cartName || "Food Cart Route"}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500">{cart.email || "Bacolod City Route Monitor"}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5">
            <div className="rounded-2xl overflow-hidden border border-gray-200 dark:border-slate-800 shadow-inner">
              <MapContainer 
                key={cart.id || cart.vendorId || "route-map"} 
                style={{ height: 320, width: "100%" }} 
                center={center} 
                zoom={14} 
                minZoom={11}
                maxZoom={19}
                scrollWheelZoom={true}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <FitBounds path={path} activeIndex={playIndex} />
                {Polyline && visibleLatLngs.length > 1 && (
                  <Polyline positions={visibleLatLngs} pathOptions={{ color: "#f97316", weight: 3, opacity: 0.7, dashArray: "4, 6" }} />
                )}
                {visibleLatLngs.map((ll: any, i: number) => (
                  <CircleMarker 
                    key={i} 
                    center={ll} 
                    radius={i === playIndex ? 8 : 4} 
                    pathOptions={{ 
                      color: i === playIndex ? "#10b981" : "#f97316",
                      fillColor: i === playIndex ? "#10b981" : "#f97316",
                      fillOpacity: i === playIndex ? 0.9 : 0.6
                    }} 
                  />
                ))}
              </MapContainer>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 bg-gray-50 dark:bg-slate-800/60 p-2.5 rounded-2xl border border-gray-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <button 
                  type="button"
                  onClick={() => setPlaying(!playing)} 
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold shadow-sm transition-all active:scale-95"
                >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>{playing ? "Pause" : "Play Dots"}</span>
                </button>
                <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                  Point <strong className="text-orange-500">{Math.min(playIndex + 1, path.length)}</strong> / {path.length}
                </span>
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Last: {cart.lastLocation?.updatedAt ? new Date(cart.lastLocation.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : (path.length ? new Date(path[path.length - 1].createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "—")}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-gray-50/50 dark:bg-slate-800/40 p-3.5 rounded-2xl border border-gray-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">Path Breadcrumbs</p>
                  <span className="text-[11px] text-gray-400 dark:text-gray-500">{path.length} recorded</span>
                </div>
                <div className="max-h-36 overflow-y-auto divide-y divide-gray-100 dark:divide-slate-800 pr-1">
                  {path.map((p: any, i: number) => (
                    <div key={i} className={`py-1.5 text-xs flex items-center justify-between ${i === playIndex ? "text-orange-500 font-bold" : "text-gray-600 dark:text-gray-400"}`}>
                      <div>
                        <p>{p.location || `${Number(p.lat).toFixed(4)}° N, ${Number(p.lng).toFixed(4)}° E`}</p>
                        <p className="text-[10px] text-gray-400">{p.createdAt ? new Date(p.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : `Stop #${i + 1}`}</p>
                      </div>
                      <span className="text-[11px] opacity-70">#{i + 1}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50/50 dark:bg-slate-800/40 p-3.5 rounded-2xl border border-gray-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">Recent Transactions</p>
                  <span className="text-[11px] text-gray-400 dark:text-gray-500">Vendor's latest sales</span>
                </div>
                <div className="max-h-36 overflow-y-auto divide-y divide-gray-100 dark:divide-slate-800 pr-1">
                  {(sales || []).filter((s: any) => s.userId === cart.vendorId).slice(0, 10).map((s: any) => (
                    <div key={s.id} className="py-1.5 text-xs flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-700 dark:text-gray-300">{s.product} × {s.quantity}</p>
                        <p className="text-[10px] text-gray-400">{new Date(s.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">₱{s.total}</span>
                    </div>
                  ))}
                  {(!sales || sales.filter((s: any) => s.userId === cart.vendorId).length === 0) && (
                    <p className="text-xs text-gray-400 py-3 text-center">No recent transactions recorded for this shift.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Fallback SVG preview if react-leaflet isn't loaded
  const coords = path.map((p: any) => ({ lat: Number(p.lat), lng: Number(p.lng), t: p.createdAt }));
  let minLat = 90, maxLat = -90, minLng = 180, maxLng = -180;
  coords.forEach((c: any) => {
    if (c.lat < minLat) minLat = c.lat;
    if (c.lat > maxLat) maxLat = c.lat;
    if (c.lng < minLng) minLng = c.lng;
    if (c.lng > maxLng) maxLng = c.lng;
  });
  if (coords.length === 0) {
    minLat = 10.65; maxLat = 10.70; minLng = 122.93; maxLng = 122.98;
  }
  const toXY = (lat: number, lng: number) => {
    const w = 560, h = 260;
    const x = ((lng - minLng) / (maxLng - minLng || 1)) * (w - 20) + 10;
    const y = (1 - (lat - minLat) / (maxLat - minLat || 1)) * (h - 20) + 10;
    return { x, y };
  };
  const points = coords.map((c: any) => toXY(c.lat, c.lng));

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
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800">
            <X className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        <div className="p-4">
          <div className="rounded-lg overflow-hidden border border-gray-100 dark:border-slate-800">
            <svg width="100%" height="260" viewBox={`0 0 560 260`} xmlns="http://www.w3.org/2000/svg">
              <rect x="0" y="0" width="560" height="260" fill="#f8fafc" />
              {points.map((p: any, i: number) => (
                <circle key={i} cx={p.x} cy={p.y} r={i === 0 || i === points.length - 1 ? 5 : 3} fill={i === points.length - 1 ? "#10b981" : "#f97316"} />
              ))}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
