export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
  align = 'left',
  className = '',
}) {
  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexDirection: align === 'center' ? 'column' : 'row',
        alignItems: align === 'center' ? 'center' : 'flex-end',
        justifyContent: 'space-between',
        textAlign: align,
        gap: '1.5rem',
        flexWrap: 'wrap',
      }}
    >
      <div style={{ maxWidth: '42rem' }}>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2
          style={{
            fontSize: 'var(--text-2xl)',
            marginTop: eyebrow ? '0.75rem' : 0,
          }}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            style={{
              marginTop: '0.75rem',
              color: 'var(--text-secondary)',
              fontSize: 'var(--text-base)',
              maxWidth: '36rem',
              marginInline: align === 'center' ? 'auto' : undefined,
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
