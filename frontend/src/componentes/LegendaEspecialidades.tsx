interface LegendaEspecialidadesProps {
  especialidades: string[];
  coresPorEspecialidade: Record<string, string>;
}

function LegendaEspecialidades({
  especialidades,
  coresPorEspecialidade,
}: LegendaEspecialidadesProps) {
  if (especialidades.length === 0) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        top: 66,
        right: 12,
        zIndex: 1000,
        background: "#fff",
        padding: "10px 12px",
        borderRadius: 8,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
        minWidth: 210,
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 8 }}>Legenda de cores</div>
      {especialidades.map((especialidade) => (
        <div
          key={especialidade}
          style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: coresPorEspecialidade[especialidade] || "#555",
              border: "1px solid #ddd",
              display: "inline-block",
            }}
          />
          <span>{especialidade}</span>
        </div>
      ))}
    </div>
  );
}

export default LegendaEspecialidades;
