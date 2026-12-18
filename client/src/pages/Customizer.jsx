import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Eye,
  RotateCcw,
  Send,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import {
  DEFAULT_CUSTOM_CONFIG,
  FALLBACK_CUSTOMIZER_OPTIONS,
  resolveCustomDesign,
} from '../data/customizerOptions';
import { formatINR } from '../data/mockSarees';
import { getCustomizerOptions } from '../services/customizerService';
import { getSareeBySlug } from '../services/sareeService';
import { useEnquiry } from '../context/EnquiryContext';
import { SareePreview2D } from '../components/customizer/SareePreview2D';
import { Button } from '../components/ui/Button';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Badge } from '../components/ui/Badge';

const LAYER_STEPS = [
  { key: 'fabricId', label: '1. Fabric' },
  { key: 'colourId', label: '2. Colour' },
  { key: 'borderId', label: '3. Border' },
  { key: 'workId', label: '4. Work' },
  { key: 'palluId', label: '5. Pallu' },
  { key: 'blouseId', label: '6. Blouse' },
];

export function Customizer() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addEnquiryItem } = useEnquiry();

  const [options, setOptions] = useState(FALLBACK_CUSTOMIZER_OPTIONS);
  const [config, setConfig] = useState(DEFAULT_CUSTOM_CONFIG);
  const [activeLayer, setActiveLayer] = useState('fabricId');
  const [viewMode, setViewMode] = useState('drape');
  const [notes, setNotes] = useState('');
  const [presetTitle, setPresetTitle] = useState('');

  useEffect(() => {
    getCustomizerOptions().then(setOptions).catch(() => {});
  }, []);

  useEffect(() => {
    const presetSlug = searchParams.get('preset');
    if (!presetSlug) return;
    getSareeBySlug(presetSlug)
      .then((saree) => {
        if (saree?.customizerPreset) {
          setConfig((prev) => ({ ...prev, ...saree.customizerPreset }));
          setPresetTitle(saree.title);
        }
      })
      .catch(() => {});
  }, [searchParams]);

  const resolved = useMemo(
    () => resolveCustomDesign(options, config),
    [options, config]
  );

  const selectOption = (field, id) => {
    setConfig((prev) => ({ ...prev, [field]: id }));
  };

  const handleReset = () => {
    setConfig(DEFAULT_CUSTOM_CONFIG);
    setPresetTitle('');
    setNotes('');
  };

  const handleAddToEnquiry = () => {
    addEnquiryItem({
      title: presetTitle
        ? `Custom ${presetTitle} (${resolved.colour.name})`
        : `Bespoke ${resolved.colour.name} ${resolved.fabric.name}`,
      isCustomized: true,
      specifications: {
        fabric: resolved.fabric.name,
        colour: resolved.colour.name,
        colourHex: resolved.colour.hex,
        border: resolved.border.name,
        work: resolved.work.name,
        pallu: resolved.pallu.name,
        blouse: resolved.blouse.name,
      },
      estimatedPrice: resolved.estimatedPrice,
      notes: notes.trim() || undefined,
    });
    navigate('/enquiry');
  };

  const tryOnQuery = new URLSearchParams({
    custom: '1',
    colour: resolved.colour.hex,
    border: resolved.border.hex,
    title: `${resolved.colour.name} ${resolved.fabric.name}`,
  }).toString();

  return (
    <div className="container section-space" style={{ paddingTop: 'clamp(1.75rem, 4vw, 3rem)' }}>
      {/* Header */}
      <div className="reveal-up" style={{ marginBottom: '2rem' }}>
        <span className="eyebrow">Atelier 2D Studio</span>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '1rem',
            marginTop: '0.75rem',
          }}
        >
          <div>
            <h1 style={{ fontSize: 'var(--text-3xl)' }}>
              Compose your <em>exact</em> saree.
            </h1>
            {presetTitle && (
              <p style={{ marginTop: '0.35rem', fontSize: 'var(--text-sm)', color: 'var(--color-wine)' }}>
                Starting from preset: {presetTitle}
              </p>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw size={14} />
            <span>Reset Combination</span>
          </Button>
        </div>
      </div>

      <div className="customizer-grid">
        {/* Left: Live 2D Layered Preview */}
        <div className="customizer-preview-col reveal-soft">
          <div className="preview-2d-frame">
            <SareePreview2D resolved={resolved} viewMode={viewMode} />

            <div className="preview-2d-toolbar">
              <Badge variant="glass">Live 2D Layering</Badge>
              <Button
                variant="glass"
                size="sm"
                onClick={() =>
                  setViewMode((m) => (m === 'drape' ? 'closeup' : 'drape'))
                }
              >
                {viewMode === 'drape' ? <ZoomIn size={14} /> : <Eye size={14} />}
                <span>{viewMode === 'drape' ? 'Weave Close-Up' : 'Full Drape'}</span>
              </Button>
            </div>
          </div>

          <GlassPanel style={{ padding: '1.15rem 1.35rem', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                  Estimated Atelier Price
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', lineHeight: 1.1 }}>
                  {formatINR(resolved.estimatedPrice)}
                </div>
              </div>
              <Button to={`/try-on?${tryOnQuery}`} variant="sand" size="md">
                <Sparkles size={15} style={{ color: 'var(--color-wine)' }} />
                <span>Try On in AR</span>
              </Button>
            </div>
          </GlassPanel>
        </div>

        {/* Right: Simple Controls + Itemized Summary */}
        <div className="reveal-up stagger-1" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Layer selector pills */}
          <div className="customizer-layer-tabs" role="tablist" aria-label="Customization layers">
            {LAYER_STEPS.map((step) => (
              <button
                key={step.key}
                type="button"
                role="tab"
                aria-selected={activeLayer === step.key}
                className={`tab-pill ${activeLayer === step.key ? 'is-active' : ''}`}
                onClick={() => setActiveLayer(step.key)}
              >
                {step.label}
              </button>
            ))}
          </div>

          {/* Active Layer Controls */}
          <GlassPanel style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
            {activeLayer === 'fabricId' && (
              <div>
                <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.35rem' }}>Select Base Fabric</h2>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '1.1rem' }}>
                  Determines drape weight, translucency, and weave origin.
                </p>
                <div className="customizer-options-grid">
                  {options.fabrics.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`custom-option-card ${config.fabricId === item.id ? 'is-selected' : ''}`}
                      onClick={() => selectOption('fabricId', item.id)}
                    >
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 'var(--text-sm)' }}>{item.name}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                          {item.origin} · {item.sheen}
                        </div>
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-wine)' }}>
                        {formatINR(item.price)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeLayer === 'colourId' && (
              <div>
                <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.35rem' }}>Select Body Colour</h2>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '1.1rem' }}>
                  Hand-dyed contemporary and heirloom tonal shades.
                </p>
                <div className="swatch-grid">
                  {options.colours.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`swatch-card ${config.colourId === item.id ? 'is-selected' : ''}`}
                      onClick={() => selectOption('colourId', item.id)}
                    >
                      <span className="swatch-circle" style={{ backgroundColor: item.hex }} />
                      <div>
                        <div style={{ fontSize: 'var(--text-xs)', fontWeight: 500 }}>{item.name}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {item.priceDelta ? `+${formatINR(item.priceDelta)}` : 'Included'}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeLayer === 'borderId' && (
              <div>
                <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.35rem' }}>Select Border Width &amp; Weave</h2>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '1.1rem' }}>
                  Frames the lower pleats and shoulder pallu line.
                </p>
                <div className="customizer-options-grid">
                  {options.borders.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`custom-option-card ${config.borderId === item.id ? 'is-selected' : ''}`}
                      onClick={() => selectOption('borderId', item.id)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                        <span
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            backgroundColor: item.hex,
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ fontWeight: 500, fontSize: 'var(--text-sm)' }}>{item.name}</span>
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{item.note}</div>
                      <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-wine)' }}>
                        +{formatINR(item.priceDelta)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeLayer === 'workId' && (
              <div>
                <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.35rem' }}>Select Body Work &amp; Motifs</h2>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '1.1rem' }}>
                  Choose clean architectural silk or hand-interlocked motifs.
                </p>
                <div className="customizer-options-grid">
                  {options.works.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`custom-option-card ${config.workId === item.id ? 'is-selected' : ''}`}
                      onClick={() => selectOption('workId', item.id)}
                    >
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 'var(--text-sm)' }}>{item.name}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                          {item.note}
                        </div>
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-wine)' }}>
                        {item.priceDelta ? `+${formatINR(item.priceDelta)}` : 'Included'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeLayer === 'palluId' && (
              <div>
                <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.35rem' }}>Select Pallu Endpiece</h2>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '1.1rem' }}>
                  Defines the statement endpiece flowing over your shoulder.
                </p>
                <div className="customizer-options-grid">
                  {options.pallus.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`custom-option-card ${config.palluId === item.id ? 'is-selected' : ''}`}
                      onClick={() => selectOption('palluId', item.id)}
                    >
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 'var(--text-sm)' }}>{item.name}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                          {item.note}
                        </div>
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-wine)' }}>
                        +{formatINR(item.priceDelta)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeLayer === 'blouseId' && (
              <div>
                <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: '0.35rem' }}>Select Blouse Pairing</h2>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '1.1rem' }}>
                  Preview tonal matching or deliberate contrast silhouettes.
                </p>
                <div className="customizer-options-grid">
                  {options.blouses.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`custom-option-card ${config.blouseId === item.id ? 'is-selected' : ''}`}
                      onClick={() => selectOption('blouseId', item.id)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                        <span
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            backgroundColor: item.hexOverride || resolved.colour.hex,
                            border: '1px solid rgba(41,35,33,0.2)',
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ fontWeight: 500, fontSize: 'var(--text-sm)' }}>{item.name}</span>
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{item.note}</div>
                      <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-wine)' }}>
                        +{formatINR(item.priceDelta)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </GlassPanel>

          {/* Specification & Price Breakdown + Send to Enquiry */}
          <GlassPanel tone="sand" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
            <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: '0.75rem' }}>
              Specification Summary
            </h3>

            <div className="price-breakdown-row">
              <span>Fabric · {resolved.fabric.name}</span>
              <span>{formatINR(resolved.fabric.price)}</span>
            </div>
            <div className="price-breakdown-row">
              <span>Colour · {resolved.colour.name}</span>
              <span>{resolved.colour.priceDelta ? `+${formatINR(resolved.colour.priceDelta)}` : 'Included'}</span>
            </div>
            <div className="price-breakdown-row">
              <span>Border · {resolved.border.name}</span>
              <span>+{formatINR(resolved.border.priceDelta)}</span>
            </div>
            <div className="price-breakdown-row">
              <span>Body Work · {resolved.work.name}</span>
              <span>{resolved.work.priceDelta ? `+${formatINR(resolved.work.priceDelta)}` : 'Included'}</span>
            </div>
            <div className="price-breakdown-row">
              <span>Pallu · {resolved.pallu.name}</span>
              <span>+{formatINR(resolved.pallu.priceDelta)}</span>
            </div>
            <div className="price-breakdown-row">
              <span>Blouse · {resolved.blouse.name}</span>
              <span>+{formatINR(resolved.blouse.priceDelta)}</span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                marginTop: '0.75rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--border-hairline)',
              }}
            >
              <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>Total Estimate</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem' }}>
                {formatINR(resolved.estimatedPrice)}
              </span>
            </div>

            <div style={{ marginTop: '1rem' }}>
              <label htmlFor="customizer-notes" className="field-label">
                Notes for the Shopkeeper (optional)
              </label>
              <input
                id="customizer-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Slightly matte zari finish, blouse unstitched"
                className="field-input"
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.25rem' }}>
              <Button variant="wine" size="lg" iconShift onClick={handleAddToEnquiry} style={{ flex: 1 }}>
                <Send size={16} />
                <span>Send Design to Enquiry</span>
                <ArrowRight size={15} />
              </Button>
              <Button
                variant="glass"
                size="lg"
                onClick={() => {
                  const idx = LAYER_STEPS.findIndex((s) => s.key === activeLayer);
                  const next = LAYER_STEPS[(idx + 1) % LAYER_STEPS.length];
                  setActiveLayer(next.key);
                }}
              >
                <Check size={15} />
                <span>Next Layer</span>
              </Button>
            </div>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}
