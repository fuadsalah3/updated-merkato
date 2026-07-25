import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { MapPin, Loader2 } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const DEFAULT_CENTER = [9.0192, 38.7525];

const markerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const DeliveryMap = ({ address, city }) => {
  const [position, setPosition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const geocode = async () => {
      if (!address) {
        setLoading(false);
        return;
      }

      try {
        const query = city ? `${address}, ${city}, Ethiopia` : `${address}, Ethiopia`;
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
          { headers: { 'User-Agent': 'MerkatoApp/1.0' } }
        );

        const data = await response.json();

        if (data && data.length > 0) {
          setPosition([parseFloat(data[0].lat), parseFloat(data[0].lon)]);
        } else {
          setPosition(DEFAULT_CENTER);
          setError('Could not find exact location, showing default area');
        }
      } catch {
        setPosition(DEFAULT_CENTER);
        setError('Geocoding service unavailable');
      } finally {
        setLoading(false);
      }
    };

    geocode();
  }, [address, city]);

  if (loading) {
    return (
      <div className="h-64 rounded-2xl bg-ink-100 dark:bg-ink-800 flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-brand-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="rounded-2xl overflow-hidden border border-ink-200 dark:border-ink-800">
      {error && (
        <div className="px-4 py-2 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 text-xs font-medium flex items-center gap-2">
          <MapPin className="h-3 w-3" />
          {error}
        </div>
      )}
      <MapContainer
        center={position || DEFAULT_CENTER}
        zoom={14}
        style={{ height: '280px', width: '100%' }}
        scrollWheelZoom={false}
        dragging={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={position || DEFAULT_CENTER} icon={markerIcon}>
          <Popup>
            <div className="text-sm">
              <p className="font-bold">Delivery Address</p>
              <p>{address}{city ? `, ${city}` : ''}</p>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};

export default DeliveryMap;
