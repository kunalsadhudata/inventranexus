import { Outlet, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const Layout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const menuButtonRef = useRef(null);
  const drawerRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");

    const handleResize = () => {
      if (media.matches) setMobileOpen(false);
    };

    media.addEventListener("change", handleResize);

    return () => {
      media.removeEventListener("change", handleResize);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const drawer = drawerRef.current;
    drawer?.querySelector("button")?.focus();

    const handleKey = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }

      if (event.key === "Tab" && drawer) {
        const elements = Array.from(
          drawer.querySelectorAll(
            'a[href], button:not([disabled]), [tabindex="0"]'
          )
        ).filter(element => element.getClientRects().length > 0);

        if (!elements.length) return;

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (!drawer.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
      menuButtonRef.current?.focus();
    };
  }, [mobileOpen]);

  return (
    <div className="flex min-h-screen bg-[#F5F7FC] dark:bg-[#080D1C] transition-colors duration-300">

      <div className="hidden lg:block">
        <Sidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
        />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">

          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />

          <div
            ref={drawerRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
          >
            <Sidebar
              collapsed={false}
              setCollapsed={() => {}}
              mobile={true}
              onClose={() => setMobileOpen(false)}
            />
          </div>

        </div>
      )}

      <div
        className={`${
          collapsed ? "lg:ml-20" : "lg:ml-64"
        } flex-1 min-w-0 w-full flex flex-col transition-[margin] duration-300`}
      >
        <Topbar
          mobileOpen={mobileOpen}
          menuButtonRef={menuButtonRef}
          onMenuClick={() => setMobileOpen(true)}
        />

        <main
          id="main-content"
          className="flex-1 min-w-0 p-3 sm:p-4 lg:p-6"
        >
          <Outlet />
        </main>
      </div>

    </div>
  );
};

export default Layout;