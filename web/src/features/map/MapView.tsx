import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import {
  classificacaoToLevel,
  MARKER_COLORS,
} from '../../lib/quality';
import { formatNumberBr } from '../../lib/format';
import type { LocalMapFeature } from '../../types/home';

function FitBounds({ features }: { features: LocalMapFeature[] }) {
  const map = useMap();
  useEffect(() => {
    const coords = features.map((f) => f.geometry.coordinates);
    if (coords.length) {
      map.fitBounds(coords.map(([lng, lat]) => [lat, lng] as [number, number]));
    }
  }, [features, map]);
  return null;
}

export function MapView({
  features,
  selectedCoordKey,
  onSelect,
  className = 'h-full w-full',
}: {
  features: LocalMapFeature[];
  selectedCoordKey?: string | null;
  onSelect?: (coordKey: string) => void;
  className?: string;
}) {
  return (
    <MapContainer center={[-15.78, -47.93]} zoom={4} className={className}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <FitBounds features={features} />
      {features.map((f) => {
        const [lng, lat] = f.geometry.coordinates;
        const level = classificacaoToLevel(f.properties.classificacao);
        const selected = f.properties.coordKey === selectedCoordKey;
        return (
          <CircleMarker
            key={f.properties.coordKey}
            center={[lat, lng]}
            radius={selected ? 14 : 10}
            pathOptions={{
              color: selected ? '#1a5f7a' : MARKER_COLORS[level],
              fillColor: MARKER_COLORS[level],
              fillOpacity: selected ? 1 : 0.85,
              weight: selected ? 3 : 1,
            }}
            eventHandlers={{
              click: () => onSelect?.(f.properties.coordKey),
            }}
          >
            <Popup>
              <strong>
                {f.properties.identificadores.join(', ')}
                {f.properties.nPontos > 1 && ` (${f.properties.nPontos} pontos)`}
              </strong>
              <br />
              Nota: {formatNumberBr(f.properties.notaGeral, 1)} — {f.properties.classificacaoLabel}
              <br />
              {f.properties.nColetas} coleta(s)
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
