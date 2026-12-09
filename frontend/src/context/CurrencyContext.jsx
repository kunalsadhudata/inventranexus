import { createContext, useContext, useEffect, useState } from "react";

const CurrencyContext = createContext();

// Fixed demonstration exchange rate.
// This is not a live market exchange rate.
export const USD_TO_INR = 90.96;

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState(() => {
    const saved = localStorage.getItem("currency");
    return saved === "INR" ? "INR" : "USD";
  });

  useEffect(() => {
    localStorage.setItem("currency", currency);
  }, [currency]);

  const convertAmount = (amount) => {
    const value = Number(amount);

    if (!Number.isFinite(value)) {
      return null;
    }

    return currency === "INR"
      ? value * USD_TO_INR
      : value;
  };

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined || amount === "") {
      return "N/A";
    }

    const converted = convertAmount(amount);

    if (converted === null) {
      return "N/A";
    }

    return new Intl.NumberFormat(
      currency === "INR" ? "en-IN" : "en-US",
      {
        style: "currency",
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    ).format(converted);
  };

  return (
    <CurrencyContext.Provider
      value={{ currency, setCurrency, formatCurrency }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => useContext(CurrencyContext);