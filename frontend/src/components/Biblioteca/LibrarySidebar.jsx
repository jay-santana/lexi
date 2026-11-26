import Logo from "../Logo/Logo";
import {
  BookOpenIcon,
  StarIcon,
  CheckCircleIcon,
  SettingsIcon,
  HelpCircleIcon,
  CloseIcon,
} from "../Icons/Icons";
import sidebarNightImg from "../../assets/sidebar-night.jpg";
import "./LibrarySidebar.css";

const NAV_ITEMS = [
  { id: "all", label: "Meus Textos", icon: BookOpenIcon, interactive: true },
  { id: "favorites", label: "Favoritos", icon: StarIcon, interactive: true },
  { id: "completed", label: "Lidos", icon: CheckCircleIcon, interactive: true },
  { id: "settings", label: "Configurações", icon: SettingsIcon, interactive: false },
  { id: "help", label: "Ajuda", icon: HelpCircleIcon, interactive: false },
];

function LibrarySidebar({
  activeFilter,
  onSelectFilter,
  isOpenMobile,
  onCloseMobile,
}) {
  const handleItemClick = (item) => {
    if (item.interactive) {
      onSelectFilter(item.id);
      onCloseMobile();
    }
  };

  return (
    <>
      {isOpenMobile && (
        <div
          className="library-sidebar__backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`library-sidebar ${isOpenMobile ? "library-sidebar--open" : ""}`}
        aria-label="Menu da biblioteca"
      >
        <div className="library-sidebar__top">
          <div className="library-sidebar__brand-row">
            <Logo variant="dark" to="/" />
            <button
              type="button"
              className="library-sidebar__close-mobile"
              onClick={onCloseMobile}
              aria-label="Fechar menu lateral"
            >
              <CloseIcon size={20} />
            </button>
          </div>

          <nav className="library-sidebar__nav">
            {NAV_ITEMS.map((item) => {
              const IconComponent = item.icon;
              const isActive = item.interactive && activeFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`library-sidebar__item ${
                    isActive ? "library-sidebar__item--active" : ""
                  }`}
                  onClick={() => handleItemClick(item)}
                  aria-current={isActive ? "page" : undefined}
                >
                  <IconComponent size={19} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="library-sidebar__illustration">
          <img
            src={sidebarNightImg}
            alt="Ilustração serena de montanhas sob o luar"
            className="library-sidebar__night-img"
          />
          <p className="library-sidebar__tagline">Ler pode ser leve.</p>
        </div>
      </aside>
    </>
  );
}

export default LibrarySidebar;
