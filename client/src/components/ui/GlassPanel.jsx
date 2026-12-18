export function GlassPanel({
  children,
  tone = 'ivory',
  className = '',
  style = {},
  as: Tag = 'div',
  ...rest
}) {
  const baseClass = tone === 'sand' ? 'glass-panel-sand' : 'glass-panel';
  return (
    <Tag className={`${baseClass} ${className}`.trim()} style={style} {...rest}>
      {children}
    </Tag>
  );
}
