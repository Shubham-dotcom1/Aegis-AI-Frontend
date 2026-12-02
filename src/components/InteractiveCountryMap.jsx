import React, { useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';

export const COUNTRIES_DATA = [
  {
    id: 'india',
    name: 'India (भारत)',
    flag: '🇮🇳',
    rank: 1,
    share: 100,
    lat: 22.8000,
    lng: 79.5000,
    city: 'New Delhi / Bengaluru',
    jurisdiction: 'GST · E-Invoice · E-Way Bill',
    status: 'Primary Hub',
    region: 'South Asia',
  },
  {
    id: 'australia',
    name: 'Australia',
    flag: '🇦🇺',
    rank: 2,
    share: 0,
    lat: -25.2744,
    lng: 133.7751,
    city: 'Sydney / Melbourne',
    jurisdiction: 'ATO · Single Touch Payroll',
    status: 'Available',
    region: 'Oceania',
  },
  {
    id: 'malaysia',
    name: 'Malaysia',
    flag: '🇲🇾',
    rank: 3,
    share: 0,
    lat: 4.2105,
    lng: 101.9758,
    city: 'Kuala Lumpur',
    jurisdiction: 'SST · LHDN E-Invoicing',
    status: 'Available',
    region: 'Southeast Asia',
  },
  {
    id: 'indonesia',
    name: 'Indonesia',
    flag: '🇮🇩',
    rank: 4,
    share: 0,
    lat: -0.7893,
    lng: 113.9213,
    city: 'Jakarta',
    jurisdiction: 'PPN · DJP Electronic Invoicing',
    status: 'Available',
    region: 'Southeast Asia',
  },
  {
    id: 'singapore',
    name: 'Singapore',
    flag: '🇸🇬',
    rank: 5,
    share: 0,
    lat: 1.3521,
    lng: 103.8198,
    city: 'Singapore Central',
    jurisdiction: 'GST · IRAS InvoiceNow',
    status: 'Available',
    region: 'Southeast Asia',
  },
  {
    id: 'usa',
    name: 'United States',
    flag: '🇺🇸',
    rank: 6,
    share: 0,
    lat: 37.0902,
    lng: -95.7129,
    city: 'New York / SF',
    jurisdiction: 'US GAAP · IRS 1099',
    status: 'Available',
    region: 'North America',
  },
  {
    id: 'uk',
    name: 'United Kingdom',
    flag: '🇬🇧',
    rank: 7,
    share: 0,
    lat: 55.3781,
    lng: -3.4360,
    city: 'London',
    jurisdiction: 'HMRC Making Tax Digital',
    status: 'Available',
    region: 'Europe',
  },
  {
    id: 'germany',
    name: 'Germany',
    flag: '🇩🇪',
    rank: 8,
    share: 0,
    lat: 51.1657,
    lng: 10.4515,
    city: 'Berlin / Munich',
    jurisdiction: 'GoBD · DATEV Export',
    status: 'Available',
    region: 'Europe',
  },
  {
    id: 'japan',
    name: 'Japan',
    flag: '🇯🇵',
    rank: 9,
    share: 0,
    lat: 36.2048,
    lng: 138.2529,
    city: 'Tokyo',
    jurisdiction: 'J-GAAP · Qualified Invoice',
    status: 'Available',
    region: 'East Asia',
  },
  {
    id: 'canada',
    name: 'Canada',
    flag: '🇨🇦',
    rank: 10,
    share: 0,
    lat: 56.1304,
    lng: -106.3468,
    city: 'Toronto / Vancouver',
    jurisdiction: 'CRA · GST/HST Harmonized Tax',
    status: 'Available',
    region: 'North America',
  },
];

export default function InteractiveCountryMap({
  activeCountryId,
  onSelectCountry,
  viewPreset = 'India',
  heightClass = 'min-h-[220px]',
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({});

  // Initialize Leaflet map
  useEffect(() => {
    let checkInterval = null;

    const initLeaflet = () => {
      if (!window.L || !mapContainerRef.current) return false;
      if (mapInstanceRef.current) return true;

      const L = window.L;

      let initialCenter = [22.8, 79.5];
      let initialZoom = 4.3;

      if (viewPreset === 'APAC') {
        initialCenter = [-6.0, 128.0];
        initialZoom = 3;
      } else if (viewPreset === 'World') {
        initialCenter = [20.0, 15.0];
        initialZoom = 1.6;
      }

      // Create map instance
      const map = L.map(mapContainerRef.current, {
        center: initialCenter,
        zoom: initialZoom,
        minZoom: 1.5,
        maxZoom: 12,
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: true,
      });

      // Free, clean, high-resolution base raster tiles
      const tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
      L.tileLayer(tileUrl, { maxZoom: 19 }).addTo(map);

      // Clean natural reference boundaries & labels overlay
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 19, opacity: 0.85 }
      ).addTo(map);

      // Add radar markers for all countries (Natural, sleek map markers without purple overlays)
      COUNTRIES_DATA.forEach((country) => {
        const markerIcon = L.divIcon({
          className: 'custom-leaflet-div',
          html: `
            <div class="map-radar-marker cursor-pointer" id="marker-${country.id}">
              <div class="map-radar-wave"></div>
              <div class="map-radar-dot"></div>
            </div>
          `,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });

        const marker = L.marker([country.lat, country.lng], { icon: markerIcon }).addTo(map);

        const popupContent = `
          <div style="font-family: system-ui, sans-serif; min-width: 165px; padding: 2px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
              <span style="font-size: 13px; font-weight: 700; color: #111111;">${country.flag} ${country.name}</span>
              <span style="font-size: 10px; font-weight: 800; color: #0B0B0B; background: #FAD337; padding: 1px 6px; border-radius: 9999px;">${country.status}</span>
            </div>
            <div style="font-size: 10px; color: #64748b; line-height: 1.4;">
              <div><strong>Hub:</strong> ${country.city}</div>
              <div><strong>Statutory Standard:</strong> <span style="color: #0f172a; font-weight: 600;">${country.jurisdiction}</span></div>
              <div><strong>Region:</strong> <span style="color: #0f172a; font-weight: 600;">${country.region}</span></div>
            </div>
          </div>
        `;

        marker.bindPopup(popupContent, {
          closeButton: false,
          offset: [0, -14],
          autoPan: true,
          autoPanPadding: [25, 25],
        });

        marker.on('click', () => {
          if (onSelectCountry) onSelectCountry(country.name);
          toast.success(`${country.name} · ${country.jurisdiction}`);
        });

        marker.on('mouseover', () => {
          marker.openPopup();
          if (onSelectCountry) onSelectCountry(country.name);
        });

        markersRef.current[country.id] = marker;
      });

      mapInstanceRef.current = map;

      // Invalidate size after layout settles
      setTimeout(() => {
        map.invalidateSize();
      }, 150);
      setTimeout(() => {
        map.invalidateSize();
      }, 500);

      return true;
    };

    if (!initLeaflet()) {
      checkInterval = setInterval(() => {
        if (initLeaflet()) {
          clearInterval(checkInterval);
        }
      }, 150);
    }

    return () => {
      if (checkInterval) clearInterval(checkInterval);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update center when viewPreset prop changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    if (viewPreset === 'India') {
      mapInstanceRef.current.flyTo([22.8, 79.5], 4.3, { duration: 1.2 });
    } else if (viewPreset === 'APAC') {
      mapInstanceRef.current.flyTo([-6.0, 128.0], 3, { duration: 1 });
    } else if (viewPreset === 'World') {
      mapInstanceRef.current.flyTo([20.0, 15.0], 1.6, { duration: 1 });
    }
  }, [viewPreset]);

  // Sync external country hover/click
  useEffect(() => {
    if (!mapInstanceRef.current || !activeCountryId) return;

    const countryObj = COUNTRIES_DATA.find(
      (c) =>
        c.name.toLowerCase() === activeCountryId.toLowerCase() ||
        c.id === activeCountryId.toLowerCase() ||
        (activeCountryId.includes('India') && c.id === 'india') ||
        (activeCountryId.includes('भारत') && c.id === 'india')
    );

    if (countryObj && markersRef.current[countryObj.id]) {
      const marker = markersRef.current[countryObj.id];
      mapInstanceRef.current.flyTo([countryObj.lat, countryObj.lng], 4.5, {
        duration: 0.8,
      });
      marker.openPopup();
    }
  }, [activeCountryId]);

  return (
    <div className={`relative w-full h-full ${heightClass} flex flex-col rounded-xl overflow-hidden bg-[#F6F5EC] border border-[#E2E0D0] shadow-inner`}>
      {/* Map DOM canvas */}
      <div ref={mapContainerRef} className="w-full h-full min-h-[200px] z-10" />

      {/* Zoom in/out buttons (Cleanly positioned at Bottom Right) */}
      <div className="absolute bottom-2 right-2 flex flex-col bg-white/95 backdrop-blur-sm border border-slate-200 rounded-lg shadow-xs overflow-hidden z-20">
        <button
          onClick={() => mapInstanceRef.current && mapInstanceRef.current.zoomIn()}
          title="Zoom in"
          className="w-5 h-5 flex items-center justify-center text-[11px] font-bold text-slate-700 hover:bg-slate-100 border-b border-slate-100 transition-colors"
        >
          +
        </button>
        <button
          onClick={() => mapInstanceRef.current && mapInstanceRef.current.zoomOut()}
          title="Zoom out"
          className="w-5 h-5 flex items-center justify-center text-[11px] font-bold text-slate-700 hover:bg-slate-100 transition-colors"
        >
          -
        </button>
      </div>

      {/* Clean Status Badge */}
      <div className="absolute bottom-2 left-2 z-20 flex items-center gap-1.5 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded-md border border-slate-200/80 text-[9px] font-semibold text-slate-700 shadow-xs pointer-events-none">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
        <span>🇮🇳 India · Live Territory</span>
      </div>
    </div>
  );
}
