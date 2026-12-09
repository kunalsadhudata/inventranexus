
import { useEffect, useState } from "react";
import {
  User,
  Shield,
  Bell,
  Cloud,
  Palette,
  Database,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  FileText,
  Moon,
  Sun,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useCurrency } from "../context/CurrencyContext";
import { useTheme } from "../theme/ThemeContext";
import API from "../api/axios";

const CARD =
  "bg-white/90 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-6 space-y-5";

const MUTED =
  "text-sm text-slate-500 dark:text-slate-400";

const SELECT =
  "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white rounded-xl px-3 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-indigo-500";

const SectionHeader = ({ icon: Icon, title, color }) => (
  <div className="flex items-center gap-3">
    <div
      className="p-2 rounded-lg"
      style={{
        backgroundColor: `${color}15`,
        color,
      }}
    >
      <Icon size={20} />
    </div>

    <h2 className="text-lg font-semibold dark:text-white">
      {title}
    </h2>
  </div>
);

const InfoRow = ({ label, value }) => (
  <div className="flex flex-wrap justify-between items-center gap-2 py-3 border-b border-gray-100 dark:border-slate-800 last:border-0">
    <span className="text-sm text-slate-500 dark:text-slate-400">
      {label}
    </span>

    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 text-right">
      {value}
    </span>
  </div>
);

