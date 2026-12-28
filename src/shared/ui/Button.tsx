import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type To } from 'react-router-dom';
import { Icon, type IconName } from '@shared/ui/Icon';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface CommonProps {
  variant?: Variant;
  size?: 'md' | 'sm';
  block?: boolean;
  icon?: IconName;
  children: ReactNode;
}

type ButtonProps = CommonProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>;

const classes = ({ variant = 'primary', size = 'md', block }: Partial<CommonProps>, extra?: string) =>
  ['btn', `btn--${variant}`, size === 'sm' && 'btn--sm', block && 'btn--block', extra].filter(Boolean).join(' ');

export function Button({ variant, size, block, icon, children, className, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={classes({ variant, size, block }, className)} {...rest}>
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />}
      {children}
    </button>
  );
}

interface ButtonLinkProps extends CommonProps {
  to: To;
  replace?: boolean;
  state?: unknown;
}

export function ButtonLink({ variant, size, block, icon, children, to, replace, state }: ButtonLinkProps) {
  return (
    <Link className={classes({ variant, size, block })} to={to} replace={replace} state={state}>
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />}
      {children}
    </Link>
  );
}

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: IconName;
  label: string;
  variant?: 'outlined' | 'plain';
  filled?: boolean;
  dot?: boolean;
}

export function IconButton({ icon, label, variant = 'plain', filled, dot, className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      className={['icon-btn', `icon-btn--${variant}`, className].filter(Boolean).join(' ')}
      aria-label={label}
      title={label}
      {...rest}
    >
      <Icon name={icon} filled={filled} />
      {dot && <span className="icon-btn__dot" aria-hidden="true" />}
    </button>
  );
}

interface IconLinkProps {
  to: To;
  icon: IconName;
  label: string;
  variant?: 'outlined' | 'plain';
  dot?: boolean;
}

export function IconLink({ to, icon, label, variant = 'plain', dot }: IconLinkProps) {
  return (
    <Link className={`icon-btn icon-btn--${variant}`} to={to} aria-label={label} title={label}>
      <Icon name={icon} />
      {dot && <span className="icon-btn__dot" aria-hidden="true" />}
    </Link>
  );
}
