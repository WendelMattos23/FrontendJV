import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "../styles/CafeStyles.css";

interface Pacote {
  codigo: string;
  data_bipagem: string;
}

interface Props {
  motorista: {
    id: number;
    nome: string;
    placa_veiculo: string;
  };
  dataSelecionada: string;
  voltar: () => void;
}

export default function Cafe({ motorista, dataSelecionada, voltar }: Props) {
  const [pacotes, setPacotes] = useState<Pacote[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");
  const [dataFiltro, setDataFiltro] = useState(dataSelecionada);

  useEffect(() => {
    setDataFiltro(dataSelecionada);
  }, [dataSelecionada]);

  useEffect(() => {
    async function buscarPacotes() {
      try {
        setLoading(true);
        setErro("");

        const response = await api.get(
          `/motoristas/${motorista.id}/codigos?data=${dataFiltro}`
        );

        setPacotes(response.data || []);
      } catch (error) {
        console.error("Erro ao buscar pacotes:", error);
        setErro("Não foi possível carregar os pacotes do motorista.");
        setPacotes([]);
      } finally {
        setLoading(false);
      }
    }

    if (motorista?.id && dataFiltro) {
      buscarPacotes();
    }
  }, [motorista.id, dataFiltro]);

  const totalPacotes = pacotes.length;

  const dataFiltroFormatada = useMemo(() => {
    return new Date(`${dataFiltro}T00:00:00`).toLocaleDateString("pt-BR");
  }, [dataFiltro]);

  const dataEmissao = useMemo(() => {
    return new Date().toLocaleString("pt-BR", {
      timeZone: "America/Sao_Paulo",
    });
  }, []);

  function imprimirCafe(): void {
    if (loading) {
      alert("Aguarde o carregamento dos pacotes antes de imprimir.");
      return;
    }
  
    const janela = window.open("", "", "width=1000,height=700");
  
    if (!janela) {
      alert("Não foi possível abrir a janela de impressão.");
      return;
    }
  
    const linhasTabela =
      pacotes.length > 0
        ? pacotes
            .map((pacote, index) => {
              const dataObj = new Date(pacote.data_bipagem);
  
              const horario = dataObj.toLocaleTimeString("pt-BR", {
                timeZone: "America/Sao_Paulo",
              });
  
              const dataHoraCompleta = dataObj.toLocaleString("pt-BR", {
                timeZone: "America/Sao_Paulo",
              });
  
              return `
                <tr>
                  <td>${index + 1}</td>
                  <td>${pacote.codigo}</td>
                  <td>${horario}</td>
                  <td>${dataHoraCompleta}</td>
                </tr>
              `;
            })
            .join("")
        : `
            <tr>
              <td colspan="4" style="text-align:center; padding: 20px;">
                Nenhum pacote encontrado para este motorista nesta data.
              </td>
            </tr>
          `;
  
    janela.document.write(`
      <html>
        <head>
          <title>CAF - ${motorista.nome}</title>
          <style>
            * {
              box-sizing: border-box;
            }
  
            html, body {
              margin: 0;
              padding: 0;
              background: #ffffff;
              color: #111111;
              font-family: Arial, Helvetica, sans-serif;
            }
  
            body {
              padding: 24px;
            }
  
            .print-container {
              width: 100%;
              max-width: 1000px;
              margin: 0 auto;
            }
  
            .print-header-top {
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-size: 12px;
              margin-bottom: 24px;
            }
  
            .print-title-block {
              margin-bottom: 18px;
            }
  
            .print-title-block p {
              margin: 0 0 8px;
              font-size: 13px;
              letter-spacing: 0.08em;
            }
  
            .print-title-block h2 {
              margin: 0 0 6px;
              font-size: 22px;
            }
  
            .print-title-block span {
              font-size: 14px;
            }
  
            .print-summary {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 12px;
              margin-bottom: 18px;
            }
  
            .print-summary-item {
              border: 1px solid #cfcfcf;
              border-radius: 10px;
              padding: 10px 12px;
              background: #fff;
            }
  
            .print-summary-item span {
              display: block;
              font-size: 12px;
              margin-bottom: 6px;
            }
  
            .print-summary-item strong {
              display: block;
              font-size: 18px;
            }
  
            table {
              width: 100%;
              border-collapse: collapse;
              table-layout: fixed;
              margin-top: 8px;
            }
  
            thead {
              display: table-header-group;
            }
  
            tbody {
              display: table-row-group;
            }
  
            tr {
              page-break-inside: avoid;
              break-inside: avoid;
            }
  
            th, td {
              border: 1px solid #cfcfcf;
              padding: 8px 10px;
              font-size: 12px;
              text-align: left;
              vertical-align: top;
              word-break: break-word;
              white-space: normal;
            }
  
            th:first-child, td:first-child {
              width: 40px;
            }
  
            .print-footer {
              margin-top: 32px;
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 24px;
              page-break-inside: avoid;
              break-inside: avoid;
            }
  
            .print-signature {
              display: flex;
              flex-direction: column;
              gap: 8px;
            }
  
            .line {
              margin-top: 30px;
              height: 1px;
              background: #000;
            }
  
            @media print {
              html, body {
                margin: 0;
                padding: 0;
              }
  
              body {
                padding: 0;
              }
  
              .print-container {
                max-width: 100%;
              }
  
              @page {
                size: A4 portrait;
                margin: 10mm;
              }
            }
          </style>
        </head>
        <body>
          <div class="print-container">
            <div class="print-header-top">
              <span>${dataEmissao}</span>
              <span>Sistema Logístico</span>
            </div>
  
            <div class="print-title-block">
              <p>DOCUMENTO OPERACIONAL</p>
              <h2>CAF - Comprovante de Atividade de Frota</h2>
              <span>Relatório de pacotes bipados por motorista e por data</span>
            </div>
  
            <div class="print-summary">
              <div class="print-summary-item">
                <span>PACOTES</span>
                <strong>${totalPacotes}</strong>
              </div>
  
              <div class="print-summary-item">
                <span>MOTORISTA</span>
                <strong>${motorista.nome}</strong>
              </div>
  
              <div class="print-summary-item">
                <span>PLACA</span>
                <strong>${motorista.placa_veiculo || "-"}</strong>
              </div>
  
              <div class="print-summary-item">
                <span>DATA DO CAF</span>
                <strong>${dataFiltroFormatada}</strong>
              </div>
            </div>
  
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>AWB</th>
                  <th>Horário</th>
                  <th>Data / Hora completa</th>
                </tr>
              </thead>
              <tbody>
                ${linhasTabela}
              </tbody>
            </table>
  
            <div class="print-footer">
              <div class="print-signature">
                <div class="line"></div>
                <span>Assinatura do responsável</span>
              </div>
  
              <div class="print-signature">
                <div class="line"></div>
                <span>Conferente / Supervisor</span>
              </div>
            </div>
          </div>
        </body>
      </html>
    `);
  
    janela.document.close();
  
    setTimeout(() => {
      janela.focus();
      janela.print();
      janela.close();
    }, 500);
  }

  return (
    <div className="cafe-page">
      <div className="cafe-top-line no-print" />

      <div className="cafe-shell">
        <div className="cafe-toolbar no-print">
          <div className="cafe-toolbar-left">
            <h1 className="cafe-page-title">CAF</h1>
            <p className="cafe-page-subtitle">
              Comprovante de Atividade de Frota
            </p>
          </div>

          <div className="cafe-toolbar-actions">
            <div className="cafe-filter-group">
              <label htmlFor="cafe-data">Data</label>
              <input
                id="cafe-data"
                type="date"
                value={dataFiltro}
                onChange={(e) => setDataFiltro(e.target.value)}
              />
            </div>

            <button className="btn-print" onClick={imprimirCafe} type="button">
              🖨️ Imprimir CAF
            </button>

            <button className="btn-close" onClick={voltar} type="button">
              ⬅ Voltar
            </button>
          </div>
        </div>

        <div className="cafe-document no-screen-print-hide">
          <header className="cafe-doc-header">
            <div className="cafe-doc-header-left">
              <p className="cafe-doc-label">Documento operacional</p>
              <h2>CAF - Comprovante de Atividade de Frota</h2>
              <p className="cafe-doc-subtitle">
                Relatório de pacotes bipados por motorista e por data
              </p>
            </div>

            <div className="cafe-doc-total-box">
              <span className="cafe-doc-total-label">Pacotes</span>
              <strong className="cafe-doc-total-value">{totalPacotes}</strong>
            </div>
          </header>

          <section className="cafe-doc-info">
            <div className="cafe-info-card">
              <span className="cafe-info-label">Motorista</span>
              <strong>{motorista.nome}</strong>
            </div>

            <div className="cafe-info-card">
              <span className="cafe-info-label">Placa</span>
              <strong>{motorista.placa_veiculo || "-"}</strong>
            </div>

            <div className="cafe-info-card">
              <span className="cafe-info-label">Data do CAF</span>
              <strong>{dataFiltroFormatada}</strong>
            </div>

            <div className="cafe-info-card">
              <span className="cafe-info-label">Emitido em</span>
              <strong>{dataEmissao}</strong>
            </div>
          </section>

          <section className="cafe-table-card">
            <div className="cafe-table-header">
              <h3>Pacotes do motorista</h3>
              <span className="cafe-table-badge">{totalPacotes}</span>
            </div>

            {loading ? (
              <div className="cafe-state-message">Carregando pacotes...</div>
            ) : erro ? (
              <div className="cafe-state-message cafe-state-error">{erro}</div>
            ) : pacotes.length === 0 ? (
              <div className="cafe-state-message">
                Nenhum pacote encontrado para este motorista nesta data.
              </div>
            ) : (
              <div className="cafe-table-wrapper">
                <table className="cafe-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>AWB</th>
                      <th>Horário</th>
                      <th>Data / Hora completa</th>
                    </tr>
                  </thead>

                  <tbody>
                    {pacotes.map((pacote, index) => {
                      const dataObj = new Date(pacote.data_bipagem);

                      return (
                        <tr key={`${pacote.codigo}-${index}`}>
                          <td>{index + 1}</td>
                          <td className="cafe-awb-cell">{pacote.codigo}</td>
                          <td>
                            {dataObj.toLocaleTimeString("pt-BR", {
                              timeZone: "America/Sao_Paulo",
                            })}
                          </td>
                          <td>
                            {dataObj.toLocaleString("pt-BR", {
                              timeZone: "America/Sao_Paulo",
                            })}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <div id="area-impressao" className="print-only">
          <div className="print-header">
            <div className="print-header-top">
              <span>{dataEmissao}</span>
              <span>Sistema Logístico</span>
            </div>

            <div className="print-title-block">
              <p>DOCUMENTO OPERACIONAL</p>
              <h2>CAF - Comprovante de Atividade de Frota</h2>
              <span>Relatório de pacotes bipados por motorista e por data</span>
            </div>
          </div>

          <div className="print-summary">
            <div className="print-summary-item">
              <span>PACOTES</span>
              <strong>{totalPacotes}</strong>
            </div>
            <div className="print-summary-item">
              <span>MOTORISTA</span>
              <strong>{motorista.nome}</strong>
            </div>
            <div className="print-summary-item">
              <span>PLACA</span>
              <strong>{motorista.placa_veiculo || "-"}</strong>
            </div>
            <div className="print-summary-item">
              <span>DATA DO CAF</span>
              <strong>{dataFiltroFormatada}</strong>
            </div>
          </div>

          {loading ? (
            <div className="print-state">Carregando pacotes...</div>
          ) : erro ? (
            <div className="print-state">{erro}</div>
          ) : pacotes.length === 0 ? (
            <div className="print-state">
              Nenhum pacote encontrado para este motorista nesta data.
            </div>
          ) : (
            <table className="print-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>AWB</th>
                  <th>Horário</th>
                  <th>Data / Hora completa</th>
                </tr>
              </thead>

              <tbody>
                {pacotes.map((pacote, index) => {
                  const dataObj = new Date(pacote.data_bipagem);

                  return (
                    <tr key={`print-${pacote.codigo}-${index}`}>
                      <td>{index + 1}</td>
                      <td>{pacote.codigo}</td>
                      <td>
                        {dataObj.toLocaleTimeString("pt-BR", {
                          timeZone: "America/Sao_Paulo",
                        })}
                      </td>
                      <td>
                        {dataObj.toLocaleString("pt-BR", {
                          timeZone: "America/Sao_Paulo",
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          <div className="print-footer">
            <div className="print-signature">
              <div className="line" />
              <span>Assinatura do responsável</span>
            </div>

            <div className="print-signature">
              <div className="line" />
              <span>Conferente / Supervisor</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}