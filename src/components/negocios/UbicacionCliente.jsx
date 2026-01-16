import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useUbicacionStore } from "../../context/useUbicacionStore.jsX";
import { CreatingPostAnimated } from "../../utils";

// Corrige íconos de Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  return (
    <Marker
      position={position}
      draggable
      eventHandlers={{
        dragend: (e) => {
          setPosition(e.target.getLatLng());
        },
      }}
    />
  );
}

export default function SeleccionarUbicacion() {
  const {
    ubicacion,
    detalle,
    confirmada,
    setUbicacion,
    setDetalle,
    confirmarUbicacion,
    resetUbicacion,
  } = useUbicacionStore();

  const [localPosition, setLocalPosition] = useState(null);
  const [loadingMapa, setLoadingMapa] = useState(true);
  const [geoError, setGeoError] = useState(false);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUbicacion(coords);
        setLocalPosition(coords);
        setLoadingMapa(false);
      },
      () => {
        setGeoError(true);
        const defaultCoords = { lat: -0.1302372, lng: -78.5148776 }; // Atucucho
        setUbicacion(defaultCoords);
        setLocalPosition(defaultCoords);
        setLoadingMapa(false);
      }
    );
  }, []);

  useEffect(() => {
    if (localPosition) {
      setUbicacion(localPosition);
    }
  }, [localPosition]);

  return (
    <div className="mb-4 space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        📍 Selecciona tu ubicación para el envío:
      </label>

      {loadingMapa ? (
        <div className="h-56 flex items-center justify-center bg-gray-100 rounded">
          <CreatingPostAnimated
            message="Cargando mapa..."
            textColor="text-blue-950"
          />
        </div>
      ) : (
        <div className="h-56 rounded overflow-hidden">
          <MapContainer
            center={localPosition}
            zoom={17}
            scrollWheelZoom={false}
            className="h-full w-full z-0"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <LocationMarker
              position={localPosition}
              setPosition={setLocalPosition}
            />
          </MapContainer>
        </div>
      )}

      {geoError && (
        <p className="text-sm text-red-500">
          ❗ No pudimos acceder a tu ubicación. Puedes mover el marcador
          manualmente o habilitar el permiso desde tu navegador.
        </p>
      )}

      <input
        type="text"
        placeholder="Ej: Casa blanca con reja gris"
        value={detalle}
        onChange={(e) => setDetalle(e.target.value)}
        className="w-full border rounded p-2 text-sm"
      />

      {!confirmada ? (
        <button
          onClick={confirmarUbicacion}
          disabled={loadingMapa}
          className="btn disabled:opacity-50 mx-auto"
        >
          Confirmar ubicación
        </button>
      ) : (
        <div className="flex items-center justify-between">
          <p className="text-green-600 text-sm">✅ Ubicación confirmada</p>
          <button
            onClick={resetUbicacion}
            className="text-blue-950 text-xs underline ml-2"
          >
            Editar ubicación
          </button>
        </div>
      )}
    </div>
  );
}
