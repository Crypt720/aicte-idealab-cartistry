import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowUpRight, X } from 'lucide-react';
import { NAV_ITEMS } from './Header';
import { Button } from '../ui/Button';

export function MobileDrawer({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Site Navigation">
      <div className="drawer-backdrop" onClick={onClose} />
      <aside className="drawer-panel">
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: '1rem',
              borderBottom: '1px solid var(--border-hairline)',
            }}
          >
            <div>
              <span className="brand-wordmark" style={{ fontSize: '1.6rem' }}>
                Cartistry
              </span>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                Bespoke Saree Atelier
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="mobile-menu-btn"
              style={{ display: 'inline-flex' }}
            >
              <X size={18} strokeWidth={1.75} />
            </button>
          </div>

          <nav className="drawer-nav-list" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `drawer-nav-link ${isActive ? 'is-active' : ''}`
                }
              >
                <span>{item.label}</span>
                <ArrowUpRight size={18} strokeWidth={1.4} style={{ opacity: 0.6 }} />
              </NavLink>
            ))}
          </nav>
        </div>

        <div
          style={{
            paddingTop: '1.25rem',
            borderTop: '1px solid var(--border-hairline)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
        >
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            Explore combinations at home, preview with AR, and send exact specifications to our master weavers.
          </p>
          <Button to="/customizer" variant="wine" size="md" onClick={onClose}>
            Start Customizing
          </Button>
        </div>
      </aside>
    </div>
  );
}
