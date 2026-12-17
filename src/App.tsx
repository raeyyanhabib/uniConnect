import type React from "react";
import { useCallback, useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { AppShell } from "./components/layout/AppShell";
import { adminUserData, currentUserData } from "./data/mockData";
import {
  AdminDashboardPage,
  AdminNewsEventsPage,
  AdminReportsPage,
  AdminResourcesPage,
  AdminUsersPage,
} from "./pages/AdminPages";
import { AdminLoginPage, LoginPage, RegisterPage, ResetPasswordPage, VerifyStudentPage } from "./pages/AuthPages";
import { DashboardPage } from "./pages/DashboardPage";
import { LostFoundPage } from "./pages/LostFoundPage";
import { MessagesPage } from "./pages/MessagesPage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ResourcesPage } from "./pages/ResourcesPage";
import { StudyGroupsPage } from "./pages/StudyGroupsPage";
import { StudyPartnersPage } from "./pages/StudyPartnersPage";
import { api, setToken } from "./services/api";
import { C } from "./styles/theme";
import type { User } from "./types";

export default function App() {
  const [currentPage, setCurrentPage] = useState("login");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("uc_theme");
    return saved === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("uc_theme", theme);
  }, [theme]);

  useEffect(() => {
    const titles: Record<string, string> = {
      login: "Sign In | UniConnect",
      adminLogin: "Admin Portal | UniConnect",
      register: "Create Account | UniConnect",
      verifyStudent: "Verify Student Email | UniConnect",
      resetPassword: "Reset Password | UniConnect",
      dashboard: "Dashboard | UniConnect",
      studyPartners: "Study Partners | UniConnect",
      studyGroups: "Study Groups | UniConnect",
      resources: "Resources | UniConnect",
      messages: "Messages | UniConnect",
      notifications: "Notifications | UniConnect",
      lostFound: "Lost & Found | UniConnect",
      profile: "Profile | UniConnect",
      adminDashboard: "Admin Dashboard | UniConnect",
      adminNewsEvents: "University News & Events | UniConnect",
      adminUsers: "Manage Users | UniConnect",
      adminResources: "Resource Listings | UniConnect",
      adminReports: "Platform Reports | UniConnect",
    };
    document.title = titles[currentPage] || "UniConnect";
  }, [currentPage]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  const refreshUnreadCounts = useCallback(async () => {
    if (!currentUser || isAdmin) return;
    try {
      const [msgRes, notifRes] = await Promise.all([
        api.get("/api/messages/unread-count"),
        api.get("/api/notifications"),
      ]);
      setUnreadMessages(msgRes.unreadCount || 0);
      setUnreadNotifications(Array.isArray(notifRes) ? notifRes.filter((n: { isRead: boolean }) => !n.isRead).length : 0);
    } catch {
      // Ignore transient polling errors
    }
  }, [currentUser, isAdmin]);

  useEffect(() => {
    if (!currentUser || isAdmin) return;
    const timeout = setTimeout(() => {
      void refreshUnreadCounts();
    }, 0);
    const interval = setInterval(() => {
      void refreshUnreadCounts();
    }, 5000);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [currentUser, isAdmin, currentPage, refreshUnreadCounts]);

  const handleLogin = (userData: string) => {
    try {
      const user = JSON.parse(userData);
      const mappedUser: User = {
        userId: user.id,
        name: user.name,
        username: user.username || "",
        email: user.email,
        department: user.department,
        semester: user.semester,
        bio: user.bio,
        averageRating: user.avgRating || 0,
        status: user.status || "active",
        role: user.role,
      };
      setCurrentUser(mappedUser);
      if (user.role === "admin") {
        setIsAdmin(true);
        setCurrentPage("adminDashboard");
      } else {
        setIsAdmin(false);
        setCurrentPage("dashboard");
      }
    } catch {
      if (userData === "admin") {
        setCurrentUser(adminUserData);
        setIsAdmin(true);
        setCurrentPage("adminDashboard");
      } else {
        setCurrentUser(currentUserData);
        setIsAdmin(false);
        setCurrentPage("dashboard");
      }
    }
  };

  const handleNavigate = (page: string) => {
    if (page === "login") {
      setCurrentUser(null);
      setIsAdmin(false);
      setUnreadMessages(0);
      setUnreadNotifications(0);
      setToken(null);
    }
    setCurrentPage(page);
  };

  const handleUserUpdate = (updated: Partial<User>) => {
    setCurrentUser((prev) => (prev ? { ...prev, ...updated } : prev));
  };

  if (!currentUser) {
    return (
      <>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          style={{
            position: "fixed",
            top: 16,
            right: 16,
            zIndex: 50,
            background: C.surface,
            color: C.tx,
            border: `1px solid ${C.border}`,
            borderRadius: "var(--radius-sm)",
            minWidth: 42,
            minHeight: 42,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            whiteSpace: "nowrap",
            cursor: "pointer",
          }}
        >
          {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
        </button>
        {currentPage === "login" && <LoginPage onLogin={handleLogin} onNavigate={handleNavigate} />}
        {currentPage === "adminLogin" && <AdminLoginPage onLogin={handleLogin} onNavigate={handleNavigate} />}
        {currentPage === "register" && <RegisterPage onNavigate={handleNavigate} />}
        {currentPage === "verifyStudent" && <VerifyStudentPage onNavigate={handleNavigate} />}
        {currentPage === "resetPassword" && <ResetPasswordPage onNavigate={handleNavigate} />}
      </>
    );
  }

  const pageComponents: Record<string, React.ReactNode> = {
    dashboard: <DashboardPage user={currentUser} onNavigate={handleNavigate} />,
    studyPartners: <StudyPartnersPage onNavigate={handleNavigate} />,
    studyGroups: <StudyGroupsPage user={currentUser} />,
    resources: <ResourcesPage user={currentUser} />,
    messages: <MessagesPage onRefreshBadges={refreshUnreadCounts} />,
    notifications: <NotificationsPage onRefreshBadges={refreshUnreadCounts} />,
    lostFound: <LostFoundPage />,
    profile: <ProfilePage user={currentUser} onNavigate={handleNavigate} onUserUpdate={handleUserUpdate} />,
    adminDashboard: <AdminDashboardPage onNavigate={handleNavigate} />,
    adminNewsEvents: <AdminNewsEventsPage />,
    adminUsers: <AdminUsersPage />,
    adminResources: <AdminResourcesPage />,
    adminReports: <AdminReportsPage />,
  };

  return (
    <AppShell
      user={currentUser}
      currentPage={currentPage}
      onNavigate={handleNavigate}
      isAdmin={isAdmin}
      unreadMessages={unreadMessages}
      unreadNotifications={currentPage === "notifications" ? 0 : unreadNotifications}
      theme={theme}
      onToggleTheme={toggleTheme}
    >
      {pageComponents[currentPage] || pageComponents["dashboard"]}
    </AppShell>
  );
}
