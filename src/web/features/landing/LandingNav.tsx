import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BrandMark } from "../../components/Brand";
import { MorphIcon } from "morphicons/react";

const NAV_LINKS = [
  { href: "#tempos", label: "Cardápio QR" },
  { href: "#passagem", label: "Cozinha" },
  { href: "#mesas", label: "Mesas" },
  { href: "#conta", label: "Conta" },
  { href: "#planos", label: "Planos" },
  { href: "#faq", label: "Dúvidas" },
] as const;

export function LandingNav() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="az-topo">
      <div className="az-topo__inner">
        <a className="az-marca" href="#inicio" aria-label="Azrik — início">
          <span className="az-marca__azulejo" aria-hidden="true">
            <BrandMark size={38} tone="light" />
          </span>
          <span className="az-marca__nome">Azrik</span>
        </a>

        <nav className="az-topo__nav" aria-label="Tempos do serviço">
          {NAV_LINKS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="az-topo__acoes">
          <Link to="/entrar" className="az-topo__entrar">
            Entrar
          </Link>
          <button
            type="button"
            className="az-topo__burger"
            aria-expanded={menuOpen}
            aria-controls="az-drawer"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <MorphIcon
              icon={menuOpen ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"}
              size={20}
              strokeWidth={2.2}
              reducedMotion="user"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="az-drawer" className="az-drawer" aria-label="Menu de navegação">
          {NAV_LINKS.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </a>
          ))}
          <Link to="/entrar" onClick={() => setMenuOpen(false)}>
            Entrar no painel
          </Link>
          <Link to="/criar-conta" className="az-drawer__cta" onClick={() => setMenuOpen(false)}>
            Abrir painel de pedidos →
          </Link>
        </nav>
      )}
    </header>
  );
}
