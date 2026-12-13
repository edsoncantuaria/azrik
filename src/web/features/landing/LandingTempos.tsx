import { useRef, useState } from "react";
import { formatBRL } from "../../lib/format";
import { DEMO_MENU_ITEMS, TEMPOS_SERVICO } from "./landing-data";

const PREVIEW_PAY_OPTIONS = [
  { id: "pix", label: "Pix", total: "R$ 96,00", note: "Pagamento único por Pix na mesa." },
  { id: "cartao", label: "Cartão", total: "R$ 96,00", note: "Registrado na maquininha do balcão." },
  {
    id: "metade",
    label: "Metade",
    total: "R$ 48,00",
    note: "Metade agora; o restante fica aberto.",
  },
  {
    id: "parcelada",
    label: "Parcelada",
    total: "3× R$ 32,00",
    note: "Parcelas registradas com vencimento mensal.",
  },
] as const;

export function LandingTempos() {
  const [activeTab, setActiveTab] = useState(0);
  const [bagCounts, setBagCounts] = useState<Record<string, number>>({
    prato: 2,
    suco: 1,
    sobremesa: 1,
  });
  const [previewPay, setPreviewPay] = useState<(typeof PREVIEW_PAY_OPTIONS)[number]["id"]>("pix");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeTempo = TEMPOS_SERVICO[activeTab]!;
  const bagTotalCents = DEMO_MENU_ITEMS.reduce(
    (sum, item) => sum + (bagCounts[item.id] ?? 0) * item.priceCents,
    0,
  );
  const bagCountTotal = Object.values(bagCounts).reduce((a, b) => a + b, 0);
  const activePayMeta =
    PREVIEW_PAY_OPTIONS.find((p) => p.id === previewPay) ?? PREVIEW_PAY_OPTIONS[0];

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      next = (index + 1) % TEMPOS_SERVICO.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      next = (index - 1 + TEMPOS_SERVICO.length) % TEMPOS_SERVICO.length;
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = TEMPOS_SERVICO.length - 1;
    }
    if (next !== null) {
      e.preventDefault();
      setActiveTab(next);
      tabRefs.current[next]?.focus();
    }
  }

  function incrementDemoItem(id: string) {
    setBagCounts((prev) => ({ ...prev, [id]: ((prev[id] ?? 0) % 5) + 1 }));
  }

  return (
    <section className="az-tempos" id="tempos" aria-labelledby="tempos-titulo">
      <div className="az-secao__interno" data-reveal="">
        <p className="az-rotulo az-rotulo--vinho">O serviço, em tempos</p>
        <h2 id="tempos-titulo" className="az-secao__titulo">
          Como um cardápio:
          <br />
          <em>quatro tempos, nenhum papel.</em>
        </h2>

        <div className="az-tempos__grade">
          <ol className="az-tempos__lista" role="tablist" aria-label="Tempos do fluxo">
            {TEMPOS_SERVICO.map((item, idx) => {
              const selected = idx === activeTab;
              return (
                <li key={item.num} role="presentation">
                  <button
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    id={`tab-tempo-${idx}`}
                    className="az-tempo"
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-controls="previa-tempo"
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActiveTab(idx)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  >
                    <span className="az-tempo__num">{item.num}</span>
                    <span className="az-tempo__txt">
                      <strong>{item.title}</strong>
                      <small>{item.subtitle}</small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div
            className="az-previa"
            id="previa-tempo"
            role="tabpanel"
            aria-labelledby={`tab-tempo-${activeTab}`}
          >
            <div className="az-previa__tela">
              {activeTab === 0 && (
                <>
                  <p className="az-tela__rotulo">1º tempo · Entrada · demonstração</p>
                  <div className="az-tela__qr">
                    <div className="az-qr-azulejo">
                      <svg
                        viewBox="0 0 100 100"
                        role="img"
                        aria-label="QR de demonstração da Mesa 4"
                      >
                        <rect width="100" height="100" fill="#FFF6E3" />
                        <g fill="#33101B">
                          <rect x="4" y="4" width="26" height="26" />
                          <rect x="70" y="4" width="26" height="26" />
                          <rect x="4" y="70" width="26" height="26" />
                          <rect x="11" y="11" width="12" height="12" fill="#FFF6E3" />
                          <rect x="77" y="11" width="12" height="12" fill="#FFF6E3" />
                          <rect x="11" y="77" width="12" height="12" fill="#FFF6E3" />
                          <rect x="15" y="15" width="4" height="4" />
                          <rect x="81" y="15" width="4" height="4" />
                          <rect x="15" y="81" width="4" height="4" />
                          <rect x="40" y="6" width="7" height="7" />
                          <rect x="54" y="14" width="7" height="7" />
                          <rect x="40" y="24" width="7" height="7" />
                          <rect x="6" y="42" width="7" height="7" />
                          <rect x="22" y="52" width="7" height="7" />
                          <rect x="42" y="42" width="16" height="16" />
                          <rect x="47" y="47" width="6" height="6" fill="#0B6166" />
                          <rect x="68" y="42" width="7" height="7" />
                          <rect x="84" y="54" width="7" height="7" />
                          <rect x="42" y="68" width="7" height="7" />
                          <rect x="58" y="80" width="7" height="7" />
                          <rect x="76" y="72" width="7" height="7" />
                          <rect x="88" y="86" width="7" height="7" />
                          <rect x="40" y="88" width="7" height="7" />
                        </g>
                      </svg>
                    </div>
                    <div className="az-tela__qr-info">
                      <p>Aponta a câmera e o cardápio abre no navegador — sem baixar aplicativo.</p>
                      <div className="az-tela__qr-acoes">
                        <span className="az-mesa-selo">◆ Mesa 4</span>
                        <button
                          type="button"
                          className="az-tela__btn"
                          onClick={() => setActiveTab(1)}
                        >
                          Abrir cardápio →
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 1 && (
                <>
                  <p className="az-tela__rotulo">2º tempo · Pedido · demonstração</p>
                  {DEMO_MENU_ITEMS.map((item) => {
                    const qty = bagCounts[item.id] ?? 0;
                    return (
                      <div className="az-tela__item" key={item.id}>
                        <span>
                          <strong>
                            {qty}× {item.name}
                          </strong>
                          {item.note && <small>{item.note}</small>}
                        </span>
                        <button
                          type="button"
                          className="az-tela__mais"
                          aria-label={`Somar ${item.name} na demonstração`}
                          onClick={() => incrementDemoItem(item.id)}
                        >
                          +
                        </button>
                      </div>
                    );
                  })}
                  <div className="az-tela__sacola" role="status" aria-live="polite">
                    <span>{bagCountTotal} itens na comanda demo</span>
                    <strong className="tabular-nums">{formatBRL(bagTotalCents)}</strong>
                  </div>
                </>
              )}

              {activeTab === 2 && (
                <>
                  <p className="az-tela__rotulo">3º tempo · Cozinha · demonstração</p>
                  <div className="az-tela__tickets">
                    <div className="az-tela__ticket">
                      <span>
                        <strong>Mesa 4 · 2× Prato do dia</strong>
                        <small>sem cebola · 11 min</small>
                      </span>
                      <span className="az-carimbo az-carimbo--sm" data-estado="1">
                        ▲ Preparando
                      </span>
                    </div>
                    <div className="az-tela__ticket">
                      <span>
                        <strong>Mesa 7 · 1× Suco da feira</strong>
                        <small>entrou agora · 2 min</small>
                      </span>
                      <span className="az-carimbo az-carimbo--sm" data-estado="0">
                        ● Novo
                      </span>
                    </div>
                    <div className="az-tela__ticket">
                      <span>
                        <strong>Mesa 2 · 2× Sobremesa</strong>
                        <small>chamar a mesa</small>
                      </span>
                      <span className="az-carimbo az-carimbo--sm" data-estado="2">
                        ✓ Pronto
                      </span>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 3 && (
                <>
                  <p className="az-tela__rotulo">4º tempo · Conta · demonstração</p>
                  <div className="az-tela__conta-linha">
                    <span>2× Prato do dia</span>
                    <span className="tabular-nums">R$ 68,00</span>
                  </div>
                  <div className="az-tela__conta-linha">
                    <span>1× Suco da feira</span>
                    <span className="tabular-nums">R$ 12,00</span>
                  </div>
                  <div className="az-tela__conta-linha">
                    <span>1× Sobremesa da casa</span>
                    <span className="tabular-nums">R$ 16,00</span>
                  </div>
                  <div className="az-tela__pills" role="group" aria-label="Prévia de fechamento">
                    {PREVIEW_PAY_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={previewPay === opt.id}
                        onClick={() => setPreviewPay(opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <div className="az-tela__sacola" role="status" aria-live="polite">
                    <span>{activePayMeta.note}</span>
                    <strong className="tabular-nums">{activePayMeta.total}</strong>
                  </div>
                </>
              )}
            </div>
            <p className="az-previa__legenda">{activeTempo.caption}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
