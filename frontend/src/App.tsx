import { useEffect, useMemo, useState } from "react";
import "leaflet/dist/leaflet.css";
import FiltroEspecialidade from "./componentes/FiltroEspecialidade";
import LegendaEspecialidades from "./componentes/LegendaEspecialidades";
import MapaMedicos from "./componentes/MapaMedicos";

export interface Medico {
  _id: string;
  name: string;
  specialty: string;
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
}

const CORES_PADRAO: Record<string, string> = {
  cardiologista: "#e53935",
  dermatologista: "#1e88e5",
  pediatra: "#43a047",
  "clinico geral": "#fdd835",
  "clínico geral": "#fdd835",
};

function gerarCorAleatoria() {
  const hue = Math.floor(Math.random() * 360);
  return `hsl(${hue}, 70%, 45%)`;
}

function obterCorPadrao(especialidade: string) {
  const chave = especialidade.trim().toLowerCase();
  return CORES_PADRAO[chave];
}

function App() {
  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [especialidadeSelecionada, setEspecialidadeSelecionada] = useState("");
  const [coresPorEspecialidade, setCoresPorEspecialidade] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("http://localhost:3000/doctors")
      .then((res) => res.json())
      .then((data: Medico[]) => setMedicos(data));
  }, []);

  useEffect(() => {
    setCoresPorEspecialidade((coresAtuais) => {
      const novasCores = { ...coresAtuais };
      let alterou = false;

      medicos.forEach((medico) => {
        if (!novasCores[medico.specialty]) {
          novasCores[medico.specialty] = obterCorPadrao(medico.specialty) || gerarCorAleatoria();
          alterou = true;
        }
      });

      return alterou ? novasCores : coresAtuais;
    });
  }, [medicos]);

  const especialidades = useMemo(
    () => Array.from(new Set(medicos.map((medico) => medico.specialty))).sort((a, b) => a.localeCompare(b)),
    [medicos]
  );

  const medicosFiltrados = useMemo(
    () =>
      especialidadeSelecionada
        ? medicos.filter((medico) => medico.specialty === especialidadeSelecionada)
        : medicos,
    [medicos, especialidadeSelecionada]
  );

  return (
    <div style={{ position: "relative", height: "100vh", width: "100vw" }}>
      <FiltroEspecialidade
        especialidades={especialidades}
        especialidadeSelecionada={especialidadeSelecionada}
        aoMudarEspecialidade={setEspecialidadeSelecionada}
      />
      {especialidadeSelecionada === "" ? (
        <LegendaEspecialidades
          especialidades={especialidades}
          coresPorEspecialidade={coresPorEspecialidade}
        />
      ) : null}
      <MapaMedicos
        centro={[-21.7946, -48.1766]}
        zoom={13}
        medicos={medicosFiltrados}
        coresPorEspecialidade={coresPorEspecialidade}
        aoCriarMedico={(novoMedico) => setMedicos((anteriores) => [...anteriores, novoMedico])}
        aoExcluirMedico={(idMedico) =>
          setMedicos((anteriores) => anteriores.filter((medico) => medico._id !== idMedico))
        }
      />
    </div>
  );
}

export default App;
