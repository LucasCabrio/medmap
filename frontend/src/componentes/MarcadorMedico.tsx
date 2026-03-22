import { useMemo, useState } from "react";
import { divIcon } from "leaflet";
import { Marker, Popup } from "react-leaflet";
import type { Medico } from "../App";

interface MarcadorMedicoProps {
  medico: Medico;
  cor: string;
  aoExcluirMedico: (idMedico: string) => void;
}

function MarcadorMedico({ medico, cor, aoExcluirMedico }: MarcadorMedicoProps) {
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState("");

  const iconeColorido = useMemo(
    () =>
      divIcon({
        className: "",
        html: `<div style="background:${cor}; width:18px; height:18px; border-radius:50%; border:2px solid #fff; box-shadow:0 0 4px rgba(0,0,0,.45);"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
        popupAnchor: [0, -9],
      }),
    [cor]
  );

  async function excluirMedico() {
    setExcluindo(true);
    setErro("");

    try {
      const response = await fetch(`http://localhost:3000/doctors/${medico._id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const dadosErro = await response.json().catch(() => ({}));
        throw new Error(dadosErro.message || "Nao foi possivel excluir o medico");
      }

      aoExcluirMedico(medico._id);
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : "Erro inesperado";
      setErro(mensagem);
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <Marker position={[medico.latitude, medico.longitude]} icon={iconeColorido}>
      <Popup>
        <b>{medico.name}</b>
        <br />
        {medico.specialty}
        <br />
        {medico.address}
        <br />
        {medico.phone}
        <br />
        <button
          type="button"
          onClick={excluirMedico}
          disabled={excluindo}
          style={{ marginTop: 8, width: "100%" }}
        >
          {excluindo ? "Excluindo..." : "Excluir Medico"}
        </button>
        {erro ? <div style={{ color: "#b00020", marginTop: 6 }}>{erro}</div> : null}
      </Popup>
    </Marker>
  );
}

export default MarcadorMedico;
