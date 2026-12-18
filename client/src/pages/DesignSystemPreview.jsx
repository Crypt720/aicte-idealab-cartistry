import { ArrowRight, Sparkles, Sliders, Send } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Badge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import { SectionHeader } from '../components/ui/SectionHeader';
import { useEnquiry } from '../context/EnquiryContext';

const PALETTE = [
  { name: 'Warm Ivory', hex: '#F8F5EF', role: 'Primary background', darkText: true },
  { name: 'Warm Sand', hex: '#DED2C2', role: 'Secondary surfaces', darkText: true },
  { name: 'Deep Wine', hex: '#6B2438', role: 'Brand accent & CTAs', darkText: false },
  { name: 'Espresso Black', hex: '#292321', role: 'Primary editorial text', darkText: false },
  { name: 'Antique Gold', hex: '#B99A69', role: 'Subtle decorative accent', darkText: true },
];

export function DesignSystemPreview() {
  const { addEnquiryItem } = useEnquiry();

  const handleSampleEnquiry = () => {
    addEnquiryItem({
      title: 'Katan Silk — Deep Wine & Antique Zari',
      fabric: 'Pure Katan Mulberry Silk',
      estimatedPrice: 28500,
    });
  };

  return (
    <div className="container section-space" style={{ display: 'flex', flexDirection: 'column', gap: '4.5rem' }}>
      {/* Editorial Intro */}
      <section className="reveal-up">
        <span className="eyebrow">Phase 1 · Design System &amp; Layout Shell</span>
        <h1 style={{ fontSize: 'var(--text-hero)', marginTop: '1rem', maxWidth: '58rem' }}>
          Contemporary Indian luxury, <em>tailored</em> for calm digital discovery.
        </h1>
        <p
          style={{
            marginTop: '1.25rem',
            maxWidth: '40rem',
            color: 'var(--text-secondary)',
            fontSize: 'var(--text-md)',
            lineHeight: 1.65,
          }}
        >
          Foundational tokens, Instrument Serif &amp; Manrope typography, glassmorphic surfaces, tactile button physics, and the responsive site shell—ready for Phase 2 (Home &amp; Collection).
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '2rem' }}>
          <Button variant="wine" size="lg" iconShift onClick={handleSampleEnquiry}>
            <span>Test Enquiry Toast</span>
            <ArrowRight size={17} />
          </Button>
          <Button variant="glass" size="lg" to="/customizer">
            <Sliders size={16} />
            <span>Customizer Route</span>
          </Button>
          <Button variant="sand" size="lg" to="/try-on">
            <Sparkles size={16} />
            <span>AR Try-On Route</span>
          </Button>
          <Button variant="outline" size="lg" to="/collection">
            <span>Collection Route</span>
          </Button>
        </div>
      </section>

      {/* Palette */}
      <section className="reveal-up stagger-1">
        <SectionHeader
          eyebrow="Colour Architecture"
          title={
            <>
              Ivory stillness, <em>wine</em> intention.
            </>
          }
          subtitle="Generous neutral space anchors the textile imagery; deep wine highlights decisive actions; antique gold remains a whisper."
        />
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '1.15rem',
            marginTop: '2rem',
          }}
        >
          {PALETTE.map((swatch) => (
            <div
              key={swatch.hex}
              style={{
                backgroundColor: swatch.hex,
                color: swatch.darkText ? 'var(--color-espresso)' : 'var(--color-ivory)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-hairline)',
                padding: '1.5rem',
                minHeight: '148px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: 'var(--shadow-subtle)',
              }}
            >
              <span style={{ fontSize: 'var(--text-xs)', opacity: 0.78 }}>{swatch.hex}</span>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.55rem' }}>
                  {swatch.name}
                </div>
                <div style={{ fontSize: 'var(--text-xs)', opacity: 0.8, marginTop: '0.2rem' }}>
                  {swatch.role}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Typography + Glassmorphism */}
      <section
        className="reveal-up stagger-2"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '1.5rem',
        }}
      >
        <GlassPanel style={{ padding: '2rem', borderRadius: 'var(--radius-md)' }}>
          <span className="eyebrow">Typography</span>
          <h3 style={{ fontSize: 'var(--text-2xl)', marginTop: '1rem' }}>
            Instrument Serif <em>editorial</em> voice
          </h3>
          <p style={{ marginTop: '0.9rem', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Paired with Manrope for crisp navigation, customizer controls, price estimates, and enquiry specifications—calm, spacious, never heavy.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1.35rem' }}>
            <Badge variant="sand">Handloom Katan</Badge>
            <Badge variant="gold">Antique Zari</Badge>
            <Badge variant="wine">AR Ready</Badge>
            <Badge variant="glass">Frosted Glass</Badge>
          </div>
        </GlassPanel>

        <GlassPanel
          tone="sand"
          style={{
            padding: '2rem',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '1.25rem',
          }}
        >
          <div>
            <span className="eyebrow">Interactive Physics &amp; Loaders</span>
            <h3 style={{ fontSize: 'var(--text-xl)', marginTop: '1rem' }}>
              Sweet tactile responses
            </h3>
            <p style={{ marginTop: '0.65rem', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
              Buttons glide with a soft silk sheen on hover and spring gently on press.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
            <Button variant="wine" size="sm">Primary</Button>
            <Button variant="sand" size="sm">Secondary</Button>
            <Button variant="glass" size="sm">Glass</Button>
            <Button variant="ghost" size="sm">
              <Send size={14} />
              <span>Ghost</span>
            </Button>
          </div>

          <Loader label="Syncing atelier service layer..." />
        </GlassPanel>
      </section>
    </div>
  );
}
