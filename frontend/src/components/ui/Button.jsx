
const variants = {
  primary:
    "bg-brand-blue text-white hover:bg-brand-hover",

  secondary:
    "border border-line-light bg-white text-slate-700 hover:bg-slate-50 dark:border-line-dark dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700",

  danger:
    "bg-danger text-white hover:bg-red-700",

  ghost:
    "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
};

const sizes = {
  sm: "px-3 py-2 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-5 py-3 text-base",
};

const Button = ({
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) => {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-control font-medium
        transition-colors duration-200
        disabled:cursor-not-allowed
        disabled:opacity-50
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${className}
      `}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        Icon && <Icon size={16} aria-hidden="true" />
      )}

      {children}
    </button>
  );
};

export default Button;
