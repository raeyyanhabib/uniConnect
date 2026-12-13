import { useEffect, useState } from "react";
import { BookOpen, ChevronRight, Layers, MapPin, Package, Users } from "lucide-react";
import { api } from "../services/api";
import { C, btnP, cardStyle } from "../styles/theme";
import type { User } from "../types";
import { StatCard } from "../components/ui";

export function DashboardPage({
  user,
  onNavigate,
}: {
  user?: User | null;
  onNavigate?: (page: string) => void;
}) {
  const [stats, setStats] = useState({ partners: 0, groups: 0, resources: 0, loans: 0 });

  useEffect(() => {
    api
      .get("/api/users/dashboard")
      .then((data) => {
        if (data.stats) setStats(data.stats);
      })
      .catch(console.error);
  }, []);

  const quickActions = [
    { label: "Find Study Partners", desc: "Connect with classmates in your courses", page: "studyPartners", icon: Users },
    { label: "Browse Study Groups", desc: "Join or create a course study group", page: "studyGroups", icon: Layers },
    { label: "Lend or Borrow Resources", desc: "Share textbooks, notes, and lab gear", page: "resources", icon: Package },
    { label: "Campus Lost & Found", desc: "Report or claim misplaced items", page: "lostFound", icon: MapPin },
  ];

  return (
    <div className="pageAnim" style={{ padding: 28, maxWidth: 1120, margin: "0 auto" }}>
      <div
        style={{
          ...cardStyle({ padding: "22px 24px", marginBottom: 22 }),
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
          borderLeft: `4px solid ${C.brand}`,
        }}
      >
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: C.tx, margin: 0, letterSpacing: "-0.02em" }}>
            Welcome back, {user?.name?.split(" ")[0] || "Student"}
          </h2>
          <p style={{ color: C.txM, fontSize: 14, margin: "4px 0 0" }}>
            {user?.department || "Campus"} · Here is your collaboration summary for today.
          </p>
        </div>
        <button onClick={() => onNavigate?.("resources")} style={btnP}>
          <Package size={15} /> Browse Resources
        </button>
      </div>

      <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
        <StatCard label="Study Partners" value={stats.partners} icon={Users} color="#3B5BDB" sub="Connected peers" />
        <StatCard label="Active Groups" value={stats.groups} icon={Layers} color="#3B5BDB" sub="Enrolled groups" />
        <StatCard label="My Resources" value={stats.resources} icon={Package} color="#059669" sub="Listed items" />
        <StatCard label="Active Loans" value={stats.loans} icon={BookOpen} color="#D97706" sub="Currently borrowed" />
      </div>

      <div className="uc-split">
        <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
          <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}` }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: 0 }}>Quick Actions</h3>
          </div>
          <div>
            {quickActions.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.page}
                  onClick={() => onNavigate?.(item.page)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    width: "100%",
                    padding: "14px 20px",
                    background: "transparent",
                    border: "none",
                    borderTop: idx > 0 ? `1px solid ${C.border}` : "none",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "background-color 0.15s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--brand-tint)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 8,
                      background: C.brandTint,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={17} color={C.brand} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: C.tx, margin: 0 }}>{item.label}</p>
                    <p style={{ fontSize: 12, color: C.txM, margin: "2px 0 0" }}>{item.desc}</p>
                  </div>
                  <ChevronRight size={16} color={C.txM} />
                </button>
              );
            })}
          </div>
        </div>

        <div style={cardStyle()}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: "0 0 12px" }}>Campus Guidelines</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { title: "Return items on time", detail: "Keep lending durations clear and confirm handovers in campus public areas." },
              { title: "Keep groups focused", detail: "Use course codes when creating study groups so classmates can find you easily." },
              { title: "Report lost items promptly", detail: "Include exact building and room details to speed up returns." },
            ].map((tip) => (
              <div
                key={tip.title}
                style={{
                  padding: "12px 14px",
                  background: C.base,
                  border: `1px solid ${C.border}`,
                  borderRadius: 8,
                }}
              >
                <p style={{ fontSize: 13, fontWeight: 700, color: C.tx, margin: "0 0 3px" }}>{tip.title}</p>
                <p style={{ fontSize: 12, color: C.txM, margin: 0, lineHeight: 1.5 }}>{tip.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
