import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Sparkles, ShoppingBag } from 'lucide-react';
import { useEnquiry } from '../../context/EnquiryContext';
import { Button } from '../ui/Button';
import { MobileDrawer } from './MobileDrawer';

export const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/collection', label: 'Collection' },
  { to: '/customizer', label: 'Customizer' },
  { to: '/try-on', label: 'AR Try-On' },
  { to: '/enquiry', label: 'Enquiry' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { count } = useEnquiry();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container header-inner">
          <Link to="/" className="brand-mark" aria-label="Cartistry Home">
            <span className="brand-wordmark">Cartistry</span>
            <span className="brand-sub">Atelier</span>
          </Link>

          <nav className="desktop-nav" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'is-active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <Button
              to="/try-on"
              variant="glass"
              size="sm"
              className="header-tryon-btn"
            >
              <Sparkles size={14} strokeWidth={1.75} style={{ color: 'var(--color-wine)' }} />
              <span>Try On</span>
            </Button>

            <Button
              to="/enquiry"
              variant="wine"
              size="sm"
              className="enquiry-pill-btn"
              aria-label={`View enquiry list (${count} items)`}
            >
              <ShoppingBag size={14} strokeWidth={1.75} />
              <span>Enquiry</span>
              {count > 0 && <span className="enquiry-count">{count}</span>}
            </Button>

            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
            >
              <Menu size={18} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
