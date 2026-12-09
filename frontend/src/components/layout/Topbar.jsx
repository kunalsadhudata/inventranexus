
import { useState, useEffect, useCallback } from "react";
import { Bell, Moon, Sun, User, RefreshCw, LogOut, Menu } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../../theme/ThemeContext";
import API from "../../api/axios";

const Topbar = ({
  mobileOpen,
  menuButtonRef,
  onMenuClick
}) => {
  const { theme, setTheme } = useTheme();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = () => {
    localStorage.removeItem("inventra_auth");
    localStorage.removeItem("inventra_role");
    setDropdownOpen(false);
    navigate("/", { replace: true });
  };

  // Retrieve actual low-stock alerts
  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await API.get("/reports/low-stock");

      if (!Array.isArray(response.data)) {
        throw new Error("Invalid low-stock response");
      }

      const alerts = response.data.map((product) => ({
        id: product._id,
        title:
          product.quantity === 0
            ? "Out of Stock"
            : "Low Stock Alert",
        message: `${product.name} has ${product.quantity} units remaining`,
        quantity: product.quantity,
        read: false,
      }));

      setNotifications((previous) =>
        alerts.map((alert) => {
          const existing = previous.find(
            (item) =>
              item.id === alert.id &&
              item.quantity === alert.quantity
          );

          return {
            ...alert,
            read: existing?.read ?? false,
          };
        })
      );
    } catch (err) {
      console.error("Notification loading failed:", err);
      setError("Unable to retrieve inventory alerts.");
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Refresh alerts when navigating between pages
  useEffect(() => {
    loadNotifications();
  }, [location.pathname, loadNotifications]);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".notif-container")) {
        setNotifOpen(false);
      }

      if (!event.target.closest(".profile-container")) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setDropdownOpen(false);
        setNotifOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () =>
      document.removeEventListener("keydown", handleEscape);
  }, []);

  const handleNotificationToggle = () => {
    if (!notifOpen) {
      loadNotifications();
    }

    setNotifOpen(!notifOpen);
    setDropdownOpen(false);
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  };

  return (
    <div className="sticky top-3 z-40 mx-2 sm:mx-4 mt-3 flex items-center justify-end rounded-2xl border border-slate-200/80 dark:border-slate-700/60 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-sm px-2 sm:px-6 py-3">

  <button
    ref={menuButtonRef}
    type="button"
    onClick={onMenuClick}
    aria-label="Open navigation menu"
    aria-expanded={mobileOpen}
    aria-haspopup="dialog"
    className="lg:hidden mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/10"
  >
    <Menu size={23} />
  </button>

  <div className="mr-auto min-w-0">
    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
      InventraNexus
    </p>
    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
      <span className="hidden sm:inline">
        Inventory & Commerce Management
      </span>
      <span className="sm:hidden">
        Inventory & Commerce
      </span>
    </p>
  </div>

      {/* Notification Bell */}

      <div className="relative mr-1 sm:mr-3 notif-container">
        <button
          onClick={handleNotificationToggle}
          className="relative flex h-10 w-10 items-center justify-center rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors"
          aria-label="Inventory notifications"
          aria-expanded={notifOpen}
        >
          <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />

          {unreadCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-1.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </button>

        <AnimatePresence>
          {notifOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="fixed left-3 right-3 top-20 sm:absolute sm:left-auto sm:right-0 sm:top-auto mt-3 sm:w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden"
            >

              {/* Notification Header */}

              <div className="flex items-center justify-between px-4 py-3 border-b dark:border-gray-700">
                <div>
                  <p className="font-semibold dark:text-white">
                    Notifications
                  </p>

                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Live inventory alerts
                  </p>
                </div>

                <button
                  onClick={loadNotifications}
                  disabled={loading}
                  aria-label="Refresh notifications"
                  className="text-gray-500 hover:text-blue-600 dark:text-gray-400"
                >
                  <RefreshCw
                    size={16}
                    className={loading ? "animate-spin" : ""}
                  />
                </button>
              </div>

              {/* Notification Content */}

              <div className="max-h-80 overflow-y-auto">

                {loading ? (
                  <div className="p-6 text-center text-sm text-gray-500 dark:text-gray-400">
                    Checking inventory alerts...
                  </div>
                ) : error ? (
                  <div className="p-6 text-center text-sm text-red-500">
                    {error}
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <Bell
                      size={28}
                      className="mx-auto mb-3 text-gray-300 dark:text-gray-600"
                    />

                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      No inventory alerts
                    </p>

                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      No low-stock products detected.
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <button
                      key={notification.id}
                      onClick={() =>
                        setNotifications((previous) =>
                          previous.map((item) =>
                            item.id === notification.id
                              ? { ...item, read: true }
                              : item
                          )
                        )
                      }
                      className={`block w-full text-left px-4 py-3 transition ${
                        notification.read
                          ? "bg-transparent"
                          : "bg-blue-50/70 dark:bg-slate-700/40"
                      } hover:bg-gray-100 dark:hover:bg-slate-700`}
                    >
                      <p className="text-sm font-medium dark:text-white">
                        {notification.title}
                      </p>

                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {notification.message}
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        Current inventory status
                      </p>
                    </button>
                  ))
                )}

              </div>

              {/* Notification Actions */}

              {!loading && !error && unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="w-full px-4 py-3 text-sm text-center font-medium text-blue-600 dark:text-blue-400 border-t border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-slate-700 transition"
                >
                  Mark all as read
                </button>
              )}

              <button
                onClick={() => {
                  navigate("/products");
                  setNotifOpen(false);
                }}
                className="w-full px-4 py-3 text-sm text-center text-gray-600 dark:text-gray-300 border-t border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-slate-700 transition"
              >
                View Inventory
              </button>

            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Dark Mode Toggle */}

      <button
        onClick={() =>
          setTheme(theme === "dark" ? "light" : "dark")
        }
        aria-label="Toggle dark mode"
        className="mr-1 sm:mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors"
      >
        {theme === "dark" ? (
          <Sun size={18} />
        ) : (
          <Moon size={18} />
        )}
      </button>

      {/* Application Profile Menu */}

      <div className="relative profile-container">
        <button
          onClick={() => {
            setDropdownOpen(!dropdownOpen);
            setNotifOpen(false);
          }}
          aria-label="Application menu"
          aria-expanded={dropdownOpen}
          className="flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white shadow-sm"
        >
          AD
        </button>

        {dropdownOpen && (
          <div className="absolute right-0 mt-3 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg py-2 z-50">
            <button
              onClick={() => {
                navigate("/settings");
                setDropdownOpen(false);
              }}
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 w-full text-left"
            >
              <User size={16} />
              Application Settings
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-medium text-rose-600 dark:text-rose-400 border-t border-slate-100 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-500/10"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        )}
      </div>

    </div>
  );
};

export default Topbar;
