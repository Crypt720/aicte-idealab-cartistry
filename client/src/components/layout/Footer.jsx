import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-mark">
              <span className="brand-wordmark">Cartistry</span>
              <span className="brand-sub">Atelier</span>
            </Link>
            <p
              style={{
                marginTop: '1rem',
                maxWidth: '21rem',
                fontSize: 'var(--text-sm)',
                color: 'var(--text-secondary)',
                lineHeight: 1.65,
              }}
            >
              Contemporary Indian luxury where heirloom handlooms meet instant customization and AR try-on—crafted so you explore effortlessly before visiting the atelier.
            </p>
          </div>

          <div>
            <p className="footer-heading">Explore</p>
            <ul className="footer-links">
              <li>
                <Link to="/" className="footer-link">Home</Link>
              </li>
              <li>
                <Link to="/collection" className="footer-link">Saree Collection</Link>
              </li>
              <li>
                <Link to="/customizer" className="footer-link">2D Customizer</Link>
              </li>
              <li>
                <Link to="/try-on" className="footer-link">AI Pose Try-On</Link>
              </li>
              <li>
                <Link to="/enquiry" className="footer-link">Send Enquiry</Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="footer-heading">Weaving Clusters</p>
            <ul className="footer-links">
              <li><span className="footer-link">Varanasi · Katan &amp; Organza</span></li>
              <li><span className="footer-link">Kanchipuram · Mulberry Zari</span></li>
              <li><span className="footer-link">Chanderi · Silk Cotton</span></li>
              <li><span className="footer-link">Yeola · Paithani Heritage</span></li>
            </ul>
          </div>

          <div>
            <p className="footer-heading">Atelier Concierge</p>
            <p
              style={{
                fontSize: 'var(--text-sm)',
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
              }}
            >
              Share your customized saree palette, border, pallu, and blouse notes directly with our shopkeeper—no repeated calls or guesswork.
            </p>
            <p
              style={{
                marginTop: '0.85rem',
                fontSize: 'var(--text-xs)',
                color: 'var(--text-muted)',
              }}
            >
              Mon – Sat · 10:30 AM – 7:30 PM IST
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} Cartistry Atelier. Handcrafted textiles, modern precision.</span>
          <span style={{ color: 'var(--text-secondary)' }}>
            Editorial Luxury · AR Pose Preview · Direct Shopkeeper Enquiry
          </span>
        </div>
      </div>
    </footer>
  );
}
