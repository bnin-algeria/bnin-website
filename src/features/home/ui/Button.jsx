/**
 * Button with four visual variants:
 * - primary   (filled green)  main action
 * - secondary (outlined)      alternative action
 * - ivory / ghost             for the burgundy host panel
 *
 * Always renders a <button>. Navigation is handled by the caller through
 * onClick, so no router is required.
 */
export function Button({ variant = 'primary', size = 'md', className = '', type = 'button', children, ...rest }) {
  const classes = ['bn-btn', `bn-btn--${variant}`, size === 'lg' && 'bn-btn--lg', className]
    .filter(Boolean)
    .join(' ')

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  )
}
