import { useEffect, useRef, useState } from "react";
import api from "../services/api";
import "../styles/DevolucaoStyles.css";

export default function Devolucao() {
  const [pacotes, setPacotes] = useState<string[]>([]);
  const [codigo, setCodigo] = useState("");
  const [status, setStatus] = useState<"ok" | "dup" | "erro" | null>(null);
  const [mensagem, setMensagem] = useState("");
  const [salvando, setSalvando] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const okAudioRef = useRef<HTMLAudioElement | null>(null);
  const erroAudioRef = useRef<HTMLAudioElement | null>(null);
  const listaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    okAudioRef.current = new Audio("/sounds/correct-156911.mp3");
    erroAudioRef.current = new Audio("/sounds/error-126627.mp3");
  }, []);

  const tocarOk = () => {
    okAudioRef.current?.play().catch(() => {});
  };

  const tocarErro = () => {
    erroAudioRef.current?.play().catch(() => {});
  };

  const limparStatusDepois = (tempo = 1200) => {
    window.setTimeout(() => {
      setStatus(null);
      setMensagem("");
    }, tempo);
  };

  const adicionarPacote = () => {
    const cod = codigo.trim().toUpperCase();

    if (!cod) {
      inputRef.current?.focus();
      return;
    }

    if (pacotes.includes(cod)) {
      tocarErro();
      setStatus("dup");
      setMensagem("Essa AWB já foi adicionada nesta sessão.");
      setCodigo("");
      inputRef.current?.focus();
      limparStatusDepois(1000);
      return;
    }

    setPacotes((prev) => [...prev, cod]);
    setCodigo("");
    setStatus("ok");
    setMensagem("AWB adicionada à lista.");
    tocarOk();

    window.setTimeout(() => {
      if (listaRef.current) {
        listaRef.current.scrollTop = listaRef.current.scrollHeight;
      }
    }, 80);

    inputRef.current?.focus();
    limparStatusDepois(700);
  };

  const salvarNoBackend = async () => {
    if (pacotes.length === 0) {
      setStatus("erro");
      setMensagem("Nenhuma devolução para salvar.");
      tocarErro();
      limparStatusDepois(1000);
      return;
    }
  
    try {
      setSalvando(true);
  
      const res = await api.post("/devolucao/lote", {
        codigos: pacotes,
      });
  
      const salvos = res.data?.salvos || [];
      const ignorados = res.data?.ignorados || [];
      const erros = res.data?.erros || [];
  
      const restantes = pacotes.filter((p) => !salvos.includes(p));
      setPacotes(restantes);
  
      if (salvos.length > 0) {
        setStatus("ok");
        setMensagem(
          `${salvos.length} devolução(ões) salva(s) com sucesso.` +
            (ignorados.length > 0 ? ` Ignoradas: ${ignorados.length}.` : "") +
            (erros.length > 0 ? ` Erros: ${erros.length}.` : "")
        );
        tocarOk();
      } else if (ignorados.length > 0) {
        setStatus("dup");
        setMensagem(
          `Nenhuma nova devolução foi salva. Ignoradas: ${ignorados.length}.`
        );
        tocarErro();
      } else {
        setStatus("erro");
        setMensagem("Nenhuma devolução foi salva.");
        tocarErro();
      }
  
      inputRef.current?.focus();
      limparStatusDepois(1800);
    } catch (error) {
      console.error("Erro ao salvar devoluções:", error);
      setStatus("erro");
      setMensagem("Erro ao salvar devoluções.");
      tocarErro();
      inputRef.current?.focus();
      limparStatusDepois(1500);
    } finally {
      setSalvando(false);
    }
  };

  const keyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") adicionarPacote();
  };

  const removerPacote = (idx: number) => {
    setPacotes((prev) => prev.filter((_, i) => i !== idx));
    inputRef.current?.focus();
  };

  const imprimirLista = () => {
    const janela = window.open("", "", "width=1000,height=700");
    if (!janela) return;

    const dataAtual = new Date().toLocaleString("pt-BR", {
      timeZone: "America/Sao_Paulo",
    });

    const linhasTabela =
      pacotes.length > 0
        ? pacotes
            .map(
              (p, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td>${p}</td>
                </tr>
              `
            )
            .join("")
        : `
            <tr>
              <td colspan="2" style="text-align:center; padding: 28px;">
                Nenhum pacote devolvido.
              </td>
            </tr>
          `;

    janela.document.write(`
      <html>
        <head>
          <title>Relatório de Devolução</title>
          <style>
            * { box-sizing: border-box; }
            body {
              margin: 0;
              padding: 30px;
              font-family: Arial, Helvetica, sans-serif;
              color: #1a1a1a;
              background: #ffffff;
            }
            .print-wrapper {
              width: 100%;
              max-width: 950px;
              margin: 0 auto;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              gap: 20px;
              border-bottom: 3px solid #111;
              padding-bottom: 18px;
              margin-bottom: 24px;
            }
            .header-left h1 {
              margin: 0;
              font-size: 30px;
              color: #111;
            }
            .header-left p {
              margin: 6px 0 0;
              font-size: 14px;
              color: #555;
            }
            .header-right {
              text-align: right;
              font-size: 13px;
              color: #444;
            }
            .summary {
              display: grid;
              grid-template-columns: repeat(2, minmax(220px, 1fr));
              gap: 16px;
              margin-bottom: 24px;
            }
            .summary-card {
              border: 1px solid #d6d6d6;
              border-radius: 8px;
              padding: 14px 16px;
              background: #f8f8f8;
            }
            .summary-label {
              font-size: 12px;
              font-weight: 700;
              text-transform: uppercase;
              color: #666;
              margin-bottom: 6px;
            }
            .summary-value {
              font-size: 18px;
              font-weight: 700;
              color: #111;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
            }
            thead {
              background: #111;
              color: #fff;
            }
            th, td {
              border: 1px solid #cfcfcf;
              padding: 12px 14px;
              text-align: left;
              font-size: 14px;
            }
            th:first-child, td:first-child {
              width: 70px;
              text-align: center;
            }
            tbody tr:nth-child(even) {
              background: #f4f4f4;
            }
            @media print {
              body { padding: 18px; }
              .print-wrapper { max-width: 100%; }
              @page {
                size: A4;
                margin: 12mm;
              }
            }
          </style>
        </head>
        <body>
          <div class="print-wrapper">
            <div class="header">
              <div class="header-left">
                <h1>Relatório de Devolução de Pacotes</h1>
                <p>Documento gerado para conferência.</p>
              </div>
              <div class="header-right">
                <div><strong>Emitido em:</strong></div>
                <div>${dataAtual}</div>
              </div>
            </div>

            <div class="summary">
              <div class="summary-card">
                <div class="summary-label">Total de pacotes</div>
                <div class="summary-value">${pacotes.length}</div>
              </div>
              <div class="summary-card">
                <div class="summary-label">Tipo</div>
                <div class="summary-value">Devolução</div>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Código do pacote</th>
                </tr>
              </thead>
              <tbody>
                ${linhasTabela}
              </tbody>
            </table>
          </div>
        </body>
      </html>
    `);

    janela.document.close();
    janela.focus();

    setTimeout(() => {
      janela.print();
    }, 300);
  };

  return (
    <div className={`dev-container ${status ?? ""}`}>
      <div className="dev-top-line" />
      <h1 className="dev-title">Devolução de Pacotes</h1>

      <div className="dev-card">
        <div className="input-area">
          <input
            ref={inputRef}
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            onKeyDown={keyPress}
            className="dev-input"
            placeholder="Escaneie o código aqui..."
            autoComplete="off"
          />

          <button className="dev-btn" onClick={adicionarPacote} type="button">
            Bipar
          </button>
        </div>

        {mensagem && (
          <div
            className={`dev-feedback ${
              status === "ok" ? "ok" : status === "dup" ? "dup" : "erro"
            }`}
          >
            {mensagem}
          </div>
        )}

        <div className="dev-counter">{pacotes.length}</div>

        <div ref={listaRef} className="dev-lista-container">
          {pacotes.length === 0 ? (
            <div className="dev-empty">Nenhum pacote adicionado nesta sessão</div>
          ) : (
            pacotes.map((p, i) => (
              <div key={`${p}-${i}`} className="dev-item">
                <span>{p}</span>
                <button
                  className="dev-remove"
                  onClick={() => removerPacote(i)}
                  type="button"
                >
                  ✕
                </button>
              </div>
            ))
          )}
        </div>

        <div className="dev-actions">
          <button className="dev-btn secondary" onClick={imprimirLista} type="button">
            Imprimir
          </button>

          <button
            className="dev-btn secondary"
            onClick={salvarNoBackend}
            type="button"
            disabled={salvando || pacotes.length === 0}
          >
            {salvando ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </div>
    </div>
  );
}