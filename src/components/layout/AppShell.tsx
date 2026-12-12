import type React from "react";
import {
  BarChart2,
  Bell,
  BookOpen,
  Flag,
  Home,
  Layers,
  LogOut,
  MapPin,
  MessageSquare,
  Package,
  User as UserIcon,
  UserCheck,
  Users,
} from "lucide-react";
import { C } from "../../styles/theme";
import type { User } from "../../types";
import { Avatar } from "../ui";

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
    label: "Main",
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
    label: "Resources",
    items: [{ id: "resources", label: "Resources", icon: Package }],
  },
  {
    label: "Connect",
    items: [
      { id: "messages", label: "Messages", icon: MessageSquare, badge: 2 },
      { id: "notifications", label: "Notifications", icon: Bell, badge: 3 },
      { id: "lostFound", label: "Lost & Found", icon: MapPin },
    ],
  },
];

const adminNavGroups: NavGroup[] = [
  {
    label: "Admin Panel",
    items: [
      { id: "adminDashboard", label: "Dashboard", icon: BarChart2 },
      { id: "adminUsers", label: "Manage Users", icon: UserCheck },
      { id: "adminResources", label: "Resource Listings", icon: Package },
      { id: "adminReports", label: "Platform Reports", icon: Flag },
    ],
  },
];

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  isAdmin?: boolean;
}

function Sidebar({ currentPage, onNavigate, isAdmin }: SidebarProps) {
  const groups = isAdmin ? adminNavGroups : navGroups;
  return (
    <div
      style={{
        width: 224,
        background: C.depth,
        borderRight: `1px solid ${C.border}`,
        display: "flex",
        flexDirection: "column",
        height: "100%",
        flexShrink: 0,
      }}
    >
      <div style={{ padding: "20px 18px 16px", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              background: `linear-gradient(135deg,${C.cyan},${C.purple})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <BookOpen size={16} color="#fff" />
          </div>
          <span
            style={{
              fontWeight: 900,
              fontSize: 17,
              background: `linear-gradient(135deg,${C.cyanLt},${C.purple})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            UniConnect
          </span>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "12px 10px" }}>
        {groups.map((group) => (
          <div key={group.label} style={{ marginBottom: 20 }}>
            <p
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: C.txM,
                textTransform: "uppercase",
                letterSpacing: 1.2,
                padding: "0 8px",
                marginBottom: 6,
              }}
            >
              {group.label}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  className={`sideNavItem${active ? " sideNavActive" : ""}`}
                  onClick={() => onNavigate(item.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    width: "100%",
                    background: active ? "rgba(14,165,233,0.1)" : "none",
                    border: "none",
                    borderRight: active ? `2px solid ${C.cyan}` : "2px solid transparent",
                    borderRadius: active ? "8px 0 0 8px" : 8,
                    padding: "9px 10px",
                    color: active ? C.cyanLt : C.txS,
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: active ? 700 : 500,
                    textAlign: "left",
                  }}
                >
                  <Icon size={16} />
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {item.badge && (
                    <span
                      style={{
                        background: C.red,
                        borderRadius: 20,
                        padding: "1px 6px",
                        fontSize: 10,
                        fontWeight: 700,
                        color: "#fff",
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div style={{ padding: "12px 10px", borderTop: `1px solid ${C.border}` }}>
        {!isAdmin && (
          <button
            className="sideNavItem"
            onClick={() => onNavigate("profile")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              width: "100%",
              background: currentPage === "profile" ? "rgba(14,165,233,0.1)" : "none",
              border: "none",
              borderRadius: 8,
              padding: "9px 10px",
              color: C.txS,
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 500,
              textAlign: "left",
              marginBottom: 4,
            }}
          >
            <UserIcon size={16} /> Profile
          </button>
        )}
        <button
          className="sideNavItem"
          onClick={() => onNavigate("login")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            width: "100%",
            background: "none",
            border: "none",
            borderRadius: 8,
            padding: "9px 10px",
            color: C.red,
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 500,
            textAlign: "left",
            opacity: 0.8,
          }}
        >
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </div>
  );
}

function TopBar({
  user,
  currentPage,
  onNavigate,
}: {
  user: User;
  currentPage: string;
  onNavigate: (page: string) => void;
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
    <div
      style={{
        height: 58,
        background: C.depth,
        borderBottom: `1px solid ${C.border}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        flexShrink: 0,
      }}
    >
      <h2 style={{ fontSize: 16, fontWeight: 700, color: C.tx, margin: 0 }}>
        {pageLabels[currentPage] || "UniConnect"}
      </h2>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <button
          onClick={() => onNavigate("notifications")}
          style={{ background: "none", border: "none", color: C.txS, cursor: "pointer", position: "relative", padding: 4 }}
        >
          <Bell size={20} />
          <span style={{ position: "absolute", top: 0, right: 0, width: 8, height: 8, borderRadius: "50%", background: C.red }} />
        </button>
        <button
          onClick={() => onNavigate("messages")}
          style={{ background: "none", border: "none", color: C.txS, cursor: "pointer", position: "relative", padding: 4 }}
        >
          <MessageSquare size={20} />
          <span style={{ position: "absolute", top: 0, right: 0, width: 8, height: 8, borderRadius: "50%", background: C.cyan }} />
        </button>
        <button
          onClick={() => onNavigate("profile")}
          style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", cursor: "pointer", padding: "4px 8px", borderRadius: 8 }}
        >
          <Avatar name={user.name} size={30} />
          <div style={{ textAlign: "left" }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: C.tx, margin: 0 }}>{user.name}</p>
            <p style={{ fontSize: 10, color: C.txM, margin: 0 }}>{user.department || user.role}</p>
          </div>
        </button>
      </div>
    </div>
  );
}

export function AppShell({
  user,
  currentPage,
  onNavigate,
  isAdmin,
  children,
}: {
  user: User;
  currentPage: string;
  onNavigate: (page: string) => void;
  isAdmin?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Sidebar currentPage={currentPage} onNavigate={onNavigate} isAdmin={isAdmin} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <TopBar user={user} currentPage={currentPage} onNavigate={onNavigate} />
        <div style={{ flex: 1, overflowY: "auto", background: C.base }}>{children}</div>
      </div>
    </div>
  );
}
