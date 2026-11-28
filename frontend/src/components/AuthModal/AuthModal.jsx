import { useState, useEffect } from "react";
import { CloseIcon, EyeIcon, EyeOffIcon, ChevronRightIcon } from "../Icons/Icons";
import { loginUser, registerUser } from "../../services/authService";
import "./AuthModal.css";

function AuthModal({ mode, onClose, onSwitchMode, onSuccess }) {
  const isRegister = mode === "register";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setError("");
    setInfoMessage("");
    setShowPassword(false);
  }, [mode]);

  useEffect(() => {
    if (!mode) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, onClose]);

  if (!mode) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setInfoMessage("");

    if (!email.trim() || !email.includes("@")) {
      setError("Informe um endereço de e-mail válido.");
      return;
    }

    if (isRegister) {
      if (!fullName.trim()) {
        setError("Informe seu nome completo.");
        return;
      }
      if (password.length < 8) {
        setError("A senha deve ter no mínimo 8 caracteres.");
        return;
      }
      if (password !== confirmPassword) {
        setError("As senhas não coincidem. Verifique e tente novamente.");
        return;
      }
    } else if (!password.trim()) {
      setError("Informe sua senha para continuar.");
      return;
    }

    setIsSubmitting(true);
    try {
      const session = isRegister
        ? await registerUser({ name: fullName.trim(), email: email.trim(), password })
        : await loginUser({ email: email.trim(), password });

      onSuccess?.(session);
    } catch {
      setError("Não foi possível concluir a autenticação. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="auth-modal__backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="auth-modal__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
      >
        <button
          type="button"
          className="auth-modal__close"
          onClick={onClose}
          aria-label="Fechar janela"
        >
          <CloseIcon size={20} />
        </button>

        <h2 id="auth-modal-title" className="auth-modal__title">
          {isRegister ? "Criar sua conta Lexi" : "Entrar na sua conta Lexi"}
        </h2>

        <form className="auth-modal__form" onSubmit={handleSubmit} noValidate>
          {isRegister && (
            <div className="auth-modal__field">
              <label htmlFor="auth-fullname" className="auth-modal__label">
                Nome Completo
              </label>
              <input
                id="auth-fullname"
                type="text"
                className="auth-modal__input"
                placeholder="Nome e Sobrenome"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>
          )}

          <div className="auth-modal__field">
            <label htmlFor="auth-email" className="auth-modal__label">
              E-mail
            </label>
            <input
              id="auth-email"
              type="email"
              className="auth-modal__input"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-modal__field">
            <label htmlFor="auth-password" className="auth-modal__label">
              Senha
            </label>
            <div className="auth-modal__password-wrap">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                className="auth-modal__input auth-modal__input--with-icon"
                placeholder={isRegister ? "Mínimo 8 caracteres" : "••••••••••"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
              />
              <button
                type="button"
                className="auth-modal__toggle-password"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              >
                {showPassword ? <EyeIcon size={18} /> : <EyeOffIcon size={18} />}
              </button>
            </div>
          </div>

          {isRegister && (
            <div className="auth-modal__field">
              <label htmlFor="auth-confirm-password" className="auth-modal__label">
                Confirmar Senha
              </label>
              <input
                id="auth-confirm-password"
                type={showPassword ? "text" : "password"}
                className="auth-modal__input"
                placeholder="••••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>
          )}

          {error && (
            <p className="auth-modal__feedback auth-modal__feedback--error" role="alert">
              {error}
            </p>
          )}

          {infoMessage && (
            <p className="auth-modal__feedback auth-modal__feedback--info" role="status">
              {infoMessage}
            </p>
          )}

          <button
            type="submit"
            className="auth-modal__submit"
            disabled={isSubmitting}
          >
            <span>
              {isSubmitting
                ? "Aguarde..."
                : isRegister
                ? "Criar Conta"
                : "Entrar"}
            </span>
            <span className="auth-modal__submit-circle" aria-hidden="true">
              <ChevronRightIcon size={16} />
            </span>
          </button>
        </form>

        <div className="auth-modal__footer">
          {!isRegister && (
            <button
              type="button"
              className="auth-modal__link"
              onClick={() =>
                setInfoMessage(
                  "Se o e-mail informado estiver cadastrado, enviaremos instruções de recuperação."
                )
              }
            >
              Esqueceu a senha?
            </button>
          )}

          <p className="auth-modal__switch">
            {isRegister ? "Já tem uma conta?" : "Não tem uma conta?"}{" "}
            <button
              type="button"
              className="auth-modal__link"
              onClick={() => onSwitchMode(isRegister ? "login" : "register")}
            >
              {isRegister ? "Entrar" : "Cadastre-se"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default AuthModal;
