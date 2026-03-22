interface FiltroEspecialidadeProps {
  especialidades: string[];
  especialidadeSelecionada: string;
  aoMudarEspecialidade: (especialidade: string) => void;
}

function FiltroEspecialidade({
  especialidades,
  especialidadeSelecionada,
  aoMudarEspecialidade,
}: FiltroEspecialidadeProps) {
  return (
    <div
      style={{
        position: "absolute",
        top: 12,
        right: 12,
        zIndex: 1000,
        background: "#fff",
        padding: "10px 12px",
        borderRadius: 8,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}
    >
      <label htmlFor="filtro-especialidade">Especialidade:</label>
      <select
        id="filtro-especialidade"
        value={especialidadeSelecionada}
        onChange={(event) => aoMudarEspecialidade(event.target.value)}
      >
        <option value="">Todas as especialidades</option>
        {especialidades.map((especialidade) => (
          <option key={especialidade} value={especialidade}>
            {especialidade}
          </option>
        ))}
      </select>
    </div>
  );
}

export default FiltroEspecialidade;
