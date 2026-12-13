import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "../../lib/motion";
import { PASSAGEM_STAGES } from "./landing-data";

export function LandingHero() {
  const reduced = useReducedMotion();
  const animated = !reduced;
  const [stageIndex, setStageIndex] = useState(0);
  const [swingTick, setSwingTick] = useState(0);
  const [popOpen, setPopOpen] = useState(false);
  const popWrapRef = useRef<HTMLSpanElement>(null);
  const infoBtnRef = useRef<HTMLButtonElement>(null);

  const stage = PASSAGEM_STAGES[stageIndex]!;

  useEffect(() => {
    if (!popOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        setPopOpen(false);
        infoBtnRef.current?.focus();
      }
    };
    const onPointerDown = (ev: MouseEvent) => {
      if (popWrapRef.current && !popWrapRef.current.contains(ev.target as Node)) {
        setPopOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [popOpen]);

  function advanceStage() {
    setStageIndex((prev) => (prev + 1) % PASSAGEM_STAGES.length);
    setSwingTick((t) => t + 1);
  }

  function jumpToBay(bay: number) {
    setStageIndex(bay);
    setSwingTick((t) => t + 1);
  }

  return (
    <section className="az-poster" id="inicio" aria-labelledby="az-titulo">
      <div className="az-poster__interno">
        <p className="az-selo">Pedidos · Cardápio QR · Cozinha · Conta</p>
        <h1 id="az-titulo" className="az-poster__titulo">
          Da mesa à cozinha,
          <br />
          <em>sem comanda perdida.</em>
        </h1>

        <div className="az-poster__linha">
          <p className="az-poster__sub">
            O pedido entra pelo QR da mesa, desliza pela passagem e fecha na conta — um trilho só.
          </p>
          <div className="az-poster__acoes">
            <Link className="az-cta" to="/criar-conta">
              Abrir painel de pedidos <span aria-hidden="true">→</span>
            </Link>
            <a className="az-link-discreto" href="#tempos">
              Ver o fluxo <span aria-hidden="true">↓</span>
            </a>
            <span className="az-pop-wrap" ref={popWrapRef}>
              <button
                ref={infoBtnRef}
                className="az-info"
                type="button"
                aria-expanded={popOpen}
                aria-controls="pop-fluxo"
                aria-label="Como o fluxo funciona"
                onClick={() => setPopOpen((v) => !v)}
              >
                i
              </button>
              {popOpen && (
                <span className="az-pop" id="pop-fluxo" role="note">
                  Cada mesa tem um QR próprio. O pedido cai na cozinha com mesa, itens e
                  observações, muda de estado na passagem e a conta da mesa já nasce somada —
                  inteira, metade ou parcelada.
                </span>
              )}
            </span>
          </div>
        </div>

        {/* A passagem da cozinha — assinatura interativa */}
        <div
          className={`az-passagem ${animated ? "signature-on" : ""}`}
          id="passagem"
          data-signature="ticket"
          data-animated={animated ? "true" : "false"}
          aria-label="Passagem da cozinha — interface de demonstração"
        >
          <div className="az-passagem__topo">
            <span className="az-passagem__nome">Passagem da cozinha</span>
            <span className="az-passagem__demo">interface de demonstração</span>
          </div>

          <div className="az-trilho" aria-hidden="true">
            <span className="az-presilha" />
            <span className="az-presilha" />
            <span className="az-presilha" />
          </div>

          <div className="az-baias">
            <div className="az-baia" data-estacao="0">
              <button
                type="button"
                className="az-estacao az-estacao--novo"
                aria-pressed={stage.bay === 0}
                onClick={() => jumpToBay(0)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z" />
                </svg>
                Novo
              </button>
              <div className="az-fantasma" aria-hidden="true">
                <span>Mesa 7 · #024</span>
                <small>1× Suco da feira</small>
                <small>1× Prato do dia</small>
              </div>
            </div>

            <div className="az-baia" data-estacao="1">
              <button
                type="button"
                className="az-estacao az-estacao--prep"
                aria-pressed={stage.bay === 1}
                onClick={() => jumpToBay(1)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3c1 4-4 6-4 10a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-5-.3 1.2-1 2-2 2.5C13.5 8 13 5.5 12 3Z" />
                </svg>
                Preparando
              </button>
              <div className="az-fantasma" aria-hidden="true">
                <span>Balcão · #022</span>
                <small>2× Prato do dia</small>
                <small>para viagem</small>
              </div>
            </div>

            <div className="az-baia" data-estacao="2">
              <button
                type="button"
                className="az-estacao az-estacao--pronto"
                aria-pressed={stage.bay === 2}
                onClick={() => jumpToBay(2)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M4 12.5 9.5 18 20 6.5"
                    fill="none"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
                Pronto
              </button>
              <div className="az-fantasma" aria-hidden="true">
                <span>Mesa 2 · #021</span>
                <small>2× Sobremesa da casa</small>
                <small>chamar a mesa</small>
              </div>
            </div>

            <button
              className="az-comanda signature-ticket"
              type="button"
              style={{ "--passo": stage.bay } as React.CSSProperties}
              onClick={advanceStage}
              aria-label={`Comanda da Mesa 4. Estado atual: ${stage.label}. Ativar para ${
                stageIndex === PASSAGEM_STAGES.length - 1
                  ? "pendurar uma nova comanda."
                  : "avançar."
              }`}
            >
              <span className="az-comanda__swing" key={animated ? swingTick : 0}>
                <span className="az-comanda__furo" aria-hidden="true" />
                <span className="az-comanda__cab">
                  <span className="az-comanda__titulo">
                    <strong>Mesa 4</strong>
                    <small className="tabular-nums">#023</small>
                  </span>
                  <span
                    className="az-carimbo"
                    data-estado={stage.id}
                    key={animated ? `stamp-${swingTick}` : "stamp-static"}
                  >
                    <span aria-hidden="true">{stage.icon}</span> <span>{stage.label}</span>
                  </span>
                </span>
                <span className="az-comanda__itens">
                  <span>
                    2× Prato do dia <small>sem cebola</small>
                  </span>
                  <span>1× Suco da feira</span>
                  <span className="az-comanda__extra">1× Sobremesa da casa</span>
                </span>
                <span className="az-comanda__pe">
                  <span className="tabular-nums">{stage.paymentBadge}</span>
                  <span className="az-comanda__acao">{stage.cardAction}</span>
                </span>
              </span>
            </button>
          </div>

          <div className="az-passagem__pe">
            <p className="az-passagem__estado" role="status" aria-live="polite">
              {stage.statusText}
            </p>
            <button className="az-avancar" type="button" onClick={advanceStage}>
              {stage.buttonLabel}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
