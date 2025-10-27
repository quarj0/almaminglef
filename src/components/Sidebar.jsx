import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  PiHouseBold,
  PiUserCircleBold,
  PiChatsBold,
  PiHeartStraightBold,
  PiMagnifyingGlassBold,
  PiEyeBold,
  PiGearBold,
  PiSignOutBold,
  PiCaretDoubleLeftBold,
} from "react-icons/pi";
import { apiClient, clearAuthTokens, getRefreshToken } from "../utils/api";

const navigation = [
  { to: "/session/account", label: "Overview", icon: PiHouseBold },
  { to: "/session/profile", label: "Profile", icon: PiUserCircleBold },
  { to: "/session/chat/list", label: "Messages", icon: PiChatsBold },
  { to: "/session/favorite", label: "Favorites", icon: PiHeartStraightBold },
  { to: "/session/find-mate", label: "Discover", icon: PiMagnifyingGlassBold },
  { to: "/session/views", label: "Insights", icon: PiEyeBold },
  { to: "/session/settings", label: "Settings", icon: PiGearBold },
];

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      const refreshToken = getRefreshToken();
      if (refreshToken) {
        await apiClient.post("/account/auth/logout/", {
          refresh_token: refreshToken,
        });
      }
    } catch (error) {
      console.log("Failed to revoke refresh token", error);
    } finally {
      clearAuthTokens();
      if (typeof window !== "undefined") {
        window.localStorage.removeItem("flirts.currentUser");
      }
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="flex min-h-screen bg-sand">
      <aside
        className={`relative flex flex-col border-r border-white/50 bg-white/70 p-6 shadow-soft transition-all duration-300 ${collapsed ? "w-[4.5rem]" : "w-64"
          }`}
      >
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="absolute -right-4 top-8 flex h-8 w-8 items-center justify-center rounded-full bg-brand text-white shadow-soft transition hover:bg-brand-dark"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <PiCaretDoubleLeftBold
            className={`h-4 w-4 transition ${collapsed ? "rotate-180" : ""}`}
          />
        </button>

        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand text-white">
            <PiHeartStraightBold className="h-5 w-5" />
          </div>
          {!collapsed && (
            <div>
              <p className="text-sm font-semibold text-charcoal">flirts</p>
              <p className="text-xs text-slate-500">Campus connections</p>
            </div>
          )}
        </div>

        <nav className="space-y-2">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${isActive
                  ? "bg-brand text-white shadow-soft"
                  : "text-slate-500 hover:bg-brand/10 hover:text-brand"
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto pt-8">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-2xl border border-transparent px-4 py-3 text-sm font-semibold text-slate-500 transition hover:border-red-100 hover:bg-red-50 hover:text-red-500"
            onClick={handleSignOut}
          >
            <PiSignOutBold className="h-5 w-5" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 px-8 py-12">
        <Outlet />
      </main>
    </div>
  );
};

export default Sidebar;
