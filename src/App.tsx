import { useMemo, useState } from "react";
import Bipagem from "./pages/Bipagem";
import Devolucao from "./pages/Devolucao";
import Motoristas from "./pages/Motoristas";
import Cafe from "./pages/Cafe";
import Dashboard from "./pages/Dashboard";
import "./styles/App.css";

interface MotoristaCafe {
  id: number;
  nome: string;
  placa_veiculo: string;
}

type Page = "bipagem" | "devolucao" | "motoristas" | "cafe" | "dashboard";

function getDataLocalHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

export default function App() {
  const dataHoje = getDataLocalHoje();

  const [currentPage, setCurrentPage] = useState<Page>("bipagem");
  const [motoristaCafe, setMotoristaCafe] = useState<MotoristaCafe | null>(null);
  const [dataCafe, setDataCafe] = useState<string>(dataHoje);

  const pageTitle = useMemo(() => {
    switch (currentPage) {
      case "bipagem":
        return "Bipagem";
      case "devolucao":
        return "Devolução";
      case "motoristas":
        return "Motoristas";
      case "cafe":
        return "CAF";
      case "dashboard":
        return "Dashboard";
      default:
        return "Sistema";
    }
  }, [currentPage]);

  function abrirPagina(page: Page) {
    setCurrentPage(page);
  }

  function abrirCafe(motorista: MotoristaCafe) {
    setMotoristaCafe(motorista);
    setDataCafe(getDataLocalHoje());
    setCurrentPage("cafe");
  }

  function voltarParaMotoristas() {
    setCurrentPage("motoristas");
  }

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="sidebar-brand">
            <div className="sidebar-brand-glow" />
            <h1>Logística JV</h1>
            <p>{pageTitle}</p>
          </div>

          <nav className="sidebar-nav">
            <button
              type="button"
              className={`sidebar-item ${currentPage === "bipagem" ? "active" : ""}`}
              onClick={() => abrirPagina("bipagem")}
            >
              <span className="sidebar-icon">📦</span>
              <span>Bipagem</span>
            </button>

            <button
              type="button"
              className={`sidebar-item ${currentPage === "devolucao" ? "active" : ""}`}
              onClick={() => abrirPagina("devolucao")}
            >
              <span className="sidebar-icon">↩</span>
              <span>Devolução</span>
            </button>

            <button
              type="button"
              className={`sidebar-item ${
                currentPage === "motoristas" || currentPage === "cafe" ? "active" : ""
              }`}
              onClick={() => abrirPagina("motoristas")}
            >
              <span className="sidebar-icon">🚚</span>
              <span>Motoristas</span>
            </button>

            <button
              type="button"
              className={`sidebar-item ${currentPage === "dashboard" ? "active" : ""}`}
              onClick={() => abrirPagina("dashboard")}
            >
              <span className="sidebar-icon">📊</span>
              <span>Dashboard</span>
            </button>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-status-dot" />
          <span>Sistema online</span>
        </div>
      </aside>

      <main className="main-content">
        {currentPage === "bipagem" && <Bipagem />}
        {currentPage === "devolucao" && <Devolucao />}
        {currentPage === "motoristas" && <Motoristas abrirCafe={abrirCafe} />}
        {currentPage === "cafe" && motoristaCafe && (
          <Cafe
            motorista={motoristaCafe}
            dataSelecionada={dataCafe}
            voltar={voltarParaMotoristas}
          />
        )}
        {currentPage === "dashboard" && <Dashboard />}
      </main>
    </div>
  );
}