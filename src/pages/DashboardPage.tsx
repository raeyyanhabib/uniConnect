import { useEffect, useState } from "react";
import { BookOpen, Layers, Package, Users } from "lucide-react";
import { api } from "../services/api";
import { C } from "../styles/theme";
import type { User } from "../types";
import { StatCard } from "../components/ui";

export function DashboardPage({
  user,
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

  return (
    <div className="pageAnim" style={{ padding: 28 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 900, color: C.tx, margin: 0 }}>
          Good afternoon, <span style={{ color: C.cyanLt }}>{user?.name?.split(" ")[0] || "Student"}</span> 👋
        </h1>
        <p style={{ color: C.txM, fontSize: 14, marginTop: 6 }}>Here's what's happening on campus today.</p>
      </div>
      <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
        <StatCard label="Study Partners" value={stats.partners} icon={Users} color={C.cyan} sub="Joined partners" />
        <StatCard label="Active Groups" value={stats.groups} icon={Layers} color={C.purple} sub="Enrolled" />
        <StatCard label="My Resources" value={stats.resources} icon={Package} color={C.amber} sub="Listed" />
        <StatCard label="Active Loans" value={stats.loans} icon={BookOpen} color={C.green} sub="Borrowed" />
      </div>
    </div>
  );
}
