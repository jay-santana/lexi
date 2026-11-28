import { Link } from "react-router-dom";
import "./Logo.css";

function Logo({ variant = "light", to = "/" }) {
  return (
    <Link to={to} className={`lexi-logo lexi-logo--${variant}`} aria-label="Lexi — Página inicial">
      <span className="lexi-logo__mark" aria-hidden="true">
        <svg width="34" height="30" viewBox="0 0 36 32" fill="none">
          <path
            d="M3 7.5C3 5.8 4.4 4.5 6.1 4.8L17 6.8V27.5L5.2 25.1C3.9 24.8 3 23.7 3 22.3V7.5Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
            fill={variant === "light" ? "#E8F4F2" : "none"}
          />
          <path
            d="M33 7.5C33 5.8 31.6 4.5 29.9 4.8L19 6.8V27.5L30.8 25.1C32.1 24.8 33 23.7 33 22.3V7.5Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
            fill={variant === "light" ? "#FDF4DE" : "none"}
          />
          <circle cx="11.5" cy="15" r="1.7" fill={variant === "light" ? "#2A8B87" : "#FFFFFF"} />
          <circle cx="24.5" cy="15" r="1.7" fill={variant === "light" ? "#D9A036" : "#FFFFFF"} />
        </svg>
      </span>
      <span className="lexi-logo__text">Lexi</span>
    </Link>
  );
}

export default Logo;