const StatusBadge = ({ status }) => {
  const connected = status === "Connected";
  const checking = status === "Checking";

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
        connected
          ? "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400"
          : checking
          ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-400"
          : "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400"
      }`}
    >
      {connected ? (
        <CheckCircle size={13} />
      ) : checking ? (
        <RefreshCw size={13} className="animate-spin" />
      ) : (
        <AlertCircle size={13} />
      )}

      {status}
    </span>
  );
};

const Settings = () => {
  const { theme, setTheme } = useTheme();
  const { currency, setCurrency } = useCurrency();

  const [checking, setChecking] = useState(true);

  const [systemStatus, setSystemStatus] = useState({
    inventory: "Checking",
  });

  const [lastChecked, setLastChecked] = useState(null);
  const [inventorySummary, setInventorySummary] = useState(null);

  const browserTimezone =
    Intl.DateTimeFormat().resolvedOptions().timeZone || "Unavailable";

  // ==========================================
  // SYSTEM CONNECTIVITY CHECK
  // ==========================================

  const checkSystemStatus = async () => {
    setChecking(true);
    setSystemStatus({ inventory: "Checking" });
    setInventorySummary(null);

    try {
      const response = await API.get("/reports/overview");
      const connected = response.data.success === true;

      setSystemStatus({
        inventory: connected ? "Connected" : "Unavailable",
      });

      if (connected) {
        setInventorySummary(response.data.summary);
      }
    } catch (error) {
      console.error("System connectivity check failed:", error);
      setSystemStatus({ inventory: "Unavailable" });
    } finally {
      setLastChecked(new Date());
      setChecking(false);
    }
  };



  useEffect(() => {
    checkSystemStatus();
  }, []);

  return (
    <div className="space-y-6 text-gray-900 dark:text-gray-100 transition-colors duration-300">

      {/* HEADER */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight dark:text-white">
            Settings
          </h1>

          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage application preferences and monitor system connectivity
          </p>
        </div>

        <button
          onClick={checkSystemStatus}
          disabled={checking}
          className="flex items-center justify-center gap-2 px-4 py-2 text-sm rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-600 text-white hover:from-indigo-700 hover:to-cyan-700 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={checking ? "animate-spin" : ""}
          />

          {checking ? "Checking System..." : "Check System Status"}
        </button>
      </div>

      {/* SYSTEM STATUS CARDS */}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <div className="bg-white/90 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-5 border-l-4 border-indigo-500">
          <div className="flex items-center justify-between mb-4">
            <p className={MUTED}>Inventory API</p>
            <Database size={24} className="text-indigo-500" />
          </div>

          <StatusBadge status={systemStatus.inventory} />

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
            MongoDB inventory reporting endpoint
          </p>
        </div>



        <div className="bg-white/90 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-5 border-l-4 border-green-500">
          <div className="flex items-center justify-between mb-4">
            <p className={MUTED}>Application Mode</p>
            <Shield size={24} className="text-green-500" />
          </div>

          <h3 className="text-lg font-semibold">
            Portfolio Prototype
          </h3>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Inventory management and integrated commerce
          </p>
        </div>

      </div>

      {/* MAIN SETTINGS GRID */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LEFT COLUMN */}

        <div className="lg:col-span-2 space-y-6">

          {/* APPLICATION INFORMATION */}

          <div className={CARD}>
            <SectionHeader
              icon={User}
              title="Application Information"
              color="#6366F1"
            />

            <div>
              <InfoRow
                label="Application"
                value="InventraNexus"
              />

              <InfoRow
                label="Project Type"
                value="Inventory Management & Integrated Commerce"
              />

              <InfoRow
                label="Frontend"
                value="React"
              />

              <InfoRow
                label="Backend"
                value="Node.js / Express"
              />

              <InfoRow
                label="Database"
                value="MongoDB"
              />


            </div>
          </div>

          {/* SECURITY INFORMATION */}

          <div className={CARD}>
            <SectionHeader
              icon={Shield}
              title="Account & Security"
              color="#16A34A"
            />

            <p className={MUTED}>
              This application is a portfolio prototype.
              Production-grade account management and access
              control have not been validated.
            </p>

            <div>
              <InfoRow
                label="Profile Management"
                value="Not implemented"
              />

              <InfoRow
                label="Password Management"
                value="Not implemented"
              />

              <InfoRow
                label="Role-Based Access Control"
                value="Not verified"
              />

              <InfoRow
                label="Account Deletion"
                value="Not implemented"
              />
            </div>

            <div className="rounded-lg bg-amber-50 dark:bg-amber-950 p-4">
              <div className="flex items-start gap-2 text-amber-700 dark:text-amber-400">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />

                <p className="text-xs leading-relaxed">
                  This prototype should not be used to store
                  confidential production data until authentication,
                  authorization and security controls are implemented
                  and tested.
                </p>
              </div>
            </div>
          </div>

          {/* NOTIFICATIONS AND REPORTS */}

          <div className={CARD}>
            <SectionHeader
              icon={Bell}
              title="Notifications & Reports"
              color="#818CF8"
            />

            <div>
              <InfoRow
                label="Dashboard Low-Stock Alerts"
                value="Available"
              />

              <InfoRow
                label="Email Notifications"
                value="Not implemented"
              />

              <InfoRow
                label="Push Notifications"
                value="Not implemented"
              />

              <InfoRow
                label="Scheduled Weekly Reports"
                value="Not implemented"
              />

              <InfoRow
                label="Manual PDF & Excel Reports"
                value="Available"
              />
            </div>

            <Link
              to="/reports"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-700 hover:to-cyan-700 text-white px-4 py-2 rounded-lg text-sm"
            >
              <FileText size={16} />
              Open Reports & Analytics
            </Link>
          </div>



        </div>

        {/* RIGHT COLUMN */}

        <div className="space-y-6">

          {/* APPLICATION PREFERENCES */}

          <div className={CARD}>
            <SectionHeader
              icon={Palette}
              title="Preferences"
              color="#F59E0B"
            />

            {/* DARK MODE */}

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  {theme === "dark" ? (
                    <Moon size={16} />
                  ) : (
                    <Sun size={16} />
                  )}

                  <p className="text-sm font-medium">
                    Dark Mode
                  </p>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {theme === "dark"
                    ? "Dark theme enabled"
                    : "Light theme enabled"}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-label="Dark mode"
                aria-checked={theme === "dark"}
                onClick={() =>
                  setTheme(theme === "dark" ? "light" : "dark")
                }
                className={`w-12 h-6 shrink-0 flex items-center rounded-full p-1 transition ${
                  theme === "dark"
                    ? "bg-indigo-600"
                    : "bg-gray-300"
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                    theme === "dark"
                      ? "translate-x-6"
                      : ""
                  }`}
                />
              </button>
            </div>

            <div className="border-t dark:border-slate-800" />

            {/* CURRENCY */}

            <div>
              <label
                htmlFor="currency"
                className="block text-sm font-medium mb-2"
              >
                Display Currency
              </label>

              <select
                id="currency"
                value={currency}
                onChange={(event) =>
                  setCurrency(event.target.value)
                }
                className={SELECT}
              >
                <option value="USD">USD ($)</option>
                <option value="INR">INR ({"\u20B9"})</option>
              </select>

              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                Applies to currency-enabled views and PDF/Excel exports.
                Base currency: USD. Fixed demo rate: 1 USD = 90.96 INR.
                Stored database values remain unchanged.
              </p>
            </div>

            {/* LANGUAGE */}

            <div>
              <label className="block text-sm font-medium mb-2">
                Application Language
              </label>

              <div className="bg-slate-50 dark:bg-slate-900/60 rounded-lg px-3 py-2 text-sm">
                English
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                Additional translations are not implemented.
              </p>
            </div>

            {/* TIMEZONE */}

            <div>
              <label className="block text-sm font-medium mb-2">
                Browser Timezone
              </label>

              <div className="bg-slate-50 dark:bg-slate-900/60 rounded-lg px-3 py-2 text-sm break-all">
                {browserTimezone}
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                Detected from your browser. Reports may explicitly
                use UTC for transaction timestamps.
              </p>
            </div>

          </div>

          {/* DATABASE INFORMATION */}

          <div className={CARD}>
            <SectionHeader
              icon={Cloud}
              title="Database & Storage"
              color="#0EA5E9"
            />

            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium">
                Inventory API
              </p>

              <StatusBadge status={systemStatus.inventory} />
            </div>

            <div>
              <InfoRow
                label="Database Engine"
                value="MongoDB"
              />

              <InfoRow
                label="Registered Products"
                value={
                  inventorySummary?.totalProducts ?? "Unavailable"
                }
              />

              <InfoRow
                label="Stock Transactions"
                value={
                  inventorySummary?.totalTransactions ?? "Unavailable"
                }
              />

              <InfoRow
                label="Storage Usage"
                value="Not monitored"
              />

              <InfoRow
                label="Automatic Backups"
                value="Not verified"
              />

              <InfoRow
                label="Real-Time Push Sync"
                value="Not implemented"
              />
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Inventory data is retrieved through backend API
              requests. Database storage capacity and backup
              status are not monitored by this application.
            </p>
          </div>

          {/* SYSTEM INFORMATION */}

          <div className={CARD}>
            <SectionHeader
              icon={Database}
              title="System Information"
              color="#6366F1"
            />

            <div>
              <InfoRow
                label="Project"
                value="InventraNexus"
              />

              <InfoRow
                label="Deployment Type"
                value="Portfolio Prototype"
              />

              <InfoRow
                label="Inventory Data"
                value="Live Database Records"
              />


            </div>

            <div className="bg-slate-50 dark:bg-slate-900/60 rounded-lg p-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Last connectivity check
              </p>

              <p className="text-sm font-medium mt-1">
                {lastChecked
                  ? lastChecked.toLocaleString()
                  : "Checking..."}
              </p>
            </div>

            <button
              onClick={checkSystemStatus}
              disabled={checking}
              className="flex items-center justify-center gap-2 w-full border border-slate-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 px-4 py-2 rounded-lg text-sm disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={checking ? "animate-spin" : ""}
              />

              Refresh System Status
            </button>
          </div>

        </div>

      </div>

      {/* FOOTER */}

      <div className="text-xs text-center text-slate-500 dark:text-slate-400 py-4">
        InventraNexus | Inventory Management & Integrated Commerce |
        Application Settings
      </div>

    </div>
  );
};

export default Settings;
