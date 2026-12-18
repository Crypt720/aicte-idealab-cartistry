import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Camera, Sliders, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Badge } from '../components/ui/Badge';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Loader } from '../components/ui/Loader';
import { SareeCard } from '../components/saree/SareeCard';
import { getSarees } from '../services/sareeService';

const SHOP_BY_TABS = [
  {
    key: 'fabric',
    label: 'By Fabric',
    items: [
      { label: 'Katan Silk', note: 'Architectural lustre · Varanasi', query: 'fabric=Katan+Silk' },
      { label: 'Tissue Organza', note: 'Sheer metallic lightness', query: 'fabric=Tissue+Organza' },
      { label: 'Chanderi Silk', note: 'Featherlight silk-cotton', query: 'fabric=Chanderi+Silk' },
      { label: 'Kanchipuram Silk', note: 'Three-ply heirloom korvai', query: 'fabric=Kanchipuram+Silk' },
      { label: 'Paithani Silk', note: 'Hand-interlocked tapestry', query: 'fabric=Paithani+Silk' },
      { label: 'Tussar Silk', note: 'Organic wild slub weave', query: 'fabric=Tussar+Silk' },
    ],
  },
  {
    key: 'occasion',
    label: 'By Occasion',
    items: [
      { label: 'Bridal & Reception', note: 'Heirloom zari & ceremonial depth', query: 'occasion=Bridal+%26+Reception' },
      { label: 'Day Ceremony', note: 'Ivory organza & jamdani poise', query: 'occasion=Day+Ceremony' },
      { label: 'Evening Soiree', note: 'Liquid tissue & rosewood tones', query: 'occasion=Evening+Soiree' },
      { label: 'Festive Daytime', note: 'Breathable handloom Chanderi', query: 'occasion=Festive+Daytime' },
      { label: 'Contemporary Work & Art', note: 'Unbleached tussar minimalism', query: 'occasion=Contemporary+Work+%26+Art' },
    ],
  },
  {
    key: 'region',
    label: 'By Region',
    items: [
      { label: 'Varanasi', note: 'Kadwa Katan & sheer tissue looms', query: 'region=Varanasi' },
      { label: 'Kanchipuram', note: 'Temple borders & mulberry silk', query: 'region=Kanchipuram' },
      { label: 'Chanderi', note: 'Airy needlework buti weaves', query: 'region=Chanderi' },
      { label: 'Yeola', note: 'Reversible Paithani tapestry', query: 'region=Yeola' },
      { label: 'Bhagalpur', note: 'Wild ghicha tussar clusters', query: 'region=Bhagalpur' },
      { label: 'Bengal', note: '100-count inlaid Jamdani', query: 'region=Bengal' },
    ],
  },
  {
    key: 'colour',
    label: 'By Colour',
    items: [
      { label: 'Deep Wine', swatch: '#6B2438', note: 'Rich bridal & evening accent', query: 'colour=Deep+Wine' },
      { label: 'Warm Ivory', swatch: '#EFE9DD', note: 'Daylight architectural poise', query: 'colour=Warm+Ivory' },
      { label: 'Warm Sand', swatch: '#D8C7B2', note: 'Unbleached neutral linen & silk', query: 'colour=Warm+Sand' },
      { label: 'Espresso Black', swatch: '#352B28', note: 'Roasted silk depth', query: 'colour=Espresso+Black' },
      { label: 'Antique Gold', swatch: '#C8B088', note: 'Brushed metallic tissue', query: 'colour=Antique+Gold' },
    ],
  },
];

const DESIGNER_COLLECTIONS = [
  {
    name: 'Noor Heritage',
    tagline: 'Pit-loom Katan & three-shuttle Kanchipuram heirlooms.',
    image: '/images/hero-wine-katan.jpg',
    query: 'collection=Noor+Heritage',
  },
  {
    name: 'Vastu Modernist',
    tagline: 'Translucent tissue organzas & sculptural ivory silhouettes.',
    image: '/images/ivory-organza.jpg',
    query: 'collection=Vastu+Modernist',
  },
  {
    name: 'Heirloom Looms',
    tagline: 'Reversible Yeola Paithani tapestries woven to order.',
    image: '/images/placeholders/editorial-rosewood-paithani.svg',
    query: 'collection=Heirloom+Looms',
  },
  {
    name: 'Earth & Loom',
    tagline: 'Wild Bhagalpur tussar & 100-count Bengal Jamdani.',
    image: '/images/placeholders/editorial-oat-tussar.svg',
    query: 'collection=Earth+%26+Loom',
  },
];

