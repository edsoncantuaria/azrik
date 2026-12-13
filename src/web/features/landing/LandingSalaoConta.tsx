import { useState } from "react";
import { formatBRL } from "../../lib/format";
import { DEMO_MESAS, type DemoMesa } from "./landing-data";

type DivisaoKind = "inteira" | "metade" | "parcelada";
type MeioKind = "pix" | "cartao";

export function LandingSalaoConta() {
  const [selectedMesaNum, setSelectedMesaNum] = useState(4);
  const [divisao, setDivisao] = useState<DivisaoKind>("inteira");
  const [meio, setMeio] = useState<MeioKind>("pix");
  const [parcelas, setParcelas] = useState<2 | 3 | 4>(4);

  const selectedMesa: DemoMesa = DEMO_MESAS.find((m) => m.n === selectedMesaNum) ?? DEMO_MESAS[3]!;

  // Na seção de conta, usa a mesa selecionada se tiver comanda aberta; senão usa Mesa 4 (demo R$ 96,00)
  const billMesa: DemoMesa = selectedMesa.totalCents > 0 ? selectedMesa : DEMO_MESAS[3]!;
  const totalCents = billMesa.totalCents;

  const meioLabel = meio === "pix" ? "Pix" : "Cartão";

  let dueLabel = "A pagar agora";
  let dueCents = totalCents;
  let remainingCents = 0;
  let billNote = `${meioLabel}, direto na mesa.`;

  if (divisao === "metade") {
    dueLabel = "Metade agora";
    dueCents = Math.round(totalCents / 2);
    remainingCents = totalCents - dueCents;
    billNote = `${meioLabel} agora; ${formatBRL(remainingCents)} ficam abertos na comanda.`;
  } else if (divisao === "parcelada") {
    dueLabel = `Cada parte (${parcelas}×)`;
    dueCents = Math.round(totalCents / parcelas);
    remainingCents = totalCents - dueCents;
    billNote = `${parcelas}× em ${meioLabel} — primeira parte paga agora, restante registrado.`;
  }

  return (
    <>
      {/* ============ SALÃO DE MESAS ============ */}
      <section className="az-salao" id="mesas" aria-labelledby="salao-titulo">
        <div className="az-secao__interno" data-reveal="">
          <div className="az-salao__cab">
            <div>
              <p className="az-rotulo az-rotulo--amarelo">Salão</p>
              <h2 id="salao-titulo" className="az-secao__titulo">
                Cada mesa, um azulejo.
                <br />
                <em>O estado, de relance.</em>
              </h2>
            </div>
            <p className="az-salao__nota">
              Toque numa mesa para abrir a comanda dela.{" "}
              <span className="az-salao__demo">demonstração</span>
            </p>
          </div>

          <div className="az-salao__grade">
            <div className="az-mesas" role="group" aria-label="Mesas do salão">
              {DEMO_MESAS.map((mesa) => {
                const pressed = mesa.n === selectedMesa.n;
                return (
                  <button
                    key={mesa.n}
                    type="button"
                    className="az-mesa"
                    aria-pressed={pressed}
                    aria-label={`Mesa ${mesa.n}, estado ${mesa.estado}. Ver comanda.`}
                    onClick={() => setSelectedMesaNum(mesa.n)}
                  >
                    <strong>Mesa {mesa.n}</strong>
                    <span className={`az-mesa__estado az-mesa__estado--${mesa.classe}`}>
                      <span aria-hidden="true">{mesa.icone}</span>
                      <span>{mesa.estado}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <aside className="az-mesa-detalhe" aria-live="polite">
              <p className="az-mesa-detalhe__rotulo">Comanda selecionada</p>
              <div className="az-mesa-detalhe__topo">
                <p className="az-mesa-detalhe__nome">Mesa {selectedMesa.n}</p>
                {selectedMesa.totalCents > 0 && (
                  <span className="az-mesa-detalhe__total tabular-nums">
                    {formatBRL(selectedMesa.totalCents)}
                  </span>
                )}
              </div>
              <p className="az-mesa-detalhe__estado">
                <span className={`az-ponto az-ponto--${selectedMesa.classe}`} aria-hidden="true">
                  {selectedMesa.icone}
                </span>
                <span>{selectedMesa.frase}</span>
              </p>
              <ul className="az-mesa-detalhe__itens">
                {selectedMesa.itens.length > 0 ? (
                  selectedMesa.itens.map((item) => <li key={item}>{item}</li>)
                ) : (
                  <li className="az-vazio">
                    Sem comanda aberta. O QR da mesa espera o primeiro pedido.
                  </li>
                )}
              </ul>
              <a className="az-link-discreto az-link-claro" href="#conta">
                Fechar a conta desta mesa ↓
              </a>
            </aside>
          </div>
        </div>
      </section>

      {/* ============ CONTA SOB O TOLDO ============ */}
      <section className="az-conta" id="conta" aria-labelledby="conta-titulo">
        <div className="az-toldo" aria-hidden="true">
          <div className="az-toldo__aba" />
        </div>
        <div className="az-secao__interno" data-reveal="">
          <p className="az-rotulo az-rotulo--vinho">Conta</p>
          <h2 id="conta-titulo" className="az-secao__titulo">
            Fecha do jeito
            <br />
            <em>que a mesa pedir.</em>
          </h2>

          <div className="az-conta__grade">
            <div className="az-conta__controles">
              <div className="az-conta__meios" role="group" aria-label="Meio de pagamento">
                <button
                  type="button"
                  className="az-meio-btn"
                  aria-pressed={meio === "pix"}
                  onClick={() => setMeio("pix")}
                >
                  ◆ Pix
                </button>
                <button
                  type="button"
                  className="az-meio-btn"
                  aria-pressed={meio === "cartao"}
                  onClick={() => setMeio("cartao")}
                >
                  ■ Cartão
                </button>
              </div>

              <div className="az-conta__opcoes" role="group" aria-label="Formas de fechar a conta">
                <button
                  className="az-opcao"
                  type="button"
                  aria-pressed={divisao === "inteira"}
                  onClick={() => setDivisao("inteira")}
                >
                  <strong>Inteira</strong>
                  <small>Pix ou cartão, de uma vez</small>
                </button>
                <button
                  className="az-opcao"
                  type="button"
                  aria-pressed={divisao === "metade"}
                  onClick={() => setDivisao("metade")}
                >
                  <strong>Metade agora</strong>
                  <small>O resto fica aberto na comanda</small>
                </button>
                <button
                  className="az-opcao"
                  type="button"
                  aria-pressed={divisao === "parcelada"}
                  onClick={() => setDivisao("parcelada")}
                >
                  <strong>Parcelada</strong>
                  <small>Dividida entre a mesa ou em parcelas</small>
                </button>
              </div>

              {divisao === "parcelada" && (
                <div className="az-parcelas" role="group" aria-label="Quantidade de partes">
                  {([2, 3, 4] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      className="az-parcela-btn"
                      aria-pressed={parcelas === n}
                      onClick={() => setParcelas(n)}
                    >
                      {n}× partes
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="az-recibo" aria-live="polite">
              <p className="az-recibo__cab">
                <span>Conta da Mesa {billMesa.n}</span>
                <span>demonstração</span>
              </p>
              <p className="az-recibo__linha">
                <span>Comanda completa</span>
                <strong className="tabular-nums">{formatBRL(totalCents)}</strong>
              </p>
              <p className="az-recibo__linha az-recibo__destaque">
                <span>{dueLabel}</span>
                <strong className="tabular-nums">{formatBRL(dueCents)}</strong>
              </p>
              {remainingCents > 0 && (
                <p className="az-recibo__linha az-recibo__resto">
                  <span>Restante na comanda</span>
                  <strong className="tabular-nums">{formatBRL(remainingCents)}</strong>
                </p>
              )}
              <p className="az-recibo__nota">{billNote}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
