import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Maximize2,
  Send,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { getSareeBySlug, getSarees } from '../services/sareeService';
import { formatINR } from '../data/mockSarees';
import { useEnquiry } from '../context/EnquiryContext';
import { Button } from '../components/ui/Button';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Badge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import { SareeCard } from '../components/saree/SareeCard';

export function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addEnquiryItem } = useEnquiry();

  const [saree, setSaree] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [zoomed, setZoomed] = useState(false);
  const [addedToEnquiry, setAddedToEnquiry] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setZoomed(false);
    setAddedToEnquiry(false);

    Promise.all([getSareeBySlug(slug), getSarees()])
      .then(([item, list]) => {
        if (!mounted) return;
        setSaree(item);
        const gallery = item?.images?.gallery?.length
          ? item.images.gallery
          : [item?.images?.primary].filter(Boolean);
        setActiveImage(gallery[0] || '');

        const others = (list.items || []).filter((s) => s.slug !== slug).slice(0, 4);
        setRelated(others);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="container section-space" style={{ display: 'flex', justifyContent: 'center', paddingBlock: '6rem' }}>
        <Loader label="Opening weave dossier..." />
      </div>
    );
  }

  if (!saree) {
    return (
      <div className="container section-space">
        <GlassPanel style={{ padding: '3rem', borderRadius: 'var(--radius-lg)', maxWidth: '38rem' }}>
          <h1 style={{ fontSize: 'var(--text-2xl)' }}>This weave is not in the archive</h1>
          <p style={{ marginTop: '0.75rem', color: 'var(--text-secondary)' }}>
            Explore our current handloom collection or compose a custom saree in the 2D atelier.
          </p>
          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem' }}>
            <Button to="/collection" variant="wine">Browse Collection</Button>
            <Button to="/customizer" variant="outline">Open Customizer</Button>
          </div>
        </GlassPanel>
      </div>
    );
  }

  const gallery = saree.images?.gallery?.length
    ? saree.images.gallery
    : [saree.images.primary, saree.images.detail].filter(Boolean);

  const handleSendEnquiry = () => {
    addEnquiryItem({
      sareeSlug: saree.slug,
      title: saree.title,
      isCustomized: false,
      image: saree.images.primary,
      specifications: {
        fabric: saree.fabric,
        colour: saree.colour,
        colourHex: saree.colourHex,
        border: 'Original Loom Border',
        work: saree.subtitle,
        pallu: 'Signature Collection Pallu',
        blouse: saree.blouseRecommendation.style,
      },
      estimatedPrice: saree.price,
    });
    setAddedToEnquiry(true);
  };

  return (
    <div className="container section-space" style={{ paddingTop: 'clamp(1.75rem, 3vw, 2.75rem)' }}>
      {/* Breadcrumb */}
      <div style={{ marginBottom: '1.75rem' }}>
        <Link
          to="/collection"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            fontSize: 'var(--text-xs)',
            color: 'var(--text-secondary)',
          }}
        >
          <ArrowLeft size={14} />
          <span>Back to Collection</span>
        </Link>
      </div>

      {/* Main Split */}
      <div className="product-detail-grid">
        {/* Gallery */}
        <div className="gallery-shell reveal-soft">
          <div
            className={`gallery-main-frame ${zoomed ? 'is-zoomed' : ''}`}
            onClick={() => setZoomed((z) => !z)}
            title={zoomed ? 'Click to reset zoom' : 'Click to inspect weave'}
          >
            <img
              src={activeImage}
              alt={`${saree.title} gallery view`}
              className="gallery-main-img"
            />
            <span
              className="badge badge-glass"
              style={{ position: 'absolute', bottom: '1rem', right: '1rem', pointerEvents: 'none' }}
            >
              <Maximize2 size={12} />
              <span>{zoomed ? 'Reset Zoom' : 'Inspect Weave'}</span>
            </span>
          </div>

          <div className="gallery-thumbs" role="tablist" aria-label="Saree gallery angles">
            {gallery.map((imgUrl, idx) => (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                role="tab"
                aria-selected={activeImage === imgUrl}
                className={`gallery-thumb-btn ${activeImage === imgUrl ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveImage(imgUrl);
                  setZoomed(false);
                }}
              >
                <img src={imgUrl} alt={`${saree.title} view ${idx + 1}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info & CTAs */}
        <div className="product-info-sticky reveal-up stagger-1">
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <Badge variant="gold">{saree.designerCollection}</Badge>
              <Badge variant={saree.availability === 'In Atelier' ? 'sand' : 'wine'}>
                {saree.availability}
              </Badge>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                {saree.weaveHours} Weave Hours
              </span>
            </div>

            <h1 style={{ fontSize: 'var(--text-2xl)', marginTop: '0.9rem' }}>
              {saree.title}
            </h1>
            <p style={{ marginTop: '0.45rem', color: 'var(--text-secondary)', fontSize: 'var(--text-md)' }}>
              {saree.subtitle}
            </p>

            <div style={{ marginTop: '1.15rem', display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '2.1rem' }}>
                {formatINR(saree.price)}
              </span>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                Inclusive of unstitched blouse piece
              </span>
            </div>
          </div>

          {/* Highly Visible Try-On + Customize + Enquiry CTAs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Button
              to={`/try-on?saree=${saree.slug}`}
              variant="wine"
              size="lg"
              iconShift
              style={{ width: '100%' }}
            >
              <Sparkles size={17} />
              <span>Try On Virtually with AI Pose AR</span>
              <ArrowRight size={16} />
            </Button>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <Button
                to={`/customizer?preset=${saree.slug}`}
                variant="glass"
                size="md"
                style={{ width: '100%' }}
              >
                <Sliders size={15} />
                <span>Customize</span>
              </Button>

              {addedToEnquiry ? (
                <Button
                  variant="sand"
                  size="md"
                  onClick={() => navigate('/enquiry')}
                  style={{ width: '100%' }}
                >
                  <Check size={15} style={{ color: 'var(--color-wine)' }} />
                  <span>Go to Enquiry</span>
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="md"
                  onClick={handleSendEnquiry}
                  style={{ width: '100%' }}
                >
                  <Send size={15} />
                  <span>Send Enquiry</span>
                </Button>
              )}
            </div>
          </div>

          {/* Specifications */}
          <div className="product-spec-list">
            <div>
              <div className="product-spec-label">Fabric</div>
              <div className="product-spec-value">{saree.fabric}</div>
            </div>
            <div>
              <div className="product-spec-label">Weaving Cluster</div>
              <div className="product-spec-value">{saree.region}</div>
            </div>
            <div>
              <div className="product-spec-label">Occasion</div>
              <div className="product-spec-value">{saree.occasion}</div>
            </div>
            <div>
              <div className="product-spec-label">Colourway</div>
              <div className="product-spec-value" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <span
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: '50%',
                    backgroundColor: saree.colourHex,
                    border: '1px solid rgba(41,35,33,0.2)',
                    display: 'inline-block',
                  }}
                />
                <span>{saree.colour}</span>
              </div>
            </div>
          </div>

          {/* Craftsmanship Narrative */}
          <div>
            <h4 style={{ fontSize: 'var(--text-sm)', marginBottom: '0.45rem' }}>
              Craftsmanship &amp; Loom Provenance
            </h4>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
              {saree.craftsmanship.summary}
            </p>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              {saree.craftsmanship.loomNote} · {saree.craftsmanship.lengthMeters}
            </p>
          </div>

          {/* Blouse & Styling Recommendation */}
          <GlassPanel tone="sand" style={{ padding: '1.25rem 1.35rem', borderRadius: 'var(--radius-md)' }}>
            <span className="eyebrow">Blouse &amp; Styling Recommendation</span>
            <div style={{ fontWeight: 500, fontSize: 'var(--text-sm)', marginTop: '0.6rem' }}>
              {saree.blouseRecommendation.style}
            </div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Recommended textile: {saree.blouseRecommendation.fabric}
            </div>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '0.45rem', lineHeight: 1.55 }}>
              {saree.blouseRecommendation.notes}
            </p>
          </GlassPanel>
        </div>
      </div>

      {/* Related Sarees */}
      {related.length > 0 && (
        <section style={{ marginTop: 'clamp(3.5rem, 6vw, 5.5rem)' }}>
          <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: '1.75rem' }}>
            More from the <em>atelier</em>
          </h2>
          <div className="saree-grid">
            {related.map((item, idx) => (
              <SareeCard key={item.slug} saree={item} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
