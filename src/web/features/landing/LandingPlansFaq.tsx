import { useState } from "react";
import { Link } from "react-router-dom";
import { BrandMark } from "../../components/Brand";
import { useReducedMotion } from "../../lib/motion";
import { FAQ_ITEMS } from "./landing-data";

function PlacaFaq({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  const [flipping, setFlipping] = useState(false);
  const reduced = useReducedMotion();

  function toggle() {
    if (!reduced) {
      setFlipping(false);
      requestAnimationFrame(() => setFlipping(true));
    }
    setOpen((prev) => !prev);
  }

  return (
    <button type="button" className="az-placa" aria-expanded={open} onClick={toggle}>
      <svg width="56" height="16" viewBox="0 0 56 16" fill="none" aria-hidden="true">
        <path d="M8 16L28 2L48 16" stroke="#7D152B" strokeWidth="2.2" />
        <circle cx="28" cy="3" r="3" fill="#0B6166" />
      </svg>
      <span
        className={`az-placa__cartao ${flipping ? "is-flipping" : ""}`}
        onAnimationEnd={() => setFlipping(false)}
      >
        <span className="az-placa__linha">
          <strong>{question}</strong>
          <span className="az-placa__tag">{open ? "Voltar" : "Virar placa"}</span>
        </span>
        {open && <span className="az-placa__resposta">{answer}</span>}
      </span>
    </button>
  );
}

export function LandingPlansFaq() {
  return (
    <>
      {/* ============ PLANOS ============ */}
      <section className="az-planos" id="planos" aria-labelledby="planos-titulo">
        <div className="az-secao__interno" data-reveal="">
          <p className="az-rotulo az-rotulo--amarelo">Implantação</p>
          <h2 id="planos-titulo" className="az-secao__titulo">
            Planos claros,
            <br />
            <em>sem preço inventado.</em>
          </h2>
          <p className="az-planos__sub">
            Implantação sob medida ou piloto numa casa — o valor depende do tamanho da operação.
          </p>

          <div className="az-planos__grade">
            <article className="az-plano">
              <div className="az-plano__faixa az-plano__faixa--teal" aria-hidden="true" />
              <div className="az-plano__corpo">
                <h3>Piloto</h3>
                <p>Colocar para rodar em uma casa, com cardápio, mesas e cozinha ao vivo.</p>
                <a
                  href="https://edsondev.com.br"
                  target="_blank"
                  rel="noreferrer"
                  className="az-plano__link az-plano__link--teal"
                >
                  Falar com o Edson <span aria-hidden="true">→</span>
                </a>
              </div>
            </article>

            <article className="az-plano az-plano--destaque">
              <div className="az-plano__faixa az-plano__faixa--vinho" aria-hidden="true" />
              <div className="az-plano__corpo">
                <h3>Sob medida</h3>
                <p>Ajustes de fluxo, identidade visual e implantação dedicada para a casa.</p>
                <a
                  href="https://edsondev.com.br"
                  target="_blank"
                  rel="noreferrer"
                  className="az-plano__link az-plano__link--vinho"
                >
                  Pedir orçamento <span aria-hidden="true">→</span>
                </a>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ============ DÚVIDAS ============ */}
      <section className="az-faq" id="faq" aria-labelledby="faq-titulo">
        <div className="az-secao__interno" data-reveal="">
          <p className="az-rotulo az-rotulo--vinho">Dúvidas</p>
          <h2 id="faq-titulo" className="az-secao__titulo">
            Perguntas frequentes
          </h2>
          <div className="az-faq__grade">
            {FAQ_ITEMS.map((item) => (
              <PlacaFaq key={item.q} question={item.q} answer={item.a} />
            ))}
          </div>
        </div>
      </section>

      {/* ============ FECHO PÔSTER + RODAPÉ ============ */}
      <section className="az-fecho" aria-labelledby="fecho-titulo">
        <div className="az-secao__interno" data-reveal="">
          <h2 id="fecho-titulo" className="az-fecho__titulo">
            Pendura a primeira
            <br />
            <em>comanda no trilho.</em>
          </h2>
          <Link className="az-cta az-cta--grande" to="/criar-conta">
            Abrir painel de pedidos <span aria-hidden="true">→</span>
          </Link>
        </div>

        <footer className="az-rodape">
          <div className="az-rodape__interno">
            <span className="az-marca">
              <span className="az-marca__azulejo" aria-hidden="true">
                <BrandMark size={32} tone="light" />
              </span>
              <span className="az-marca__nome">Azrik</span>
            </span>
            <span className="az-rodape__meta">Pedidos · Cardápio QR · Cozinha · Mesas · Conta</span>
            <nav className="az-rodape__links" aria-label="Links do rodapé">
              <Link to="/entrar">Entrar</Link>
              <a href="https://edsondev.com.br" target="_blank" rel="noreferrer">
                Edson Cantuaria
              </a>
              <a href="https://github.com/edson-cantuaria/azrik" target="_blank" rel="noreferrer">
                Licença (MIT)
              </a>
            </nav>
          </div>
        </footer>
      </section>
    </>
  );
}
