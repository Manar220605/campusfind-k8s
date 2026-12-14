import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import Icon from './Icon';
import DeployInfo from './DeployInfo';

const NAV_LINKS = [
  { to: '/', label: 'Dashboard', icon: 'home', end: true },
  { to: '/items', label: 'All Items', icon: 'list' },
  { to: '/report', label: 'Report an Item', icon: 'plus' },
  { to: '/about', label: 'About', icon: 'info' },
];

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Close the mobile menu after navigating.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">CF</span>
          <span className="brand-name">CampusFind</span>
        </div>
        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          <Icon name={menuOpen ? 'close' : 'menu'} size={24} />
        </button>
      </header>

      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand brand-desktop">
          <span className="brand-mark">CF</span>
          <div>
            <span className="brand-name">CampusFind</span>
            <span className="brand-sub">Lost &amp; Found</span>
          </div>
        </div>
        <nav id="main-nav" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon name={link.icon} />
              {link.label}
            </NavLink>
          ))}
        </nav>
        <p className="sidebar-foot">AIDE 501 &middot; DevOps</p>
      </aside>

      <main className="content">
        <DeployInfo />
        <Outlet />
      </main>
    </div>
  );
}
