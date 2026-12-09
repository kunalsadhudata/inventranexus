
const Card = ({
  title,
  subtitle,
  action,
  children,
  className = "",
  bodyClassName = "",
}) => {
  return (
    <section
      className={`
        min-w-0 rounded-panel
        border border-line-light
        bg-white shadow-card
        dark:border-line-dark
        dark:bg-surface-panel
        ${className}
      `}
    >
      {(title || subtitle || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line-light px-5 py-4 dark:border-line-dark">

          <div>
            {title && (
              <h2 className="text-base font-semibold text-ink-primary dark:text-ink-inverse">
                {title}
              </h2>
            )}

            {subtitle && (
              <p className="mt-1 text-sm text-ink-muted dark:text-slate-400">
                {subtitle}
              </p>
            )}
          </div>

          {action && (
            <div className="shrink-0">
              {action}
            </div>
          )}

        </div>
      )}

      <div className={`p-5 ${bodyClassName}`}>
        {children}
      </div>
    </section>
  );
};

export default Card;
