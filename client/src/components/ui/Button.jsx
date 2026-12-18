import { Link } from 'react-router-dom';

/**
 * Tactile Cartistry button primitive.
 * Variants: 'wine' | 'sand' | 'outline' | 'glass' | 'ghost'
 * Sizes: 'sm' | 'md' | 'lg'
 */
export function Button({
  children,
  variant = 'wine',
  size = 'md',
  to,
  href,
  iconShift = false,
  className = '',
  type = 'button',
  ...rest
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    `btn-${size}`,
    iconShift ? 'btn-icon-shift' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
