import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/DashboardStyles.css";

interface Registro {
  id?: number;
  codigo: string;
  motorista: string | null;
  placa_veiculo?: string | null;
  tipo: "bipagem" | "devolucao";
  data_bipagem: string;
}

interface ResumoDashboard {
  total: number;
  bipagens: number;
  devolucoes: number;
  motoristasAtivos: number;
  ultimaOperacao: string | null;
}

interface PorMotoristaItem {
  motorista: string;
  total: number;
}

interface DashboardResponse {
  resumo: ResumoDashboard;
  operacoes: Registro[];
  porMotorista: PorMotoristaItem[];
}

const resumoInicial: ResumoDashboard = {
  total: 0,
  bipagens: 0,
  devolucoes: 0,
  motoristasAtivos: 0,
  ultimaOperacao: null,
};

function getDataLocalHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

export default function Dashboard() {
  const [data, setData] = useState(() => getDataLocalHoje());
  const [resumo, setResumo] = useState<ResumoDashboard>(resumoInicial);
  const [operacoes, setOperacoes] = useState<Registro[]>([]);
  const [porMotorista, setPorMotorista] = useState<PorMotoristaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    buscarDados();
  }, [data]);

  async function buscarDados() {
    try {
      setLoading(true);
      setErro("");

      const res = await api.get<DashboardResponse>(`/dashboard?data=${data}`);

      setResumo(res.data?.resumo || resumoInicial);
      setOperacoes(res.data?.operacoes || []);
      setPorMotorista(res.data?.porMotorista || []);
    } catch (e) {
      console.error("Erro ao buscar dashboard:", e);
      setResumo(resumoInicial);
      setOperacoes([]);
      setPorMotorista([]);
      setErro("Não foi possível carregar os dados do dashboard.");
    } finally {
      setLoading(false);
    }
  }

  const ultimaOperacaoFormatada = resumo.ultimaOperacao
    ? new Date(resumo.ultimaOperacao).toLocaleTimeString("pt-BR", {
        timeZone: "America/Sao_Paulo",
      })
    : "--:--";

  return (
    <div className="dash-container">
      <h1 className="dash-title">Dashboard Operacional</h1>

      <div className="dash-filter">
        <input
          type="date"
          value={data}
          onChange={(e) => setData(e.target.value)}
        />
      </div>

      <div className="dash-cards">
        <div className="dash-card">
          <span>Total de operações</span>
          <strong>{resumo.total}</strong>
        </div>

        <div className="dash-card">
          <span>Bipagens</span>
          <strong>{resumo.bipagens}</strong>
        </div>

        <div className="dash-card">
          <span>Devoluções</span>
          <strong>{resumo.devolucoes}</strong>
        </div>

        <div className="dash-card">
          <span>Motoristas ativos</span>
          <strong>{resumo.motoristasAtivos}</strong>
        </div>
      </div>

      <div className="dash-cards dash-cards-secondary">
        <div className="dash-card">
          <span>Última operação</span>
          <strong>{ultimaOperacaoFormatada}</strong>
        </div>

        <div className="dash-card">
          <span>Data selecionada</span>
          <strong>{new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR")}</strong>
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-table">
          <div className="dash-section-header">
            <h2>Operações do dia</h2>
            <span className="dash-badge">{operacoes.length}</span>
          </div>

          {loading ? (
            <p className="dash-message">Carregando...</p>
          ) : erro ? (
            <p className="dash-message dash-error">{erro}</p>
          ) : operacoes.length === 0 ? (
            <p className="dash-message">Nenhuma operação encontrada nesta data.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Hora</th>
                  <th>AWB</th>
                  <th>Motorista</th>
                  <th>Tipo</th>
                </tr>
              </thead>

              <tbody>
                {operacoes.map((r, i) => (
                  <tr key={`${r.codigo}-${r.data_bipagem}-${i}`}>
                    <td>
                      {new Date(r.data_bipagem).toLocaleTimeString("pt-BR", {
                        timeZone: "America/Sao_Paulo",
                      })}
                    </td>
                    <td>{r.codigo}</td>
                    <td>{r.tipo === "devolucao" ? "-" : r.motorista || "-"}</td>
                    <td className={r.tipo}>
                      {r.tipo === "bipagem" ? "Bipagem" : "Devolução"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="dash-resumo">
          <div className="dash-section-header">
            <h2>Por motorista</h2>
            <span className="dash-badge">{porMotorista.length}</span>
          </div>

          {loading ? (
            <p className="dash-message">Carregando...</p>
          ) : erro ? (
            <p className="dash-message dash-error">{erro}</p>
          ) : porMotorista.length === 0 ? (
            <p className="dash-message">Nenhuma bipagem encontrada nesta data.</p>
          ) : (
            porMotorista.map((item) => (
              <div key={item.motorista} className="resumo-item">
                <span>{item.motorista}</span>
                <strong>{item.total}</strong>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}