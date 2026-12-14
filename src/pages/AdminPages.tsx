import { useEffect, useState } from "react";
import { Activity, CheckCircle, ChevronRight, Flag, Layers, Package, Search, Trash2, UserCheck, UserX, Users } from "lucide-react";
import { api } from "../services/api";
import { C, btnD, btnG, btnS, cardStyle, inp } from "../styles/theme";
import { Avatar, Badge, SectionHeader, StatCard, StatusBadge } from "../components/ui";

interface AdminDashboardData {
  totalUsers: number;
  activeUsers: number;
  activeLoans: number;
  overdueLoans: number;
  totalGroups: number;
  totalResources: number;
  pendingReports: number;
  flaggedResources: number;
  lostItems: number;
}

export function AdminDashboardPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [data, setData] = useState<AdminDashboardData | null>(null);

  useEffect(() => {
    api.get("/api/admin/dashboard").then(setData).catch(console.error);
  }, []);

  const stats = [
    { label: "Total Users", value: data ? data.totalUsers : "-", icon: Users, color: "#3B5BDB", sub: `${data ? data.activeUsers : "-"} active` },
    { label: "Active Loans", value: data ? data.activeLoans : "-", icon: Package, color: "#D97706", sub: `${data ? data.overdueLoans : "-"} overdue` },
    { label: "Study Groups", value: data ? data.totalGroups : "-", icon: Layers, color: "#3B5BDB", sub: `${data ? data.totalResources : "-"} listings` },
    { label: "Pending Reports", value: data ? data.pendingReports : "-", icon: Flag, color: "#DC2626", sub: `${data ? data.lostItems : "-"} lost items` },
  ];

  return (
    <div className="pageAnim" style={{ padding: 28, maxWidth: 1120, margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: C.tx, margin: 0 }}>Admin Dashboard</h2>
        <p style={{ color: C.txM, fontSize: 14, marginTop: 4 }}>Platform health & management overview</p>
      </div>
      <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>
      <div className="uc-grid-2">
        <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
          <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}` }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: 0 }}>Pending Actions</h3>
          </div>
          {[
            { label: "User reports awaiting review", count: data?.pendingReports ?? 0, color: "var(--danger-text)", bg: "var(--danger-bg)", page: "adminReports" },
            { label: "Flagged resource listings", count: data?.flaggedResources ?? 0, color: "var(--warning-text)", bg: "var(--warning-bg)", page: "adminResources" },
            { label: "Inactive or blocked accounts", count: data ? Math.max(0, data.totalUsers - data.activeUsers) : 0, color: "var(--brand-primary)", bg: "var(--brand-tint)", page: "adminUsers" },
          ].map((a, idx) => (
            <button
              key={a.label}
              onClick={() => onNavigate(a.page)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                width: "100%",
                padding: "14px 20px",
                background: "transparent",
                border: "none",
                borderTop: idx > 0 ? `1px solid ${C.border}` : "none",
                color: C.tx,
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
                textAlign: "left",
              }}
            >
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: a.color, flexShrink: 0 }} />
              <span style={{ flex: 1 }}>{a.label}</span>
              <span className="tabular-nums" style={{ background: a.bg, color: a.color, borderRadius: 6, padding: "2px 8px", fontSize: 12, fontWeight: 700 }}>
                {a.count}
              </span>
              <ChevronRight size={14} color={C.txM} />
            </button>
          ))}
        </div>

        <div style={cardStyle()}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: "0 0 16px" }}>Platform Stats</h3>
          {[
            { label: "Active Users", value: data ? `${data.activeUsers}` : "-", pct: 100, color: "#059669" },
            { label: "Resource Utilization", value: data ? `${data.totalResources} listed` : "-", pct: 100, color: "#3B5BDB" },
            { label: "Group Fill Rate", value: data ? `${data.totalGroups} groups` : "-", pct: 100, color: "#F06543" },
          ].map((s) => (
            <div key={s.label} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: C.txS, fontWeight: 500 }}>{s.label}</span>
                <span className="tabular-nums" style={{ fontSize: 13, fontWeight: 700, color: C.tx }}>{s.value}</span>
              </div>
              <div style={{ height: 6, background: "#E2E8F0", borderRadius: 3 }}>
                <div style={{ height: "100%", width: `${s.pct}%`, background: s.color, borderRadius: 3, transition: "width 0.6s ease" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  department?: string;
  status: string;
  createdAt: string;
}

export function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.get("/api/admin/users").then(setUsers).catch(console.error);
  }, []);

  const toggleBlock = async (id: string) => {
    try {
      await api.put(`/api/admin/users/${id}/block`);
      setUsers((us) => us.map((u) => (u.id === id ? { ...u, status: u.status === "blocked" ? "active" : "blocked" } : u)));
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = users.filter(
    (u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="pageAnim" style={{ padding: 28, maxWidth: 1120, margin: "0 auto" }}>
      <SectionHeader title="Manage Users" subtitle="Block, unblock, and monitor student accounts" />
      <div style={{ position: "relative", maxWidth: 400, marginBottom: 20 }}>
        <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
        <input style={{ ...inp, paddingLeft: 34 }} placeholder="Search users…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div style={cardStyle({ padding: 0, overflowX: "auto" })}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: C.base }}>
              {["User", "Department", "Status", "Joined", "Reports", "Actions"].map((h) => (
                <th
                  key={h}
                  style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: C.txM, textTransform: "uppercase", letterSpacing: "0.05em" }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} style={{ borderTop: `1px solid ${C.border}` }}>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Avatar name={u.name} size={32} />
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 700, color: C.tx, margin: 0 }}>{u.name}</p>
                      <p style={{ fontSize: 11, color: C.txM, margin: 0 }}>{u.email}</p>
                    </div>
                  </div>
                </td>
                <td style={{ padding: "12px 16px", fontSize: 13, color: C.txS }}>{u.department}</td>
                <td style={{ padding: "12px 16px" }}>
                  <StatusBadge status={u.status} />
                </td>
                <td className="tabular-nums" style={{ padding: "12px 16px", fontSize: 13, color: C.txM }}>
                  {new Date(u.createdAt).toLocaleDateString()}
                </td>
                <td style={{ padding: "12px 16px", color: C.txM, fontSize: 13 }}>-</td>
                <td style={{ padding: "12px 16px" }}>
                  <button
                    onClick={() => toggleBlock(u.id)}
                    style={{ ...(u.status === "blocked" ? btnG : btnD), padding: "6px 12px", fontSize: 12 }}
                  >
                    {u.status === "blocked" ? <><UserCheck size={13} /> Unblock</> : <><UserX size={13} /> Block</>}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface AdminResourceItem {
  id: string;
  title: string;
  status: string;
  ownerName: string;
  category: string;
  reportCount: number;
}

export function AdminResourcesPage() {
  const [res, setRes] = useState<AdminResourceItem[]>([]);

  useEffect(() => {
    api.get("/api/admin/resources").then(setRes).catch(console.error);
  }, []);

  const removeItem = async (id: string) => {
    try {
      await api.delete(`/api/admin/resources/${id}`);
      setRes((rs) => rs.filter((r) => r.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="pageAnim" style={{ padding: 28, maxWidth: 1120, margin: "0 auto" }}>
      <SectionHeader title="Resource Listings" subtitle="Moderate and manage platform resource listings" />
      <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
        {res.map((r, idx) => (
          <div
            key={r.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              padding: "16px 20px",
              borderTop: idx > 0 ? `1px solid ${C.border}` : "none",
              borderLeft: `3px solid ${r.reportCount > 0 ? "#DC2626" : "#059669"}`,
              flexWrap: "wrap",
            }}
          >
            <div>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                <p style={{ fontWeight: 700, color: C.tx, margin: 0 }}>{r.title}</p>
                <StatusBadge status={r.status} />
              </div>
              <p style={{ fontSize: 13, color: C.txM, margin: 0 }}>
                by {r.ownerName} · {r.category}
              </p>
              {r.reportCount > 0 && <p style={{ fontSize: 12, color: "#DC2626", fontWeight: 600, margin: "4px 0 0" }}>Reported {r.reportCount} times</p>}
            </div>
            <button onClick={() => removeItem(r.id)} style={btnD}>
              <Trash2 size={14} /> Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

interface AdminReportItem {
  id: string;
  type: string;
  status: string;
  description: string;
  reportedName: string;
  reporterName: string;
  createdAt: string;
}

export function AdminReportsPage() {
  const [reports, setReports] = useState<AdminReportItem[]>([]);

  useEffect(() => {
    api.get("/api/admin/reports").then(setReports).catch(console.error);
  }, []);

  const updateStatus = async (id: string, s: string) => {
    try {
      await api.put(`/api/admin/reports/${id}`, { status: s });
      setReports((rs) => rs.map((x) => (x.id === id ? { ...x, status: s } : x)));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="pageAnim" style={{ padding: 28, maxWidth: 1120, margin: "0 auto" }}>
      <SectionHeader title="Platform Reports" subtitle="Review and resolve user-submitted reports" />
      <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
        {reports.map((r, idx) => (
          <div
            key={r.id}
            style={{
              padding: "16px 20px",
              borderTop: idx > 0 ? `1px solid ${C.border}` : "none",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                  <Badge label={r.type} color="var(--brand-primary)" bg="var(--brand-tint)" />
                  <StatusBadge status={r.status} />
                </div>
                <p style={{ fontWeight: 600, color: C.tx, margin: "0 0 4px" }}>{r.description}</p>
                <p style={{ fontSize: 13, color: C.txM, margin: 0 }}>
                  Reported: <strong style={{ color: C.tx }}>{r.reportedName}</strong> · By: {r.reporterName} ·{" "}
                  {new Date(r.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            {r.status !== "resolved" && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {r.status === "pending" && (
                  <button onClick={() => updateStatus(r.id, "investigating")} style={btnS}>
                    <Activity size={14} /> Start Investigation
                  </button>
                )}
                <button onClick={() => updateStatus(r.id, "resolved")} style={btnG}>
                  <CheckCircle size={14} /> Mark Resolved
                </button>
                <button onClick={() => updateStatus(r.id, "escalated")} style={btnD}>
                  <Flag size={14} /> Escalate
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
