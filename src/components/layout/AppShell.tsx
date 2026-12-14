import type React from "react";
import { useState } from "react";
import {
  BarChart2,
  Bell,
  BookOpen,
  Flag,
  Home,
  Layers,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Moon,
  Package,
  Sun,
  User as UserIcon,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { C } from "../../styles/theme";
import type { User } from "../../types";
import { Avatar } from "../ui";
import { LegalModal } from "../ui/LegalModals";

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: number;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [{ id: "dashboard", label: "Dashboard", icon: Home }],
  },
  {
    label: "Collaborate",
    items: [
      { id: "studyPartners", label: "Study Partners", icon: Users },
      { id: "studyGroups", label: "Study Groups", icon: Layers },
    ],
  },
  {
    label: "Campus Exchange",
    items: [
      { id: "resources", label: "Resources", icon: Package },
      { id: "lostFound", label: "Lost & Found", icon: MapPin },
    ],
  },
  {
    label: "Connect",
    items: [
      { id: "messages", label: "Messages", icon: MessageSquare },
      { id: "notifications", label: "Notifications", icon: Bell },
    ],
  },
];

const adminNavGroups: NavGroup[] = [
  {
    label: "Administration",
    items: [
      { id: "adminDashboard", label: "Dashboard", icon: BarChart2 },
      { id: "adminUsers", label: "Manage Users", icon: UserCheck },
      { id: "adminResources", label: "Resource Listings", icon: Package },
      { id: "adminReports", label: "Platform Reports", icon: Flag },
    ],
  },
];

