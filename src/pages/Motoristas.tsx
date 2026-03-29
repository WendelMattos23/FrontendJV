import { useEffect, useRef, useState } from "react";
import api from "../services/api";
import "../styles/MotoristasStyles.css";

/* =======================
   TIPOS
======================= */
interface Motorista {
  id: number;
  nome: string;
  email: string;
  placa_veiculo: string;
  pacotes: number;
}

interface Props {
  abrirCafe: (motorista: Motorista) => void;
}

/* =======================
   COMPONENTE
======================= */
export default function Motoristas({ abrirCafe }: Props) {
  const [motoristas, setMotoristas] = useState<Motorista[]>([]);
  const [selecionado, setSelecionado] = useState<Motorista | null>(null);
  const [loading, setLoading] = useState(true);

  const selecionadoId = useRef<number | null>(null);

  async function buscarMotoristas() {
    try {
      const response = await api.get("/motoristas");
      const lista = response.data;

      setMotoristas(lista);

      if (selecionadoId.current) {
        const encontrado = lista.find(
          (m: Motorista) => m.id === selecionadoId.current
        );
        setSelecionado(encontrado || null);
      }
    } catch (error) {
      console.error("Erro ao buscar motoristas", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    buscarMotoristas();

    const interval = setInterval(buscarMotoristas, 10000);
    return () => clearInterval(interval);
  }, []);

  function selecionarMotorista(m: Motorista) {
    setSelecionado(m);
    selecionadoId.current = m.id;
  }

  return (
    <div className="motoristas-container">
      <div className="motoristas-header">
        <h1>Motoristas</h1>
      </div>

      <div className="motoristas-content">
        <div className="motoristas-lista">
          {loading ? (
            <p className="vazio">Carregando motoristas...</p>
          ) : motoristas.length > 0 ? (
            motoristas.map((m) => (
              <div
                key={m.id}
                className={`motorista-item ${
                  selecionado?.id === m.id ? "ativo" : ""
                }`}
                onClick={() => selecionarMotorista(m)}
              >
                <strong>{m.nome}</strong>

                <div className="motorista-meta">
                  <span>🚚 {m.placa_veiculo}</span>
                  <span className="pacotes-badge">📦 {m.pacotes}</span>
                </div>
              </div>
            ))
          ) : (
            <p className="vazio">Nenhum motorista encontrado</p>
          )}
        </div>

        <div className="motoristas-side">
          {selecionado ? (
            <div className="motoristas-card">
              <h2>{selecionado.nome}</h2>

              <p>
                <strong>Email:</strong> {selecionado.email}
              </p>

              <p>
                <strong>Placa:</strong> {selecionado.placa_veiculo}
              </p>

              <p>
                <strong>Pacotes bipados:</strong>{" "}
                <span className="pacotes-total">{selecionado.pacotes}</span>
              </p>

              <button
                className="btn-neon"
                onClick={() => abrirCafe(selecionado)}
                type="button"
              >
                ☕ Gerar CAF
              </button>
            </div>
          ) : (
            <div className="motoristas-card sem-selecao">
              <h2>Nenhum motorista selecionado</h2>
              <p>Clique em um motorista para ver os detalhes.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}