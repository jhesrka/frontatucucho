import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";

// Arregla el ícono por defecto en leaflet (parcel/vite)
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function ClickHandler({ onPick }) {
  useMapEvents({
    click: (e) => {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

/**
 * Props:
 * - value: { lat: number|null, lng: number|null }
 * - onChange: (coords: {lat:number, lng:number}) => void
 * - height?: string (ej "280px")
 */
const MapController = ({ center }) => {
  const map = useMapEvents({});
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
};

const NegocioUbicacionPicker = ({ value, onChange, height = "280px" }) => {
  const [center, setCenter] = useState(
    value?.lat && value?.lng ? [value.lat, value.lng] : [-0.129595, -78.514244]
  );

  useEffect(() => {
    if (value?.lat && value?.lng) {
      setCenter([value.lat, value.lng]);
    }
    // Si no hay value, ya se inicializó con default o se queda donde está.
    // Opcional: Geolocation logic si es null
  }, [value?.lat, value?.lng]);

  const handlePick = (coords) => {
    onChange(coords);
  };

  return (
    <div className="w-full rounded-lg overflow-hidden border border-gray-200">
      <MapContainer center={center} zoom={14} style={{ width: "100%", height }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController center={center} />
        <ClickHandler onPick={handlePick} />
        {value?.lat && value?.lng && (
          <Marker position={[value.lat, value.lng]} />
        )}
      </MapContainer>
    </div>
  );
};

export default NegocioUbicacionPicker;
