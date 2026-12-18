

import { NavLink, Link, useLocation } from "react-router-dom";
function Navbar({ cartCount }) {
  const location = useLocation();

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const isAdmin = user?.role === "admin";

  return (
    <aside className="sidebar">
      <Link to="/" className="sidebar-logo">
        LUMÉA
        <span>BEAUTY</span>
      </Link>

      <p className="sidebar-caption">MENU PRINCIPAL</p>

      <nav className="sidebar-nav">
        <NavLink to="/" end className="sidebar-link">
          <span>⌂</span> Accueil
        </NavLink>

        <NavLink to="/produits" className="sidebar-link">
          <span>✿</span> Produits
        </NavLink>

        <NavLink to="/commande" className="sidebar-link">
          <span>♡</span> Panier ({cartCount})
        </NavLink>

        <NavLink to="/apropos" className="sidebar-link">
          <span>❀</span> À propos
        </NavLink>

        <NavLink to="/contact" className="sidebar-link">
          <span>✉</span> Contact
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <p className="sidebar-caption">MON COMPTE</p>

        <Link to="/login" className="sidebar-link">
          <span>♙</span> Mon compte
        </Link>

        <Link to="/register" className="sidebar-link">
          <span>＋</span> Créer un compte
        </Link>

        {isAdmin && (
          <Link to="/admin" className="sidebar-link">
            <span>⚙</span> Administration
          </Link>
        )}
      </div>

      <div className="sidebar-footer">
        <span>♡</span>
        <p>Votre beauté, notre passion.</p>
      </div>
    </aside>
  );
}

export default Navbar;
       