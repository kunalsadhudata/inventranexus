
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../theme/ThemeContext";

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();

  const options = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
  ];

  return (
    <div
      className="inline-flex gap-1 rounded-control border border-line-light bg-slate-100 p-1 dark:border-line-dark dark:bg-slate-900"
      role="group"
      aria-label="Application theme"
    >
      {options.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => setTheme(value)}
          className={`flex items-center gap-2 rounded-control px-4 py-2 text-sm font-medium transition-colors ${
            theme === value
              ? "bg-brand-blue text-white shadow-card"
              : "text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <Icon size={16} />
          {label}
        </button>
      ))}
    </div>
  );
};

export default ThemeToggle;
