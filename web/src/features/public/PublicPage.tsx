import { useQuery } from '@tanstack/react-query';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { MARKER_COLORS, MARKER_LABELS, type QualityLevel } from '../../lib/quality';
import { ptBR } from '../../i18n/pt-BR';

interface PublicMapa {
  features: Array<{
    geometry: { coordinates: [number, number] };
    properties: { rioNome: string; qualidade: QualityLevel };
  }>;
}

export function PublicPage() {
  const { data } = useQuery({
    queryKey: ['public-mapa'],
    queryFn: async () => {
      const res = await fetch('/api/public/mapa');
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      return json.data as PublicMapa;
    },
    refetchInterval: 120_000,
  });

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <header className="border-b bg-white px-6 py-4">
        <span className="text-xl font-bold text-[var(--color-primary)]">{ptBR.publico.titulo}</span>
        <span className="ml-3 text-sm text-[var(--color-muted)]">{ptBR.publico.subtitulo}</span>
      </header>
      <div className="flex-1 p-4">
        <MapContainer
          center={[-15.78, -47.93]}
          zoom={4}
          className="h-[calc(100vh-5rem)] w-full rounded-xl"
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {(data?.features ?? []).map((f, i) => {
            const [lng, lat] = f.geometry.coordinates;
            const q = f.properties.qualidade;
            return (
              <CircleMarker
                key={i}
                center={[lat, lng]}
                radius={8}
                pathOptions={{
                  color: MARKER_COLORS[q],
                  fillColor: MARKER_COLORS[q],
                  fillOpacity: 0.85,
                }}
              >
                <Popup>
                  {f.properties.rioNome}
                  <br />
                  {ptBR.publico.qualidade}: {MARKER_LABELS[q]}
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
