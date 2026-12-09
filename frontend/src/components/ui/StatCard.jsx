
const colorMap = {
  blue: {
    icon: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
  },

  green: {
    icon: "bg-green-50 text-green-600 dark:bg-green-500/15 dark:text-green-400",
  },

  yellow: {
    icon: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
  },

  red: {
    icon: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400",
  },

  purple: {
    icon: "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400",
  },

  neutral: {
    icon: "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300",
  },
};

const StatCard = ({
  title,
  value,
  color = "blue",
  icon,
  description,
}) => {
  const style = colorMap[color] || colorMap.blue;

  return (
    <div className="glass-panel premium-hover relative min-w-0 overflow-hidden p-5">

<div
  aria-hidden="true"
  className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand-indigo/10 blur-2xl"
/>

      <div className="flex items-center justify-between gap-3">

        <p className="text-sm font-medium text-ink-muted dark:text-slate-400">
          {title}
        </p>

        {icon && (
          <div
            aria-hidden="true"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.icon}`}
          >
            {icon}
          </div>
        )}

      </div>

      <div className="mt-4 break-words text-3xl font-bold tracking-tight tabular-nums text-brand-navy dark:text-ink-inverse">
        {value ?? "—"}
      </div>

      {description && (
        <p className="mt-2 text-xs leading-relaxed text-ink-muted dark:text-slate-400">
          {description}
        </p>
      )}

    </div>
  );
};

export default StatCard;
