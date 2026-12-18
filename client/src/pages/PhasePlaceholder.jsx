import { ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { GlassPanel } from '../components/ui/GlassPanel';

export function PhasePlaceholder({ phase, title, description }) {
  return (
    <div className="container section-space">
      <GlassPanel
        style={{
          padding: 'clamp(2rem, 5vw, 3.75rem)',
          borderRadius: 'var(--radius-lg)',
          maxWidth: '46rem',
        }}
      >
        <span className="eyebrow">{phase}</span>
        <h1 style={{ fontSize: 'var(--text-2xl)', marginTop: '0.9rem' }}>{title}</h1>
        <p style={{ marginTop: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
          {description}
        </p>
        <div style={{ marginTop: '1.75rem' }}>
          <Button to="/" variant="outline" size="md">
            <ArrowLeft size={16} />
            <span>Back to Phase 1 Preview</span>
          </Button>
        </div>
      </GlassPanel>
    </div>
  );
}
