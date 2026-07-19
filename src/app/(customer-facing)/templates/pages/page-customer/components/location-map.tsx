'use client';

import { memo, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from 'react-leaflet';

// Leaflet's default marker assets don't resolve through the bundler; load from CDN.
const markerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const DEFAULT: [number, number] = [-6.2, 106.816666]; // Jakarta

export interface LatLng {
  lat: number;
  lng: number;
}
export interface ResolvedLocation {
  label: string;
  province?: string;
  city?: string;
}

interface SearchResult {
  display_name: string;
  lat: string;
  lon: string;
}

function Recenter({ pos }: { pos: [number, number] }) {
  const map = useMap();
  map.flyTo(pos, Math.max(map.getZoom(), 15), { duration: 0.5 });
  return null;
}

function ClickCapture({ onPick }: { onPick: (p: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

async function reverseGeocode(
  lat: number,
  lng: number,
): Promise<ResolvedLocation | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&lat=${lat}&lon=${lng}`,
      { headers: { Accept: 'application/json' } },
    );
    const d = await res.json();
    const a = d.address ?? {};
    return {
      label: d.display_name ?? '',
      province: a.state,
      city: a.city || a.town || a.municipality || a.county,
    };
  } catch {
    return null;
  }
}

function LocationMap({
  value,
  onChange,
  onResolve,
}: {
  value: LatLng | null;
  onChange: (v: LatLng) => void;
  onResolve?: (info: ResolvedLocation) => void;
}) {
  const pos: [number, number] = value ? [value.lat, value.lng] : DEFAULT;
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [recenterTo, setRecenterTo] = useState<[number, number] | null>(
    value ? [value.lat, value.lng] : null,
  );

  async function search() {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=id&q=${encodeURIComponent(query)}`,
        { headers: { Accept: 'application/json' } },
      );
      setResults(await res.json());
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }

  async function pick(lat: number, lng: number) {
    onChange({ lat, lng });
    setRecenterTo([lat, lng]);
    if (onResolve) {
      const info = await reverseGeocode(lat, lng);
      if (info) onResolve(info);
    }
  }

  return (
    <div className='space-y-2'>
      {/* Not a <form>: renders inside the address form; nested forms are invalid. */}
      <div className='flex gap-2'>
        <input
          className='input'
          placeholder='Search address or place…'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              search();
            }
          }}
        />
        <button
          type='button'
          onClick={search}
          className='rounded-md border px-3 py-2 text-sm hover:bg-gray-50'
        >
          {searching ? '…' : 'Search'}
        </button>
      </div>

      {results.length > 0 && (
        <ul className='max-h-32 overflow-y-auto rounded border bg-white text-sm'>
          {results.map((r, i) => (
            <li key={i}>
              <button
                type='button'
                onClick={() => {
                  pick(Number(r.lat), Number(r.lon));
                  setResults([]);
                  setQuery('');
                }}
                className='block w-full px-3 py-2 text-left hover:bg-gray-50'
              >
                {r.display_name}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className='h-64 overflow-hidden rounded-lg border'>
        <MapContainer
          center={pos}
          zoom={value ? 15 : 11}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
          />
          <ClickCapture onPick={(p) => pick(p.lat, p.lng)} />
          {value && (
            <Marker
              position={[value.lat, value.lng]}
              icon={markerIcon}
              draggable
              eventHandlers={{
                dragend(e) {
                  const m = e.target.getLatLng();
                  pick(m.lat, m.lng);
                },
              }}
            />
          )}
          {recenterTo && <Recenter pos={recenterTo} />}
        </MapContainer>
      </div>

      <p className='text-xs text-gray-500'>
        Search, click the map, or drag the pin to mark your delivery spot.
      </p>
    </div>
  );
}

LocationMap.displayName = 'LocationMap';

export default memo(LocationMap);
