import {
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  Users,
  FileBarChart,
  TrendingUp,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  ClipboardList,
  Layers3,
  LogOut,
  X,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";

const navigation = [
  {
    label: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "INVENTORY",
    items: [
      {
        name: "Products",
        path: "/products",
        icon: Package,
      },
      {
        name: "Stock Management",
        path: "/stock",
        icon: ArrowLeftRight,
      },
      {
        name: "Suppliers",
        path: "/suppliers",
        icon: Users,
      },
    ],
  },
  {
    label: "COMMERCE",
    items: [
      {
        name: "Shopping Cart",
        path: "/cart",
        icon: ShoppingCart,
      },
      {
        name: "Customer Orders",
        path: "/orders",
        icon: ClipboardList,
      },
    ],
  },

{
  label: "ANALYTICS",
  items: [
    {
      name: "Forecasting",
      path: "/forecasting",
      icon: TrendingUp,
    },
  ],
},

  {
    label: "MANAGEMENT",
    items: [
      {
        name: "Reports",
        path: "/reports",
        icon: FileBarChart,
      },
      {
        name: "Settings",
        path: "/settings",
        icon: Settings,
      },
    ],
  },
];

const Sidebar = ({
  collapsed,
  setCollapsed,
  mobile = false,
  onClose
}) => {
  const navigate = useNavigate();

  const handleSignOut = () => {
    localStorage.removeItem("inventra_auth");
    localStorage.removeItem("inventra_role");
    navigate("/", { replace: true });
  };
  return (
    <aside
      className={`
        fixed left-0 top-0 z-40
        flex h-screen flex-col
        bg-white text-slate-800 border-r border-slate-200 shadow-sm
        dark:bg-[#0B1628] dark:text-slate-100 dark:border-slate-800
        transition-all duration-300
        ${mobile ? "w-64 max-w-[85vw] !h-[100dvh]" : collapsed ? "w-20" : "w-64"}
      `}
    >
      {/* Brand */}

      <div
        className={`
          flex h-20 shrink-0 items-center
          border-b border-slate-200 dark:border-white/10
          ${collapsed ? "justify-center" : "gap-3 px-5"}
        `}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-600 text-white shadow-lg">
          <Layers3 size={23} strokeWidth={2} />
        </div>

        {!collapsed && (
          <div className="min-w-0">
            <h1 className="text-base font-bold tracking-tight">
              InventraNexus
            </h1>

            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Inventory & Commerce
            </p>
          </div>
        )}
      </div>

      {mobile && (
        <div className="flex justify-end px-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-white/10"
          >
            <X size={22} />
          </button>
        </div>
      )}

      {/* Navigation */}

      <nav
        aria-label="Main navigation"
        className="flex-1 space-y-6 overflow-y-auto px-3 py-6"
      >
        {navigation.map((group) => (
          <div key={group.label}>

            {!collapsed && (
              <p className="mb-2 px-3 text-[10px] font-semibold tracking-widest text-slate-500 dark:text-slate-400">
                {group.label}
              </p>
            )}

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={mobile ? onClose : undefined}
                    title={item.name}
                    aria-label={item.name}
                    className={({ isActive }) => `
                      flex items-center gap-3
                      rounded-control py-3
                      text-sm font-medium
                      transition-colors duration-200
                      ${
                        collapsed
                          ? "justify-center px-2"
                          : "px-3"
                      }
                      ${
                        isActive
                          ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                          : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                      }
                    `}
                  >
                    <Icon
                      size={19}
                      strokeWidth={1.8}
                      className="shrink-0"
                      aria-hidden="true"
                    />

                    {!collapsed && (
                      <span className="truncate">
                        {item.name}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>

          </div>
        ))}
      </nav>

      {/* Workspace footer */}

      <div className="shrink-0 border-t border-slate-200 dark:border-white/10 p-3">

        {!collapsed && (
          <div className="mb-3 rounded-control bg-slate-50 dark:bg-white/5 px-3 py-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-400" />

              <p className="text-xs font-semibold text-slate-800 dark:text-white">
                InventraNexus
              </p>
            </div>

            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Version 1.0
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={handleSignOut}
          title="Sign Out"
          aria-label="Sign Out"
          className={`mb-2 flex w-full items-center gap-3 rounded-xl py-3 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors ${collapsed ? "justify-center px-2" : "px-3"}`}
        >
          <LogOut size={19} />
          {!collapsed && <span>Sign Out</span>}
        </button>

        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          hidden={mobile}
          aria-label={
            collapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          aria-expanded={!collapsed}
          title={
            collapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          className={`${mobile ? "!hidden" : ""} 
            flex w-full items-center gap-3
            rounded-control py-3
            text-sm text-slate-600 dark:text-slate-300
            transition-colors
            hover:bg-indigo-50 hover:text-indigo-700 dark:hover:bg-white/10 dark:hover:text-white
            ${
              collapsed
                ? "justify-center"
                : "px-3"
            }
          `}
        >
          {collapsed ? (
            <ChevronRight size={19} />
          ) : (
            <>
              <ChevronLeft size={19} />
              <span>Collapse sidebar</span>
            </>
          )}
        </button>

      </div>
    </aside>
  );
};

export default Sidebar;
