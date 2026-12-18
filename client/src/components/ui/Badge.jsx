export function Badge({ children, variant = 'sand', className = '' }) {
  return <span className={`badge badge-${variant} ${className}`.trim()}>{children}</span>;
}
