import type React from "react";
import { useState } from "react";
import { AppShell } from "./components/layout/AppShell";
import { adminUserData, currentUserData } from "./data/mockData";
import { AdminDashboardPage, AdminReportsPage, AdminResourcesPage, AdminUsersPage } from "./pages/AdminPages";
import { AdminLoginPage, LoginPage, RegisterPage, ResetPasswordPage, VerifyStudentPage } from "./pages/AuthPages";
import { DashboardPage } from "./pages/DashboardPage";
import { LostFoundPage } from "./pages/LostFoundPage";
import { MessagesPage } from "./pages/MessagesPage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ResourcesPage } from "./pages/ResourcesPage";
import { StudyGroupsPage } from "./pages/StudyGroupsPage";
import { StudyPartnersPage } from "./pages/StudyPartnersPage";
import { setToken } from "./services/api";
import type { User } from "./types";

export default function App() {
  const [currentPage, setCurrentPage] = useState("login");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const handleLogin = (userData: string) => {
    try {
      const user = JSON.parse(userData);
      const mappedUser: User = {
        userId: user.id,
        name: user.name,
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
      setToken(null);
    }
    setCurrentPage(page);
  };

  if (!currentUser) {
    return (
      <>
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
    studyGroups: <StudyGroupsPage />,
    resources: <ResourcesPage />,
    messages: <MessagesPage />,
    notifications: <NotificationsPage />,
    lostFound: <LostFoundPage />,
    profile: <ProfilePage user={currentUser} onNavigate={handleNavigate} />,
    adminDashboard: <AdminDashboardPage onNavigate={handleNavigate} />,
    adminUsers: <AdminUsersPage />,
    adminResources: <AdminResourcesPage />,
    adminReports: <AdminReportsPage />,
  };

  return (
    <AppShell user={currentUser} currentPage={currentPage} onNavigate={handleNavigate} isAdmin={isAdmin}>
      {pageComponents[currentPage] || pageComponents["dashboard"]}
    </AppShell>
  );
}
