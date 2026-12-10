import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker } from 'react-leaflet';
import { ptBR } from '../../i18n/pt-BR';
import { Card } from '../../components/ui/Card';
import { formatNumberBr } from '../../lib/format';

export function PontoMapCard({
  coords,
  identificador,
}: {
  coords: [number, number] | null;
  identificador: string;
}) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b px-4 py-3">
        <h2 className="text-sm font-bold text-[var(--color-primary)]">{identificador}</h2>
        <p className="text-xs text-[var(--color-muted)]">
          {coords
            ? `${ptBR.ponto.coordenadas}: ${formatNumberBr(coords[1], 5)}°, ${formatNumberBr(coords[0], 5)}°`
            : ptBR.ponto.semCoordenadas}
        </p>
        <Link to="/map" className="mt-1 inline-block text-xs text-[var(--color-primary)] hover:underline">
          {ptBR.ponto.abrirMapaGeral}
        </Link>
      </div>
      <div className="h-72">
        {coords ? (
          <MapContainer center={[coords[1], coords[0]]} zoom={12} className="h-full w-full">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <CircleMarker
              center={[coords[1], coords[0]]}
              radius={14}
              pathOptions={{ color: '#1a5f7a', fillColor: '#dc2626', fillOpacity: 0.9 }}
            />
          </MapContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-[var(--color-muted)]">
            {ptBR.ponto.semCoordenadas}
          </div>
        )}
      </div>
    </Card>
  );
}