export function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('fabric');

  useEffect(() => {
    let mounted = true;
    getSarees({ featured: true })
      .then((res) => {
        if (mounted) setFeatured((res.items || []).slice(0, 4));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const currentTab = SHOP_BY_TABS.find((t) => t.key === activeTab) || SHOP_BY_TABS[0];

  return (
    <div>
      {/* 1. Immersive Campaign Hero */}
      <section className="home-hero">
        <div className="container home-hero-grid">
          <div className="reveal-up">
            <span className="eyebrow">Autumn / Winter Loom Edit</span>
            <h1 style={{ fontSize: 'var(--text-hero)', marginTop: '1rem' }}>
              Draped in <em>living</em> craft, tailored before you arrive.
            </h1>
            <p
              style={{
                marginTop: '1.35rem',
                maxWidth: '37rem',
                color: 'var(--text-secondary)',
                fontSize: 'var(--text-md)',
                lineHeight: 1.65,
              }}
            >
              Explore handloom silks at home, refine colour, border, pallu and blouse live, preview the drape on your own silhouette with AI pose detection, and send exact atelier specifications directly to the shopkeeper.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '2.1rem' }}>
              <Button to="/collection" variant="wine" size="lg" iconShift>
                <span>Explore Collection</span>
                <ArrowRight size={17} />
              </Button>
              <Button to="/try-on" variant="glass" size="lg">
                <Sparkles size={16} style={{ color: 'var(--color-wine)' }} />
                <span>AR Pose Try-On</span>
              </Button>
              <Button to="/customizer" variant="outline" size="lg">
                <Sliders size={16} />
                <span>Customize 2D</span>
              </Button>
            </div>

            <div className="home-metrics">
              <div>
                <div className="home-metric-val">6 Clusters</div>
                <div className="home-metric-label">Varanasi · Kanchi · Chanderi · Yeola</div>
              </div>
              <div>
                <div className="home-metric-val">Live 2D</div>
                <div className="home-metric-label">Instant fabric, border &amp; pallu pairing</div>
              </div>
              <div>
                <div className="home-metric-val">AI Pose AR</div>
                <div className="home-metric-label">Shoulder &amp; hip aligned virtual drape</div>
              </div>
            </div>
          </div>

          <div className="home-hero-media-wrap reveal-soft stagger-2">
            <div className="home-hero-frame">
              <img
                src="/images/hero-wine-katan.jpg"
                alt="Editorial portrait of model draped in Deep Wine Katan Silk Saree"
              />
            </div>

            <GlassPanel className="home-hero-floating-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                <Badge variant="gold">Featured Loom</Badge>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>140 Craft Hours</span>
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.45rem',
                  marginTop: '0.55rem',
                }}
              >
                Ruhani Wine Katan
              </div>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                Two-ply mulberry silk · Antique kadwa border
              </p>
              <Link
                to="/product/banaras-wine-katan"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  marginTop: '0.7rem',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 600,
                  color: 'var(--color-wine)',
                }}
              >
                <span>Inspect &amp; Customize</span>
                <ArrowUpRight size={14} />
              </Link>
            </GlassPanel>
          </div>
        </div>
      </section>

      {/* 2. Featured Sarees */}
      <section className="section-space">
        <div className="container">
          <SectionHeader
            eyebrow="Curated Editions"
            title={
              <>
                Sarees shaped by <em>patience</em> &amp; light.
              </>
            }
            subtitle="Hover any silhouette to inspect macro weave detail, launch AR try-on, or open it in the live customizer."
            action={
              <Button to="/collection" variant="outline" size="md" iconShift>
                <span>View All Sarees</span>
                <ArrowRight size={15} />
              </Button>
            }
          />

          <div style={{ marginTop: '2.5rem' }}>
            {loading ? (
              <Loader label="Curating featured looms..." />
            ) : (
              <div className="saree-grid">
                {featured.map((saree, idx) => (
                  <SareeCard key={saree.slug} saree={saree} index={idx} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Shop by Fabric, Occasion, Region, Colour */}
      <section className="section-space discovery-band">
        <div className="container">
          <SectionHeader
            eyebrow="Guided Discovery"
            title={
              <>
                Begin with what <em>speaks</em> to you.
              </>
            }
            subtitle="Filter the atelier directly by textile, celebration, weaving cluster, or tonal palette."
          />

          <div className="tab-strip" style={{ marginTop: '1.75rem' }} role="tablist" aria-label="Browse categories">
            {SHOP_BY_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                className={`tab-pill ${activeTab === tab.key ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="discovery-cards">
            {currentTab.items.map((item) => (
              <Link
                key={item.label}
                to={`/collection?${item.query}`}
                className="discovery-card"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  {item.swatch && (
                    <span
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        backgroundColor: item.swatch,
                        border: '1px solid rgba(41,35,33,0.2)',
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', lineHeight: 1.15 }}>
                      {item.label}
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      {item.note}
                    </div>
                  </div>
                </div>
                <ArrowUpRight size={16} style={{ color: 'var(--color-wine)', flexShrink: 0 }} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Designer Collections */}
      <section className="section-space">
        <div className="container">
          <SectionHeader
            eyebrow="House Capsules"
            title={
              <>
                Four perspectives on Indian <em>drape</em>.
              </>
            }
            subtitle="Distinct editorial worlds—from ceremonial Benarasi Katan to daylight organza tissue."
          />

          <div className="designer-grid" style={{ marginTop: '2.25rem' }}>
            {DESIGNER_COLLECTIONS.map((col) => (
              <Link key={col.name} to={`/collection?${col.query}`} className="designer-card">
                <img src={col.image} alt={col.name} className="designer-card-bg" loading="lazy" />
                <div className="designer-card-scrim" />
                <div className="designer-card-content">
                  <span style={{ fontSize: 'var(--text-xs)', letterSpacing: '0.1em', opacity: 0.8 }}>
                    Collection
                  </span>
                  <h3 style={{ fontSize: '1.85rem', color: 'var(--color-ivory)', marginTop: '0.25rem' }}>
                    {col.name}
                  </h3>
                  <p style={{ fontSize: 'var(--text-xs)', opacity: 0.88, marginTop: '0.4rem', lineHeight: 1.5 }}>
                    {col.tagline}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Craftsmanship & Why Cartistry Exists */}
      <section className="section-space" style={{ paddingTop: 0 }}>
        <div className="container heritage-grid">
          <div className="heritage-collage">
            <div className="heritage-photo">
              <img
                src="/images/detail-wine-zari.jpg"
                alt="Macro study of mulberry silk weave and antique gold zari border"
                loading="lazy"
              />
            </div>
            <div className="heritage-photo" style={{ marginBottom: '2rem' }}>
              <img
                src="/images/ivory-organza.jpg"
                alt="Model draped in sheer ivory organza tissue saree"
                loading="lazy"
              />
            </div>
          </div>

          <div>
            <span className="eyebrow">Heritage Meets Atelier Tech</span>
            <h2 style={{ fontSize: 'var(--text-2xl)', marginTop: '0.9rem' }}>
              Less unfolding, <em>clearer</em> conversations with the loom.
            </h2>
            <p style={{ marginTop: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              Traditional saree shopping asks the shopkeeper to unfold dozens of heavy drapes while colour, border, and pallu changes get lost across phone calls and messages.
            </p>
            <p style={{ marginTop: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              Cartistry lets you explore curated weaves calmly at home, test custom border-pallu-blouse pairings in real time, and send one complete specification sheet with estimated pricing straight to the atelier.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '1.85rem' }}>
              <Button to="/customizer" variant="wine" size="md" iconShift>
                <span>Open 2D Customizer</span>
                <ArrowRight size={15} />
              </Button>
              <Button to="/enquiry" variant="sand" size="md">
                <span>View Enquiry Flow</span>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Prominent AR Try-On Entry */}
      <section className="section-space" style={{ paddingTop: 0 }}>
        <div className="container">
          <GlassPanel
            tone="sand"
            style={{
              borderRadius: 'var(--radius-lg)',
              padding: 'clamp(2rem, 5vw, 3.75rem)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '2rem',
              alignItems: 'center',
              borderColor: 'var(--border-gold)',
            }}
          >
            <div>
              <Badge variant="wine">MediaPipe Pose AR</Badge>
              <h2 style={{ fontSize: 'var(--text-2xl)', marginTop: '1rem' }}>
                See the saree <em>draped on you</em> before visiting.
              </h2>
              <p style={{ marginTop: '0.9rem', color: 'var(--text-secondary)', maxWidth: '34rem', lineHeight: 1.65 }}>
                Our browser-based AI Pose Landmarker aligns shoulder &amp; hip coordinates on your live camera or uploaded portrait—helping you judge colour harmony, pallu proportion, and border presence in seconds.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', justifyContent: 'flex-start' }}>
              <Button to="/try-on" variant="wine" size="lg" iconShift>
                <Camera size={17} />
                <span>Launch AR Try-On</span>
                <ArrowRight size={16} />
              </Button>
              <Button to="/try-on?mode=upload" variant="glass" size="lg">
                <span>Upload a Photo</span>
              </Button>
            </div>
          </GlassPanel>
        </div>
      </section>
    </div>
  );
}