function Sidebar({
  currentPage,
  onNavigate,
  isAdmin,
  mobileOpen,
  onCloseMobile,
  unreadMessages = 0,
  unreadNotifications = 0,
  onOpenLegal,
}: {
  currentPage: string;
  onNavigate: (page: string) => void;
  isAdmin?: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  unreadMessages?: number;
  unreadNotifications?: number;
  onOpenLegal: (type: "privacy" | "terms") => void;
}) {
  const groups = isAdmin ? adminNavGroups : navGroups;
  const go = (page: string) => {
    onNavigate(page);
    onCloseMobile();
  };

  return (
    <aside
      className={`uc-sidebar${mobileOpen ? " uc-sidebar-open" : ""}`}
      style={{
        background: C.surface,
        borderRight: `1px solid ${C.border}`,
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      <div
        style={{
          height: 60,
          padding: "0 18px",
          borderBottom: `1px solid ${C.border}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: C.brand,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <BookOpen size={16} color="#FFFFFF" />
          </div>
          <span style={{ fontWeight: 800, fontSize: 17, color: C.tx, letterSpacing: "-0.02em" }}>
            UniConnect
          </span>
        </div>
        <button
          className="uc-mobile-menu-btn"
          onClick={onCloseMobile}
          style={{ background: "none", border: "none", color: C.txM, cursor: "pointer", padding: 4 }}
        >
          <X size={18} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "14px 12px" }}>
        {groups.map((group) => (
          <div key={group.label} style={{ marginBottom: 20 }}>
            <p
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: C.txM,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                padding: "0 10px",
                margin: "0 0 6px",
              }}
            >
              {group.label}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              const badgeCount =
                item.id === "messages"
                  ? unreadMessages
                  : item.id === "notifications"
                  ? unreadNotifications
                  : 0;
              return (
                <button
                  key={item.id}
                  className={`sideNavItem${active ? " sideNavActive" : ""}`}
                  onClick={() => go(item.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    width: "100%",
                    background: active ? C.brandTint : "transparent",
                    border: "none",
                    borderRadius: 6,
                    padding: "9px 10px",
                    color: active ? C.brand : C.txS,
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: active ? 700 : 500,
                    textAlign: "left",
                  }}
                >
                  <Icon size={16} />
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {badgeCount > 0 && (
                    <span
                      className="tabular-nums"
                      style={{
                        background: C.accent,
                        borderRadius: 6,
                        padding: "1px 6px",
                        fontSize: 10,
                        fontWeight: 700,
                        color: "#FFFFFF",
                      }}
                    >
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div style={{ padding: "12px", borderTop: `1px solid ${C.border}` }}>
        {!isAdmin && (
          <button
            className={`sideNavItem${currentPage === "profile" ? " sideNavActive" : ""}`}
            onClick={() => go("profile")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              width: "100%",
              background: currentPage === "profile" ? C.brandTint : "transparent",
              border: "none",
              borderRadius: 6,
              padding: "9px 10px",
              color: currentPage === "profile" ? C.brand : C.txS,
              cursor: "pointer",
              fontSize: 13,
              fontWeight: currentPage === "profile" ? 700 : 500,
              textAlign: "left",
              marginBottom: 4,
            }}
          >
            <UserIcon size={16} /> Profile
          </button>
        )}
        <button
          className="sideNavItem"
          onClick={() => go("login")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            width: "100%",
            background: "transparent",
            border: "none",
            borderRadius: 6,
            padding: "9px 10px",
            color: C.dangerText,
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 600,
            textAlign: "left",
          }}
        >
          <LogOut size={16} /> Sign Out
        </button>
        <div style={{ display: "flex", gap: 12, padding: "8px 10px 0", fontSize: 11, color: C.txM }}>
          <button
            onClick={() => onOpenLegal("privacy")}
            style={{ background: "none", border: "none", padding: 0, color: C.txM, cursor: "pointer", fontSize: 11, textDecoration: "underline" }}
          >
            Privacy Policy
          </button>
          <button
            onClick={() => onOpenLegal("terms")}
            style={{ background: "none", border: "none", padding: 0, color: C.txM, cursor: "pointer", fontSize: 11, textDecoration: "underline" }}
          >
            Terms
          </button>
        </div>
      </div>
    </aside>
  );
}

function TopBar({
  user,
  currentPage,
  onNavigate,
  onOpenMobile,
  unreadMessages = 0,
  unreadNotifications = 0,
  theme,
  onToggleTheme,
}: {
  user: User;
  currentPage: string;
  onNavigate: (page: string) => void;
  onOpenMobile: () => void;
  unreadMessages?: number;
  unreadNotifications?: number;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}) {
  const pageLabels: Record<string, string> = {
    dashboard: "Dashboard",
    studyPartners: "Study Partners",
    studyGroups: "Study Groups",
    resources: "Resources",
    messages: "Messages",
    notifications: "Notifications",
    lostFound: "Lost & Found",
    profile: "Profile",
    adminDashboard: "Admin Dashboard",
    adminUsers: "Manage Users",
    adminResources: "Resource Listings",
    adminReports: "Platform Reports",
  };
  return (
    <header
      style={{
        height: 60,
        background: C.surface,
        borderBottom: `1px solid ${C.border}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        flexShrink: 0,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button
          className="uc-mobile-menu-btn"
          onClick={onOpenMobile}
          style={{ background: "none", border: `1px solid ${C.border}`, borderRadius: 6, color: C.tx, cursor: "pointer", padding: 6 }}
        >
          <Menu size={18} />
        </button>
        <h1 style={{ fontSize: 16, fontWeight: 700, color: C.tx, margin: 0 }}>
          {pageLabels[currentPage] || "UniConnect"}
        </h1>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button
          onClick={onToggleTheme}
          style={{
            background: C.base,
            border: `1px solid ${C.border}`,
            borderRadius: 6,
            color: C.txS,
            cursor: "pointer",
            minWidth: 40,
            minHeight: 40,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button
          onClick={() => onNavigate("notifications")}
          style={{
            background: C.base,
            border: `1px solid ${C.border}`,
            borderRadius: 6,
            color: C.txS,
            cursor: "pointer",
            position: "relative",
            minWidth: 40,
            minHeight: 40,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          aria-label="Notifications"
        >
          <Bell size={18} />
          {unreadNotifications > 0 && (
            <span
              style={{
                position: "absolute",
                top: 4,
                right: 4,
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: C.accent,
              }}
            />
          )}
        </button>

        <button
          onClick={() => onNavigate("messages")}
          style={{
            background: C.base,
            border: `1px solid ${C.border}`,
            borderRadius: 6,
            color: C.txS,
            cursor: "pointer",
            position: "relative",
            minWidth: 40,
            minHeight: 40,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          aria-label="Messages"
        >
          <MessageSquare size={18} />
          {unreadMessages > 0 && (
            <span
              style={{
                position: "absolute",
                top: 4,
                right: 4,
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: C.accent,
              }}
            />
          )}
        </button>

        <button
          onClick={() => onNavigate("profile")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "transparent",
            border: "none",
            cursor: "pointer",
            padding: "4px 6px",
            borderRadius: 6,
          }}
        >
          <Avatar name={user.name} size={32} />
          <div style={{ textAlign: "left" }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: C.tx, margin: 0 }}>{user.name}</p>
            <p style={{ fontSize: 11, color: C.txM, margin: 0 }}>{user.department || user.role}</p>
          </div>
        </button>
      </div>
    </header>
  );
}

export function AppShell({
  user,
  currentPage,
  onNavigate,
  isAdmin,
  unreadMessages = 0,
  unreadNotifications = 0,
  theme,
  onToggleTheme,
  children,
}: {
  user: User;
  currentPage: string;
  onNavigate: (page: string) => void;
  isAdmin?: boolean;
  unreadMessages?: number;
  unreadNotifications?: number;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<"privacy" | "terms" | null>(null);

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: C.base }}>
      <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.35)", zIndex: 80 }}
        />
      )}
      <Sidebar
        currentPage={currentPage}
        onNavigate={onNavigate}
        isAdmin={isAdmin}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        unreadMessages={unreadMessages}
        unreadNotifications={unreadNotifications}
        onOpenLegal={setLegalModal}
      />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>
        <TopBar
          user={user}
          currentPage={currentPage}
          onNavigate={onNavigate}
          onOpenMobile={() => setMobileOpen(true)}
          unreadMessages={unreadMessages}
          unreadNotifications={unreadNotifications}
          theme={theme}
          onToggleTheme={onToggleTheme}
        />
        <main style={{ flex: 1, overflowY: "auto", background: C.base }}>{children}</main>
      </div>
    </div>
  );
}
