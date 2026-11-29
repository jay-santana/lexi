import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Logo from "../../components/Logo/Logo";
import AuthModal from "../../components/AuthModal/AuthModal";
import {
  ChevronRightIcon,
  SpeakerIcon,
  FocusSparkIcon,
  ChatDotsIcon,
} from "../../components/Icons/Icons";
import heroReaderImg from "../../assets/hero-reader.jpg";
import "./Landing.css";

function Landing() {
  const navigate = useNavigate();
  const location = useLocation();
  const [authModalMode, setAuthModalMode] = useState(
    location.pathname === "/login" ? "login" : null
  );

  const handleAuthSuccess = () => {
    setAuthModalMode(null);
    navigate(location.state?.returnTo || "/biblioteca", { replace: true });
  };

  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="landing-container landing-header__inner">
          <Logo variant="light" to="/" />

          <nav className="landing-nav" aria-label="Navegação principal">
            <a href="#recursos" className="landing-nav__link">
              Sobre Nós
            </a>
            <a href="#recursos" className="landing-nav__link">
              Recursos
            </a>
            <a href="#recursos" className="landing-nav__link">
              Preços
            </a>
            <a href="#recursos" className="landing-nav__link">
              Ajuda
            </a>
          </nav>

          <button
            type="button"
            className="landing-login-btn"
            onClick={() => setAuthModalMode("login")}
          >
            Entrar
          </button>
        </div>
      </header>

      <main className="landing-main">
        <section className="landing-hero" aria-labelledby="hero-title">
          <div className="landing-container landing-hero__grid">
            <div className="landing-hero__content">
              <h1 id="hero-title" className="landing-hero__title">
                Leitura acessível
                <br />e sem distrações
              </h1>

              <p className="landing-hero__subtitle">
                A ferramenta de apoio à leitura projetada para estudantes com
                dislexia.
              </p>

              <button
                type="button"
                className="landing-hero__cta"
                onClick={() => navigate("/biblioteca")}
              >
                <span>Começar a Ler Agora</span>
                <span className="landing-hero__cta-circle" aria-hidden="true">
                  <ChevronRightIcon size={18} />
                </span>
              </button>
            </div>

            <div className="landing-hero__visual">
              <div className="landing-hero__floaters" aria-hidden="true">
                <svg
                  className="landing-hero__dashed-path"
                  viewBox="0 0 120 260"
                  fill="none"
                >
                  <path
                    d="M32 34 C92 42, 92 98, 56 122 C24 144, 88 184, 62 238"
                    stroke="#C5CEC9"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                  />
                </svg>

                <span className="landing-floater landing-floater--purple">
                  <SpeakerIcon size={20} />
                </span>
                <span className="landing-floater landing-floater--teal">A</span>
                <span className="landing-floater landing-floater--amber">
                  <ChatDotsIcon size={20} />
                </span>
              </div>

              <div className="landing-hero__image-frame">
                <img
                  src={heroReaderImg}
                  alt="Estudante lendo confortavelmente em um tablet em uma poltrona azul-petróleo"
                  className="landing-hero__image"
                />
              </div>
            </div>
          </div>
        </section>

        <section
          id="recursos"
          className="landing-features"
          aria-label="Recursos de leitura acessível"
        >
          <div className="landing-container landing-features__grid">
            <article className="feature-card">
              <div
                className="feature-card__icon feature-card__icon--teal"
                aria-hidden="true"
              >
                <SpeakerIcon size={24} />
              </div>
              <h2 className="feature-card__title">Leitura com áudio</h2>
              <p className="feature-card__description">
                Acompanhe o texto enquanto ouve.
              </p>
            </article>

            <article className="feature-card">
              <div
                className="feature-card__icon feature-card__icon--amber"
                aria-hidden="true"
              >
                <FocusSparkIcon size={24} />
              </div>
              <h2 className="feature-card__title">Foco sem distrações</h2>
              <p className="feature-card__description">
                Máscara de foco e espaçamento ergonômico para leitura contínua.
              </p>
            </article>

            <article className="feature-card">
              <div
                className="feature-card__icon feature-card__icon--purple"
                aria-hidden="true"
              >
                <span className="feature-card__aa">Aa</span>
              </div>
              <h2 className="feature-card__title">Fontes acessíveis</h2>
              <p className="feature-card__description">
                Tipografia criada para maior conforto na leitura.
              </p>
            </article>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container">
          <p>© 2024 Lexi Education. All rights reserved.</p>
        </div>
      </footer>

      <AuthModal
        mode={authModalMode}
        onClose={() => setAuthModalMode(null)}
        onSwitchMode={(nextMode) => setAuthModalMode(nextMode)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}

export default Landing;
