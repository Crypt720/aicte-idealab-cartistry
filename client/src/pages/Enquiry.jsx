import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Inbox,
  Plus,
  Send,
  Sliders,
  Trash2,
} from 'lucide-react';
import { useEnquiry } from '../context/EnquiryContext';
import { formatINR } from '../data/mockSarees';
import { getEnquiries, submitEnquiry } from '../services/enquiryService';
import { Button } from '../components/ui/Button';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Badge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';

const INITIAL_FORM = {
  name: '',
  phone: '',
  email: '',
  city: '',
  preferredContact: 'WhatsApp',
  occasionDate: '',
  message: '',
};

export function Enquiry() {
  const { items, removeEnquiryItem, clearEnquiryItems, showToast } = useEnquiry();

  const [mode, setMode] = useState('customer'); // 'customer' | 'shopkeeper'
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [copied, setCopied] = useState(false);

  const [inbox, setInbox] = useState([]);
  const [loadingInbox, setLoadingInbox] = useState(false);

  const totalEstimatedPrice = useMemo(
    () => items.reduce((sum, item) => sum + (Number(item.estimatedPrice) || 0), 0),
    [items]
  );

  useEffect(() => {
    if (mode !== 'shopkeeper') return;
    setLoadingInbox(true);
    getEnquiries()
      .then((res) => setInbox(res.items || []))
      .finally(() => setLoadingInbox(false));
  }, [mode]);

  const handleField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!items.length) {
      setError('Please select or customize at least one saree before sending an enquiry.');
      return;
    }
    if (!form.name.trim() || !form.phone.trim()) {
      setError('Please enter your name and phone / WhatsApp number.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await submitEnquiry({
        customer: form,
        items,
        totalEstimatedPrice,
      });
      setSubmittedRecord(res.enquiry);
      clearEnquiryItems();
      setForm(INITIAL_FORM);
      showToast('Enquiry sent to Cartistry Atelier');
    } catch (err) {
      setError(err.message || 'Could not send enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const copySummaryText = async (record) => {
    const lines = [
      `Cartistry Atelier Enquiry · ${record.referenceCode}`,
      `Customer: ${record.customer.name} (${record.customer.phone})`,
      record.customer.city ? `City: ${record.customer.city}` : null,
      `Preferred Contact: ${record.customer.preferredContact}`,
      '',
      ...record.items.map((it, idx) => {
        const s = it.specifications || {};
        return `${idx + 1}. ${it.title} — ${formatINR(it.estimatedPrice)} (${[
          s.fabric,
          s.colour,
          s.border,
          s.work,
          s.pallu,
          s.blouse,
        ]
          .filter(Boolean)
          .join(' | ')})`;
      }),
      '',
      `Total Estimated Price: ${formatINR(record.totalEstimatedPrice)}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast('Summary ready to share');
    }
  };

  return (
    <div className="container section-space" style={{ paddingTop: 'clamp(1.75rem, 4vw, 3rem)' }}>
      {/* Header + View Switch */}
      <div className="reveal-up" style={{ marginBottom: '2.25rem' }}>
        <span className="eyebrow">Direct Atelier Concierge</span>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '1.25rem',
            marginTop: '0.75rem',
          }}
        >
          <div>
            <h1 style={{ fontSize: 'var(--text-3xl)' }}>
              Share your <em>exact</em> saree requirements.
            </h1>
            <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)', maxWidth: '39rem', fontSize: 'var(--text-sm)' }}>
              Send your chosen weaves, custom colour-border-pallu specifications, and estimated pricing in one clean sheet—so the shopkeeper prepares only what matches your vision.
            </p>
          </div>

          <div className="tab-strip" role="tablist" aria-label="Enquiry view mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'customer'}
              className={`tab-pill ${mode === 'customer' ? 'is-active' : ''}`}
              onClick={() => setMode('customer')}
            >
              Customer Enquiry
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'shopkeeper'}
              className={`tab-pill ${mode === 'shopkeeper' ? 'is-active' : ''}`}
              onClick={() => setMode('shopkeeper')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <Inbox size={14} />
                <span>Shopkeeper View (Demo)</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {mode === 'shopkeeper' ? (
        <section className="reveal-soft">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: 'var(--text-xl)' }}>Incoming Atelier Specifications</h2>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              {inbox.length} {inbox.length === 1 ? 'enquiry' : 'enquiries'} received
            </span>
          </div>

          {loadingInbox ? (
            <Loader label="Loading shopkeeper inbox..." />
          ) : inbox.length === 0 ? (
            <GlassPanel style={{ padding: '2.5rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <h3 style={{ fontSize: 'var(--text-xl)' }}>No enquiries submitted yet</h3>
              <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                Submit an enquiry from the Customer Enquiry tab to see how the shopkeeper receives every specification cleanly in one place.
              </p>
              <div style={{ marginTop: '1.25rem' }}>
                <Button variant="wine" onClick={() => setMode('customer')}>
                  Go to Customer Enquiry
                </Button>
              </div>
            </GlassPanel>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
              {inbox.map((entry) => (
                <div key={entry.referenceCode} className="shopkeeper-card">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <Badge variant="gold">{entry.referenceCode}</Badge>
                    <Badge variant="wine">{entry.status || 'New'}</Badge>
                  </div>

                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
                      {entry.customer?.name}
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                      {entry.customer?.phone}
                      {entry.customer?.city ? ` · ${entry.customer.city}` : ''} · Via {entry.customer?.preferredContact}
                    </div>
                    {entry.customer?.occasionDate && (
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        Occasion date: {entry.customer.occasionDate}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', paddingTop: '0.65rem', borderTop: '1px solid var(--border-hairline)' }}>
                    {(entry.items || []).map((it, idx) => (
                      <div key={idx} style={{ fontSize: 'var(--text-xs)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                          <span>{it.title}</span>
                          <span>{formatINR(it.estimatedPrice)}</span>
                        </div>
                        <div style={{ color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                          {[
                            it.specifications?.fabric,
                            it.specifications?.colour,
                            it.specifications?.border,
                            it.specifications?.work,
                            it.specifications?.pallu,
                            it.specifications?.blouse,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                      </div>
                    ))}
                  </div>

                  {entry.customer?.message && (
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                      &ldquo;{entry.customer.message}&rdquo;
                    </p>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.65rem', borderTop: '1px solid var(--border-hairline)', fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                    <span>Total Estimate</span>
                    <span>{formatINR(entry.totalEstimatedPrice)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : submittedRecord ? (
        <GlassPanel
          tone="sand"
          className="reveal-soft"
          style={{
            padding: 'clamp(2rem, 5vw, 3.25rem)',
            borderRadius: 'var(--radius-lg)',
            maxWidth: '46rem',
            borderColor: 'var(--border-gold)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <CheckCircle2 size={24} style={{ color: 'var(--color-wine)' }} />
            <Badge variant="gold">Reference {submittedRecord.referenceCode}</Badge>
          </div>

          <h2 style={{ fontSize: 'var(--text-2xl)', marginTop: '1rem' }}>
            Your bespoke brief is with the <em>atelier</em>.
          </h2>
          <p style={{ marginTop: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
            Thank you, {submittedRecord.customer.name}. Our shopkeeper has received your complete design specifications and estimated price ({formatINR(submittedRecord.totalEstimatedPrice)}), and will reach out via {submittedRecord.customer.preferredContact}.
          </p>

          <div
            style={{
              marginTop: '1.5rem',
              padding: '1.25rem',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(248, 245, 239, 0.8)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            {(submittedRecord.items || []).map((item, idx) => (
              <div
                key={idx}
                style={{
                  paddingBlock: '0.55rem',
                  borderBottom: idx < submittedRecord.items.length - 1 ? '1px solid var(--border-hairline)' : 'none',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 500, fontSize: 'var(--text-sm)' }}>
                  <span>{item.title}</span>
                  <span>{formatINR(item.estimatedPrice)}</span>
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  {[
                    item.specifications?.fabric,
                    item.specifications?.colour,
                    item.specifications?.border,
                    item.specifications?.pallu,
                    item.specifications?.blouse,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.75rem' }}>
            <Button variant="wine" size="md" onClick={() => copySummaryText(submittedRecord)}>
              {copied ? <ClipboardCheck size={16} /> : <Copy size={16} />}
              <span>{copied ? 'Copied Brief' : 'Copy Summary for WhatsApp'}</span>
            </Button>
            <Button variant="glass" size="md" onClick={() => setMode('shopkeeper')}>
              <Inbox size={15} />
              <span>View in Shopkeeper Inbox</span>
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => setSubmittedRecord(null)}
              to="/collection"
            >
              <span>Continue Exploring</span>
            </Button>
          </div>
        </GlassPanel>
      ) : (
        <div className="enquiry-grid">
          {/* Left: Selected & Customized Design Summary */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
              <h2 style={{ fontSize: 'var(--text-xl)' }}>
                Design Summary ({items.length})
              </h2>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Button to="/customizer" variant="glass" size="sm">
                  <Sliders size={14} />
                  <span>Add Custom</span>
                </Button>
                <Button to="/collection" variant="outline" size="sm">
                  <Plus size={14} />
                  <span>Add Saree</span>
                </Button>
              </div>
            </div>

            {items.length === 0 ? (
              <GlassPanel style={{ padding: '2.5rem 2rem', borderRadius: 'var(--radius-md)' }}>
                <h3 style={{ fontSize: 'var(--text-xl)' }}>Your enquiry tray is empty</h3>
                <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.6 }}>
                  Pick a signature saree from the Collection or craft your exact fabric, colour, border, work, pallu, and blouse in the 2D Customizer.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.4rem' }}>
                  <Button to="/customizer" variant="wine" size="md">
                    Open 2D Customizer
                  </Button>
                  <Button to="/collection" variant="sand" size="md">
                    Browse Collection
                  </Button>
                </div>
              </GlassPanel>
            ) : (
              <>
                {items.map((item) => {
                  const specs = item.specifications || {};
                  return (
                    <div key={item.enquiryId} className="enquiry-item-card reveal-up">
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <Badge variant={item.isCustomized ? 'wine' : 'gold'}>
                              {item.isCustomized ? 'Bespoke Custom' : 'Curated Weave'}
                            </Badge>
                            {specs.colourHex && (
                              <span
                                style={{
                                  width: 12,
                                  height: 12,
                                  borderRadius: '50%',
                                  backgroundColor: specs.colourHex,
                                  border: '1px solid rgba(41,35,33,0.2)',
                                }}
                              />
                            )}
                          </div>
                          <h3 style={{ fontSize: '1.5rem', marginTop: '0.45rem' }}>{item.title}</h3>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
                            {formatINR(item.estimatedPrice)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeEnquiryItem(item.enquiryId)}
                            aria-label={`Remove ${item.title}`}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: 'var(--text-muted)',
                              cursor: 'pointer',
                              padding: '0.3rem',
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="enquiry-spec-grid">
                        {specs.fabric && (
                          <div>
                            <div className="enquiry-spec-cell-label">Fabric</div>
                            <div className="enquiry-spec-cell-val">{specs.fabric}</div>
                          </div>
                        )}
                        {specs.colour && (
                          <div>
                            <div className="enquiry-spec-cell-label">Colour</div>
                            <div className="enquiry-spec-cell-val">{specs.colour}</div>
                          </div>
                        )}
                        {specs.border && (
                          <div>
                            <div className="enquiry-spec-cell-label">Border</div>
                            <div className="enquiry-spec-cell-val">{specs.border}</div>
                          </div>
                        )}
                        {specs.work && (
                          <div>
                            <div className="enquiry-spec-cell-label">Body Work</div>
                            <div className="enquiry-spec-cell-val">{specs.work}</div>
                          </div>
                        )}
                        {specs.pallu && (
                          <div>
                            <div className="enquiry-spec-cell-label">Pallu</div>
                            <div className="enquiry-spec-cell-val">{specs.pallu}</div>
                          </div>
                        )}
                        {specs.blouse && (
                          <div>
                            <div className="enquiry-spec-cell-label">Blouse</div>
                            <div className="enquiry-spec-cell-val">{specs.blouse}</div>
                          </div>
                        )}
                      </div>

                      {item.notes && (
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                          Note: {item.notes}
                        </div>
                      )}
                    </div>
                  );
                })}

                <GlassPanel tone="sand" style={{ padding: '1.25rem 1.45rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      Combined Estimated Total ({items.length} {items.length === 1 ? 'design' : 'designs'})
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                      Final weave quote confirmed by the shopkeeper
                    </div>
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem' }}>
                    {formatINR(totalEstimatedPrice)}
                  </div>
                </GlassPanel>
              </>
            )}
          </div>

          {/* Right: Customer Enquiry Submission Form */}
          <GlassPanel as="form" onSubmit={handleSubmit} className="enquiry-sticky-panel">
            <h2 style={{ fontSize: 'var(--text-xl)' }}>Send to Shopkeeper</h2>
            <p style={{ marginTop: '0.35rem', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
              Share where we should confirm availability, weave lead time, and appointment slots.
            </p>

            <div className="enquiry-form-grid" style={{ marginTop: '1.35rem' }}>
              <div className="enquiry-form-grid two-col">
                <div>
                  <label htmlFor="enq-name" className="field-label">Full Name *</label>
                  <input
                    id="enq-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => handleField('name', e.target.value)}
                    placeholder="Ananya Sharma"
                    className="field-input"
                  />
                </div>
                <div>
                  <label htmlFor="enq-phone" className="field-label">Phone / WhatsApp *</label>
                  <input
                    id="enq-phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => handleField('phone', e.target.value)}
                    placeholder="+91 98200 00000"
                    className="field-input"
                  />
                </div>
              </div>

              <div className="enquiry-form-grid two-col">
                <div>
                  <label htmlFor="enq-email" className="field-label">Email (optional)</label>
                  <input
                    id="enq-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => handleField('email', e.target.value)}
                    placeholder="ananya@example.com"
                    className="field-input"
                  />
                </div>
                <div>
                  <label htmlFor="enq-city" className="field-label">City</label>
                  <input
                    id="enq-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => handleField('city', e.target.value)}
                    placeholder="Mumbai / Delhi / Bengaluru"
                    className="field-input"
                  />
                </div>
              </div>

              <div className="enquiry-form-grid two-col">
                <div>
                  <label htmlFor="enq-contact" className="field-label">Preferred Reply Channel</label>
                  <select
                    id="enq-contact"
                    value={form.preferredContact}
                    onChange={(e) => handleField('preferredContact', e.target.value)}
                    className="field-input"
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Phone Call">Phone Call</option>
                    <option value="Atelier Visit">Atelier Visit</option>
                    <option value="Email">Email</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="enq-date" className="field-label">Occasion Date (optional)</label>
                  <input
                    id="enq-date"
                    type="date"
                    value={form.occasionDate}
                    onChange={(e) => handleField('occasionDate', e.target.value)}
                    className="field-input"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="enq-msg" className="field-label">Specific Preferences for the Shopkeeper</label>
                <textarea
                  id="enq-msg"
                  rows={3}
                  value={form.message}
                  onChange={(e) => handleField('message', e.target.value)}
                  placeholder="Share blouse measurements, drape stiffness preference, or preferred store visit day..."
                  className="field-input"
                  style={{ minHeight: '92px', resize: 'vertical' }}
                />
              </div>

              {error && (
                <div
                  role="alert"
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-wine)',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(107, 36, 56, 0.08)',
                    border: '1px solid var(--border-wine)',
                  }}
                >
                  {error}
                </div>
              )}

              <Button
                type="submit"
                variant="wine"
                size="lg"
                disabled={submitting || items.length === 0}
                style={{ width: '100%', marginTop: '0.35rem' }}
              >
                <Send size={16} />
                <span>{submitting ? 'Sending to Atelier...' : 'Send Enquiry to Shopkeeper'}</span>
              </Button>

              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                No online payment required. Direct consultation with our master weavers.{' '}
                <Link to="/try-on" style={{ color: 'var(--color-wine)', textDecoration: 'underline' }}>
                  Preview in AR first
                </Link>
              </p>
            </div>
          </GlassPanel>
        </div>
      )}
    </div>
  );
}
