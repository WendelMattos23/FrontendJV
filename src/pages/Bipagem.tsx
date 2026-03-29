import { useEffect, useRef, useState } from "react";
import api from "../services/api";
import "../styles/BipagemStyles.css";

interface Motorista {
  id: number;
  nome: string;
  placa_veiculo: string | null;
}

export default function Bipagem() {
  const [codigo, setCodigo] = useState("");
  const [motoristas, setMotoristas] = useState<Motorista[]>([]);
  const [motoristaSelecionado, setMotoristaSelecionado] =
    useState<Motorista | null>(null);
  const [pacotes, setPacotes] = useState<string[]>([]);
  const [status, setStatus] = useState<"" | "ok" | "erro">("");
  const [mensagem, setMensagem] = useState("");

  const sucessoRef = useRef<HTMLAudioElement | null>(null);
  const erroRef = useRef<HTMLAudioElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    carregarMotoristas();
    sucessoRef.current = new Audio("/sounds/correct-156911.mp3");
    erroRef.current = new Audio("/sounds/error-126627.mp3");
  }, []);

  async function carregarMotoristas() {
    try {
      const res = await api.get("/motoristas");
      setMotoristas(res.data);
    } catch {
      setMensagem("Erro ao carregar motoristas.");
      setStatus("erro");
    }
  }

  function selecionarMotorista(id: number) {
    const motorista = motoristas.find((m) => m.id === id) || null;
    setMotoristaSelecionado(motorista);
    setPacotes([]);
    setCodigo("");
    setMensagem("");
    setStatus("");

    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  }

  async function biparPacote() {
    const codigoLimpo = codigo.trim().toUpperCase();

    if (!motoristaSelecionado) {
      setMensagem("Selecione um motorista.");
      setStatus("erro");
      erroRef.current?.play();
      return;
    }

    if (!codigoLimpo) {
      setMensagem("Digite ou escaneie o código.");
      setStatus("erro");
      erroRef.current?.play();
      return;
    }

    const awbRepetida = pacotes.some((item) => item.toUpperCase() === codigoLimpo);

    if (awbRepetida) {
      setMensagem("Essa AWB já foi bipada.");
      setStatus("erro");
      erroRef.current?.play();
      setCodigo("");
      inputRef.current?.focus();
      return;
    }

    try {
      await api.post("/pacotes", {
        codigo: codigoLimpo,
        motorista_id: motoristaSelecionado.id
      });

      setPacotes((prev) => [...prev, codigoLimpo]);
      setCodigo("");
      setMensagem("");
      setStatus("ok");
      sucessoRef.current?.play();

      setTimeout(() => {
        setStatus("");
      }, 800);

      inputRef.current?.focus();
    } catch (error: any) {
      const mensagemErro =
        error?.response?.data?.message ||
        error?.response?.data?.erro ||
        "Erro ao bipar pacote.";

      setMensagem(mensagemErro);
      setStatus("erro");
      erroRef.current?.play();
      inputRef.current?.focus();
    }
  }

  function removerPacote(index: number) {
    setPacotes((prev) => prev.filter((_, i) => i !== index));
    inputRef.current?.focus();
  }

  function enviarParaMotorista() {
    if (!motoristaSelecionado || pacotes.length === 0) return;

    alert(
      `Pacotes enviados para ${motoristaSelecionado.nome}\nTotal: ${pacotes.length}`
    );

    // Futuro:
    // api.post(`/motoristas/${motoristaSelecionado.id}/enviar`, { pacotes })
  }

  return (
    <div className={`bip-container ${status}`}>
      <div className="bip-top-line" />
      <h1 className="bip-title">Bipagem de Pacotes</h1>

      <div className="bip-card">
        <select
          className="bip-select"
          value={motoristaSelecionado?.id ?? ""}
          onChange={(e) => selecionarMotorista(Number(e.target.value))}
        >
          <option value="">Selecione um motorista</option>
          {motoristas.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nome} {m.placa_veiculo ? `(${m.placa_veiculo})` : ""}
            </option>
          ))}
        </select>

        <div className="bip-input-row">
          <input
            ref={inputRef}
            className="bip-input"
            placeholder="Escaneie ou digite o código"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && biparPacote()}
            disabled={!motoristaSelecionado}
            autoComplete="off"
          />

          <button
            className="bip-action-btn"
            onClick={biparPacote}
            disabled={!motoristaSelecionado}
          >
            Bipar
          </button>
        </div>

        <div className="bip-counter">{pacotes.length}</div>

        <ul className="bip-lista">
          {pacotes.length === 0 ? (
            <li className="bip-item-empty">Nenhum pacote bipado nesta sessão</li>
          ) : (
            pacotes.map((pacote, index) => (
              <li key={`${pacote}-${index}`} className="bip-item">
                <span className="bip-item-code">{pacote}</span>

                <button
                  className="bip-remove-btn"
                  onClick={() => removerPacote(index)}
                  type="button"
                >
                  ×
                </button>
              </li>
            ))
          )}
        </ul>

        {mensagem && <div className={`bip-message ${status}`}>{mensagem}</div>}

        <button
          className="bip-btn"
          onClick={enviarParaMotorista}
          disabled={!motoristaSelecionado || pacotes.length === 0}
        >
          Enviar para o motorista
        </button>
      </div>
    </div>
  );
}