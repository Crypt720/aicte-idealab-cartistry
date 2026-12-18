import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { useEnquiry } from '../../context/EnquiryContext';
import { GlassPanel } from '../ui/GlassPanel';

export function Layout() {
  const location = useLocation();
  const { toast } = useEnquiry();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <>
      <Header />

      <main className="site-main">
        <div key={location.pathname} className="page-enter" style={{ flex: 1 }}>
          <Outlet />
        </div>
      </main>

      <Footer />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            bottom: '1.5rem',
            right: '1.5rem',
            zIndex: 'var(--z-toast)',
            animation: 'revealUp 320ms var(--ease-editorial) both',
          }}
        >
          <GlassPanel
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              padding: '0.85rem 1.2rem',
              borderRadius: 'var(--radius-pill)',
              borderColor: 'var(--border-gold)',
            }}
          >
            <CheckCircle2 size={17} style={{ color: 'var(--color-wine)', flexShrink: 0 }} />
            <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>
              {toast.message}
            </span>
          </GlassPanel>
        </div>
      )}
    </>
  );
}
