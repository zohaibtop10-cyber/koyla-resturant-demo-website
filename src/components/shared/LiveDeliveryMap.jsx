import React, { useEffect, useRef, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation, ExternalLink, Clock, ShieldCheck } from 'lucide-react';
import { RESTAURANT_COORDS } from '../../services/restaurantStore';

function haversineKm(a, b) {
  if (!a || !b) return 2.4;
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sin1 = Math.sin(dLat / 2);
  const sin2 = Math.sin(dLng / 2);
  const x = sin1 * sin1 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sin2 * sin2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

export default function LiveDeliveryMap({
  order,
  heightClass = 'h-72',
  showHeader = true,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layersRef = useRef({
    restMarker: null,
    custMarker: null,
    riderMarker: null,
    routeLine: null,
  });

  const restCoords = useMemo(() => ({ lat: RESTAURANT_COORDS.lat, lng: RESTAURANT_COORDS.lng }), []);
  const custCoords = useMemo(
    () =>
      order?.customerCoords || {
        lat: RESTAURANT_COORDS.lat + 0.014,
        lng: RESTAURANT_COORDS.lng + 0.022,
      },
    [order?.customerCoords]
  );

  const riderCoords = order?.riderLocation?.lat && order?.riderLocation?.lng ? order.riderLocation : null;
  const targetPoint = riderCoords || restCoords;
  const remainingKm = useMemo(() => haversineKm(targetPoint, custCoords), [targetPoint, custCoords]);
  const etaMins = Math.max(2, Math.round(remainingKm * 4 + 3));

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [restCoords.lat, restCoords.lng],
      zoom: 13,
      zoomControl: true,
      attributionControl: true,
    });

    // 100% Free OpenStreetMap tiles (loaded directly in browser from OSM CDN — zero load on your server)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    const resizeTimer = setTimeout(() => {
      try {
        map.invalidateSize();
      } catch (e) {}
    }, 150);

    return () => {
      clearTimeout(resizeTimer);
      try {
        map.remove();
      } catch (e) {}
      mapRef.current = null;
      layersRef.current = { restMarker: null, custMarker: null, riderMarker: null, routeLine: null };
    };
  }, [restCoords.lat, restCoords.lng]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const mkIcon = (emoji, label, bgColor, pulse = false) =>
      L.divIcon({
        className: 'custom-rms-map-pin',
        html: `
          <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-85%);">
            <div style="background:${bgColor};color:#fff;width:34px;height:34px;border-radius:9999px;display:flex;align-items:center;justify-content:center;font-size:17px;border:2px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,0.45);${
              pulse ? 'outline:4px solid rgba(6,182,212,0.35);' : ''
            }">${emoji}</div>
            <span style="margin-top:3px;background:rgba(12,10,9,0.9);color:#fff;padding:1px 6px;border-radius:6px;font-size:10px;font-weight:700;white-space:nowrap;border:1px solid rgba(255,255,255,0.18);">${label}</span>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

    if (layersRef.current.restMarker) map.removeLayer(layersRef.current.restMarker);
    if (layersRef.current.custMarker) map.removeLayer(layersRef.current.custMarker);
    if (layersRef.current.riderMarker) map.removeLayer(layersRef.current.riderMarker);
    if (layersRef.current.routeLine) map.removeLayer(layersRef.current.routeLine);

    layersRef.current.restMarker = L.marker([restCoords.lat, restCoords.lng], {
      icon: mkIcon('🔥', 'Restaurant Kitchen', '#FF5500'),
    }).addTo(map);

    if (order?.type === 'online_delivery') {
      layersRef.current.custMarker = L.marker([custCoords.lat, custCoords.lng], {
        icon: mkIcon('🏠', order?.customerName || 'Customer', '#10B981'),
      }).addTo(map);

      const linePts = riderCoords
        ? [
            [restCoords.lat, restCoords.lng],
            [riderCoords.lat, riderCoords.lng],
            [custCoords.lat, custCoords.lng],
          ]
        : [
            [restCoords.lat, restCoords.lng],
            [custCoords.lat, custCoords.lng],
          ];

      layersRef.current.routeLine = L.polyline(linePts, {
        color: '#FF5500',
        weight: 3.5,
        dashArray: '8 8',
        opacity: 0.85,
      }).addTo(map);
    }

    if (riderCoords) {
      layersRef.current.riderMarker = L.marker([riderCoords.lat, riderCoords.lng], {
        icon: mkIcon('🛵', order?.assignedRiderName || 'Rider Live', '#0891B2', true),
      }).addTo(map);
    }

    const boundsPts = [
      [restCoords.lat, restCoords.lng],
      ...(order?.type === 'online_delivery' ? [[custCoords.lat, custCoords.lng]] : []),
      ...(riderCoords ? [[riderCoords.lat, riderCoords.lng]] : []),
    ];

    if (boundsPts.length > 1) {
      map.fitBounds(L.latLngBounds(boundsPts), { padding: [36, 36], maxZoom: 15 });
    } else {
      map.setView([restCoords.lat, restCoords.lng], 14);
    }
  }, [order, restCoords, custCoords, riderCoords]);

  const gmapsDirectionsUrl =
    order?.address && order?.type === 'online_delivery'
      ? `https://www.google.com/maps/dir/?api=1&origin=${restCoords.lat},${restCoords.lng}&destination=${encodeURIComponent(
          order.address
        )}`
      : `https://maps.google.com/?q=${restCoords.lat},${restCoords.lng}`;

  return (
    <div className="bg-[#120F0D] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
      {showHeader && (
        <div className="px-4 py-3 border-b border-white/10 bg-black/50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-cyan-400" />
            <div>
              <span className="text-xs font-bold text-white block">
                {riderCoords
                  ? `Live Rider GPS • ${order?.assignedRiderName || 'Assigned Rider'}`
                  : 'Delivery Route Map (Multan)'}
              </span>
              <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Free OpenStreetMap • Browser-loaded (Zero Server Load)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {order?.type === 'online_delivery' && (
              <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-mono text-[#FFA000] flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {remainingKm.toFixed(1)} km • ~{etaMins} mins
              </span>
            )}
            <a
              href={gmapsDirectionsUrl}
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-[11px] font-bold flex items-center gap-1"
            >
              <MapPin className="w-3 h-3" />
              <span>Directions</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
        </div>
      )}

      <div ref={containerRef} className={`w-full ${heightClass} z-0 bg-[#1B1715]`} />

      {riderCoords?.updatedAt && (
        <div className="px-4 py-2 bg-black/70 border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/60 font-mono">
          <span>
            Last GPS Ping: <strong className="text-cyan-300">{new Date(riderCoords.updatedAt).toLocaleTimeString()}</strong>
          </span>
          <span>
            Coords: {Number(riderCoords.lat).toFixed(4)}, {Number(riderCoords.lng).toFixed(4)}
          </span>
        </div>
      )}
    </div>
  );
}
