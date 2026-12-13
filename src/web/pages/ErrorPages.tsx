import { Link } from "react-router-dom";
import { Brand, BrandMark } from "../components/Brand";

function ErrorShell({ code, title, message }: { code: string; title: string; message: string }) {
  return (
    <div className="auth-page">
      <div className="awning-top-bar" aria-hidden="true" />
      <header className="py-5">
        <div className="wrap">
          <Link
            to="/"
            className="inline-flex items-center no-underline"
            aria-label="Azrik, ir para a página inicial"
          >
            <Brand size={38} tone="light" />
          </Link>
        </div>
      </header>
      <main id="conteudo" className="auth-main">
        <div className="auth-card">
          <div className="flex items-center gap-3 mb-4">
            <BrandMark size={42} />
            <span className="pill-kicker pill-kicker--guava">Erro {code}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl mb-2 text-[var(--tinta)]">{title}</h1>
          <p className="text-[var(--tinta-suave)] mb-6">{message}</p>
          <div className="flex flex-wrap gap-3">
            <Link className="btn btn--primary" to="/">
              Ir para o início
            </Link>
            <Link className="btn btn--teal" to="/entrar">
              Entrar no painel
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <ErrorShell
      code="404"
      title="Página não encontrada"
      message="O endereço aberto não existe ou mudou de lugar na passagem."
    />
  );
}

export function ForbiddenPage() {
  return (
    <ErrorShell
      code="403"
      title="Sem permissão"
      message="Esta conta não tem permissão para acessar esta tela."
    />
  );
}

export function RateLimitPage() {
  return (
    <ErrorShell
      code="429"
      title="Muitas tentativas"
      message="Aguarde alguns instantes antes de tentar novamente."
    />
  );
}

export function ServerErrorPage() {
  return (
    <ErrorShell
      code="500"
      title="Algo deu errado"
      message="Ocorreu um erro interno. Tente novamente em instantes."
    />
  );
}
