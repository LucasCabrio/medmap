import { divIcon } from "leaflet";
import { MapContainer, TileLayer } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import type { Medico } from "../App";
import FormularioMedico from "./FormularioMedico";
import MarcadorMedico from "./MarcadorMedico";

interface MapaMedicosProps {
  centro: [number, number];
  zoom: number;
  medicos: Medico[];
  coresPorEspecialidade: Record<string, string>;
  aoCriarMedico: (medico: Medico) => void;
  aoExcluirMedico: (idMedico: string) => void;
}

function criarIconeCluster(cluster: any) {
  const total = cluster.getChildCount();

  let tamanho = 40;
  let cor = "#1e88e5";

  if (total > 30) {
    tamanho = 64;
    cor = "#e53935";
  } else if (total > 10) {
    tamanho = 52;
    cor = "#fb8c00";
  }

  return divIcon({
    className: "cluster-medicos-personalizado",
    html: `
      <div
        style="
          width: ${tamanho}px;
          height: ${tamanho}px;
          border-radius: 50%;
          background: ${cor};
          border: 3px solid #ffffff;
          box-shadow: 0 6px 14px rgba(0, 0, 0, 0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-weight: 800;
          font-size: 16px;
          line-height: 1;
        "
      >
        ${total}
      </div>
    `,
    iconSize: [tamanho, tamanho],
    iconAnchor: [tamanho / 2, tamanho / 2],
  });
}

function MapaMedicos({
  centro,
  zoom,
  medicos,
  coresPorEspecialidade,
  aoCriarMedico,
  aoExcluirMedico,
}: MapaMedicosProps) {
  return (
    <MapContainer center={centro} zoom={zoom} style={{ height: "100%", width: "100%" }}>
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <FormularioMedico aoCriarMedico={aoCriarMedico} />

      <MarkerClusterGroup chunkedLoading iconCreateFunction={criarIconeCluster}>
        {medicos.map((medico) => (
          <MarcadorMedico
            key={medico._id}
            medico={medico}
            cor={coresPorEspecialidade[medico.specialty] || "#555"}
            aoExcluirMedico={aoExcluirMedico}
          />
        ))}
      </MarkerClusterGroup>
    </MapContainer>
  );
}

export default MapaMedicos;
