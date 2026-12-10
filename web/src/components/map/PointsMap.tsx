import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Button } from '@heroui/react';
import { formatDateBr, formatNumberBr } from '../../lib/format';
import { SIGNIFICADO_CATEGORIA, USO_CURTO } from '../../features/public/leituraPublica';
import { CATEGORIA_COR, type ColetaCalculada } from '../../features/public/qualidadePublica';

export function PointsMap({
  pontos,
  className = 'h-full min-h-[420px]',
}: {
  pontos: ColetaCalculada[];
  className?: string;
}) {
  const comCoordenada = pontos.filter((p) => p.latitude != null && p.longitude != null);
  const centro = comCoordenada[0];

  return (
    <div className={className}>
      <MapContainer
        center={centro ? [centro.latitude!, centro.longitude!] : [-15.0, -39.4]}
        zoom={centro ? 9 : 6}
        className="h-full w-full rounded-xl"
      >
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {comCoordenada.map((p) => {
          const color = p.categoria ? CATEGORIA_COR[p.categoria] : '#64748b';
          return (
            <CircleMarker
              key={p.pontoId}
              center={[p.latitude!, p.longitude!]}
              radius={9}
              pathOptions={{ color, fillColor: color, fillOpacity: 0.9, weight: 2 }}
            >
              <Popup>
                <div className="min-w-[200px] space-y-1 text-sm">
                  <p className="font-semibold">{p.identificador}</p>
                  <p className="text-slate-500">{p.rio}</p>
                  <p>Coleta de {formatDateBr(p.data)}</p>
                  <p>Nota: {formatNumberBr(p.iqa, 1)} de 100</p>
                  <p>{p.categoria ? SIGNIFICADO_CATEGORIA[p.categoria] : 'Sem nota nesta coleta.'}</p>
                  <p>{p.conamaClasse ? USO_CURTO[p.conamaClasse] : 'Sem classe indicativa'}</p>
                  <Button
                    as={Link}
                    to={`/pontos/${p.pontoId}`}
                    size="sm"
                    color="primary"
                    className="mt-2"
                  >
                    Ver detalhes
                  </Button>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
