import { divIcon } from "leaflet";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import type { Medico } from "../App";

interface FormularioMedicoProps {
  aoCriarMedico: (medico: Medico) => void;
}

interface DadosFormulario {
  name: string;
  specialty: string;
  address: string;
  phone: string;
}

interface CoordenadasEndereco {
  latitude: number;
  longitude: number;
}

const CIDADE_PADRAO = "Araraquara";
const ESTADO_PADRAO = "SP";
const PAIS_PADRAO = "Brasil";

const FORMULARIO_INICIAL: DadosFormulario = {
  name: "",
  specialty: "",
  address: "",
  phone: "",
};

const iconePosicaoSelecionada = divIcon({
  className: "",
  html: `
    <div
      style="
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: #d32f2f;
        border: 3px solid #ffffff;
        box-shadow: 0 0 10px rgba(0, 0, 0, 0.35);
      "
    ></div>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  popupAnchor: [0, -10],
});

function CentralizarMapa({ posicao }: { posicao: [number, number] | null }) {
  const mapa = useMap();

  useEffect(() => {
    if (!posicao) {
      return;
    }

    mapa.flyTo(posicao, Math.max(mapa.getZoom(), 16), {
      duration: 0.8,
    });
  }, [mapa, posicao]);

  return null;
}

function montarConsultaEndereco(endereco: string) {
  const texto = endereco.trim();
  const textoNormalizado = texto.toLowerCase();
  const possuiCidade = texto.includes(",");
  const mencionaBrasil =
    textoNormalizado.includes("brasil") || textoNormalizado.includes("brazil");

  let consulta = possuiCidade
    ? texto
    : `${texto}, ${CIDADE_PADRAO}, ${ESTADO_PADRAO}, ${PAIS_PADRAO}`;

  if (possuiCidade && !mencionaBrasil) {
    consulta = `${consulta}, ${PAIS_PADRAO}`;
  }

  return consulta;
}

function FormularioMedico({ aoCriarMedico }: FormularioMedicoProps) {
  const [posicaoSelecionada, setPosicaoSelecionada] = useState<[number, number] | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [buscandoCoordenadas, setBuscandoCoordenadas] = useState(false);
  const [erro, setErro] = useState("");
  const [coordenadasEndereco, setCoordenadasEndereco] = useState<CoordenadasEndereco | null>(null);
  const [dadosFormulario, setDadosFormulario] = useState<DadosFormulario>(FORMULARIO_INICIAL);

  useMapEvents({
    click(event) {
      setPosicaoSelecionada([event.latlng.lat, event.latlng.lng]);
      setErro("");
      setCoordenadasEndereco(null);
      setDadosFormulario(FORMULARIO_INICIAL);
    },
  });

  useEffect(() => {
    const endereco = dadosFormulario.address.trim();

    if (endereco.length < 5) {
      setCoordenadasEndereco(null);
      return;
    }

    let cancelado = false;

    const timeoutId = setTimeout(async () => {
      setBuscandoCoordenadas(true);

      try {
        const consulta = montarConsultaEndereco(endereco);
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(consulta)}&format=json&limit=1&countrycodes=br&addressdetails=1`;
        const response = await fetch(url, {
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Falha ao consultar endereco");
        }

        const resultado = (await response.json()) as Array<{ lat: string; lon: string }>;

        if (!resultado.length) {
          if (!cancelado) {
            setCoordenadasEndereco(null);
          }
          return;
        }

        const latitude = Number(resultado[0].lat);
        const longitude = Number(resultado[0].lon);

        if (!cancelado && Number.isFinite(latitude) && Number.isFinite(longitude)) {
          setCoordenadasEndereco({ latitude, longitude });
          setPosicaoSelecionada([latitude, longitude]);
        }
      } catch {
        if (!cancelado) {
          setCoordenadasEndereco(null);
        }
      } finally {
        if (!cancelado) {
          setBuscandoCoordenadas(false);
        }
      }
    }, 700);

    return () => {
      cancelado = true;
      clearTimeout(timeoutId);
    };
  }, [dadosFormulario.address]);

  async function enviarFormulario(event: FormEvent) {
    event.preventDefault();

    if (!coordenadasEndereco) {
      setErro("Endereco nao encontrado. Verifique e tente novamente.");
      return;
    }

    setEnviando(true);
    setErro("");

    try {
      const response = await fetch("http://localhost:3000/doctors", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...dadosFormulario,
          latitude: coordenadasEndereco.latitude,
          longitude: coordenadasEndereco.longitude,
        }),
      });

      if (!response.ok) {
        const dadosErro = await response.json().catch(() => ({}));
        throw new Error(dadosErro.message || "Nao foi possivel criar o medico");
      }

      const medicoCriado: Medico = await response.json();
      aoCriarMedico(medicoCriado);
      setPosicaoSelecionada(null);
      setCoordenadasEndereco(null);
      setDadosFormulario(FORMULARIO_INICIAL);
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : "Erro inesperado";
      setErro(mensagem);
    } finally {
      setEnviando(false);
    }
  }

  if (!posicaoSelecionada) {
    return null;
  }

  return (
    <>
      <CentralizarMapa posicao={posicaoSelecionada} />
      <Marker position={posicaoSelecionada} icon={iconePosicaoSelecionada}>
        <Popup
          autoClose={false}
          eventHandlers={{
            remove: () => setPosicaoSelecionada(null),
          }}
        >
          <form onSubmit={enviarFormulario} style={{ minWidth: 240 }}>
            <div style={{ marginBottom: 8, fontWeight: 600 }}>Novo medico</div>

            <input
              type="text"
              placeholder="Nome"
              value={dadosFormulario.name}
              onChange={(event) =>
                setDadosFormulario((anterior) => ({ ...anterior, name: event.target.value }))
              }
              style={{ width: "100%", marginBottom: 6 }}
              required
            />

            <input
              type="text"
              placeholder="Especialidade"
              value={dadosFormulario.specialty}
              onChange={(event) =>
                setDadosFormulario((anterior) => ({ ...anterior, specialty: event.target.value }))
              }
              style={{ width: "100%", marginBottom: 6 }}
              required
            />

            <input
              type="text"
              placeholder="Rua, numero, cidade"
              value={dadosFormulario.address}
              onChange={(event) => {
                setErro("");
                setCoordenadasEndereco(null);
                setDadosFormulario((anterior) => ({ ...anterior, address: event.target.value }));
              }}
              style={{ width: "100%", marginBottom: 6 }}
              required
            />

            <input
              type="text"
              placeholder="Telefone"
              value={dadosFormulario.phone}
              onChange={(event) =>
                setDadosFormulario((anterior) => ({ ...anterior, phone: event.target.value }))
              }
              style={{ width: "100%", marginBottom: 8 }}
              required
            />

            {buscandoCoordenadas ? (
              <div style={{ color: "#555", fontSize: 12, marginBottom: 8 }}>
                Buscando coordenadas...
              </div>
            ) : null}

            {!buscandoCoordenadas && coordenadasEndereco ? (
              <div style={{ color: "#2e7d32", fontSize: 12, marginBottom: 8 }}>
                Coordenadas encontradas: {coordenadasEndereco.latitude.toFixed(5)},{" "}
                {coordenadasEndereco.longitude.toFixed(5)}
              </div>
            ) : null}

            <div style={{ color: "#555", fontSize: 12, marginBottom: 8 }}>
              Exemplo: Avenida Sete de Setembro, 120, Araraquara
            </div>

            {erro ? (
              <div style={{ color: "#b00020", fontSize: 12, marginBottom: 8 }}>{erro}</div>
            ) : null}

            <button
              type="submit"
              disabled={enviando || buscandoCoordenadas}
              style={{ width: "100%" }}
            >
              {enviando ? "Salvando..." : "Salvar medico"}
            </button>
          </form>
        </Popup>
      </Marker>
    </>
  );
}

export default FormularioMedico;
