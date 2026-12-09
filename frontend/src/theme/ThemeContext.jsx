
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const ThemeContext = createContext(null);

const normalizeTheme = (value) =>
  value === "dark" ? "dark" : "light";

export const ThemeProvider = ({ children }) => {
  const [theme, updateTheme] = useState(() =>
    normalizeTheme(localStorage.getItem("theme"))
  );

  const setTheme = (value) => {
    updateTheme(normalizeTheme(value));
  };

  useEffect(() => {
    const root = document.documentElement;

    root.classList.toggle("dark", theme === "dark");
    root.setAttribute("data-theme", theme);

    document.body.classList.remove(
      "light",
      "dark",
      "gold"
    );

    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme must be used inside ThemeProvider"
    );
  }

  return context;
};
