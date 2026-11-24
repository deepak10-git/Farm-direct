import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin } from 'lucide-react';

// Fix default leaflet marker icon issue in Vite bundlers
const customIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export default function FarmLocationMap({ coordinates = [12.5234, 76.8967], title = 'Farm Location', locationName = 'Mandya, Karnataka' }) {
  const position = Array.isArray(coordinates) && coordinates.length === 2 ? coordinates : [12.5234, 76.8967];

  return (
    <div className="w-full h-64 rounded-2xl overflow-hidden border border-farm-border shadow-farm-sm relative z-0">
      <MapContainer
        center={position}
        zoom={11}
        scrollWheelZoom={false}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={position} icon={customIcon}>
          <Popup>
            <div className="p-1">
              <strong className="text-xs font-bold text-farm-dark block">{title}</strong>
              <span className="text-[11px] text-farm-muted">{locationName}</span>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
      <div className="absolute bottom-2 left-2 z-[400] bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-semibold text-farm-dark border border-gray-200 flex items-center gap-1 shadow-sm">
        <MapPin className="w-3 h-3 text-primary-800" />
        <span>Approx. Farm Coordinates: {position[0].toFixed(3)}, {position[1].toFixed(3)}</span>
      </div>
    </div>
  );
}
