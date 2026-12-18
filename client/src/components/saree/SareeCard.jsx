import { Link } from 'react-router-dom';
import { Sliders, Sparkles } from 'lucide-react';
import { formatINR } from '../../data/mockSarees';

export function SareeCard({ saree, index = 0 }) {
  return (
    <article
      className="saree-card reveal-up"
      style={{ animationDelay: `${Math.min(index * 70, 350)}ms` }}
    >
      <div className="saree-card-media">
        <Link
          to={`/product/${saree.slug}`}
          className="saree-card-img-link"
          aria-label={`View ${saree.title}`}
        >
          <img
            src={saree.images.primary}
            alt={`${saree.title} — ${saree.fabric}`}
            loading="lazy"
            className="saree-card-img saree-card-img-primary"
          />
          <img
            src={saree.images.detail}
            alt={`${saree.title} weave detail`}
            loading="lazy"
            className="saree-card-img saree-card-img-detail"
          />
        </Link>

        <div className="saree-card-top-meta">
          <span className="badge badge-glass">{saree.region}</span>
          {saree.availability !== 'In Atelier' && (
            <span className="badge badge-gold">{saree.availability}</span>
          )}
        </div>

        <div className="saree-card-hover-actions">
          <Link
            to={`/try-on?saree=${saree.slug}`}
            className="btn btn-glass btn-sm"
            aria-label={`Try on ${saree.title}`}
          >
            <Sparkles size={13} style={{ color: 'var(--color-wine)' }} />
            <span>Try On</span>
          </Link>
          <Link
            to={`/customizer?preset=${saree.slug}`}
            className="btn btn-wine btn-sm"
            aria-label={`Customize ${saree.title}`}
          >
            <Sliders size={13} />
            <span>Customize</span>
          </Link>
        </div>
      </div>

      <div className="saree-card-body">
        <div className="saree-card-row">
          <span className="saree-card-collection">{saree.designerCollection}</span>
          <span
            className="saree-colour-dot"
            title={saree.colour}
            style={{ backgroundColor: saree.colourHex }}
          />
        </div>

        <Link to={`/product/${saree.slug}`} className="saree-card-title-link">
          <h3 className="saree-card-title">{saree.title}</h3>
        </Link>

        <p className="saree-card-subtitle">{saree.fabric} · {saree.occasion}</p>

        <div className="saree-card-footer">
          <span className="saree-card-price">{formatINR(saree.price)}</span>
          <Link to={`/product/${saree.slug}`} className="saree-card-inspect">
            Explore weave
          </Link>
        </div>
      </div>
    </article>
  );
}
