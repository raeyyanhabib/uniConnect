import { useEffect, useState } from "react";
import { Activity, CheckCircle, ChevronRight, Flag, Layers, Package, Search, Trash2, UserCheck, UserX, Users } from "lucide-react";
import { api } from "../services/api";
import { C, btnD, btnG, btnS, cardStyle, inp } from "../styles/theme";
import type { User } from "../types";
import { Avatar, Badge, SectionHeader, StatCard, StatusBadge } from "../components/ui";

interface AdminDashboardData {
  totalUsers: number;
  activeUsers: number;
  activeLoans: number;
  overdueLoans: number;
  totalGroups: number;
  totalResources: number;
  pendingReports: number;
  lostItems: number;
}

export function AdminDashboardPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [data, setData] = useState<AdminDashboardData | null>(null);

  useEffect(() => {
    api.get("/api/admin/dashboard").then(setData).catch(console.error);
  }, []);

  const stats = [
    { label: "Total Users", value: data ? data.totalUsers : "-", icon: Users, color: C.cyan, sub: `${data ? data.activeUsers : "-"} active` },
    { label: "Active Loans", value: data ? data.activeLoans : "-", icon: Package, color: C.amber, sub: `${data ? data.overdueLoans : "-"} overdue` },
    { label: "Study Groups", value: data ? data.totalGroups : "-", icon: Layers, color: C.purple, sub: `${data ? data.totalResources : "-"} listings` },
    { label: "Pending Reports", value: data ? data.pendingReports : "-", icon: Flag, color: C.red, sub: `${data ? data.lostItems : "-"} lost items` },
  ];

  return (
    <div className="pageAnim" style={{ padding: 28 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: C.tx, margin: 0 }}>Admin Dashboard</h1>
        <p style={{ color: C.txM, fontSize: 14, marginTop: 4 }}>Platform health & management overview</p>
      </div>
      <div style={{ display: "flex", gap: 16, marginBottom: 28, flexWrap: "wrap" }}>
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={cardStyle()}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: "0 0 16px" }}>Pending Actions</h3>
          {[
            { label: "User reports awaiting review", count: 3, color: C.red, page: "adminReports" },
            { label: "Flagged resource listings", count: 2, color: C.amber, page: "adminResources" },
            { label: "Blocked user appeals", count: 1, color: C.purple, page: "adminUsers" },
          ].map((a) => (
            <button
              key={a.label}
              onClick={() => onNavigate(a.page)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                width: "100%",
                padding: "11px 14px",
                background: C.surface,
                border: `1px solid ${C.border}`,
                borderRadius: 8,
                color: C.txS,
                cursor: "pointer",
                fontSize: 13,
                marginBottom: 8,
                textAlign: "left",
              }}
            >
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: a.color, flexShrink: 0 }} />
              <span style={{ flex: 1 }}>{a.label}</span>
              <span style={{ background: `${a.color}22`, color: a.color, borderRadius: 20, padding: "2px 8px", fontSize: 12, fontWeight: 700 }}>
                {a.count}
              </span>
              <ChevronRight size={14} color={C.txM} />
            </button>
          ))}
        </div>

        <div style={cardStyle()}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: "0 0 16px" }}>Platform Stats</h3>
          {[
            { label: "Active Users", value: data ? `${data.activeUsers}` : "-", pct: 100, color: C.green },
            { label: "Resource Utilization", value: data ? `${data.totalResources} listed` : "-", pct: 100, color: C.amber },
            { label: "Group Fill Rate", value: data ? `${data.totalGroups} groups` : "-", pct: 100, color: C.purple },
          ].map((s) => (
            <div key={s.label} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: C.txS }}>{s.label}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.tx }}>{s.value}</span>
              </div>
              <div style={{ height: 6, background: C.border, borderRadius: 3 }}>
                <div style={{ height: "100%", width: `${s.pct}%`, background: s.color, borderRadius: 3, transition: "width 1s ease" }} />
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

export function AdminUsersPage({ user: _user }: { user?: User | null }) {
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
    <div className="pageAnim" style={{ padding: 28 }}>
      <SectionHeader title="Manage Users" subtitle="Block, unblock, and monitor student accounts" />
      <div style={{ position: "relative", maxWidth: 400, marginBottom: 20 }}>
        <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
        <input style={{ ...inp, paddingLeft: 34 }} placeholder="Search users…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: C.surface }}>
              {["User", "Department", "Status", "Joined", "Reports", "Actions"].map((h) => (
                <th
                  key={h}
                  style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: C.txM, textTransform: "uppercase", letterSpacing: 0.8 }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((u, i) => (
              <tr key={u.id} style={{ borderTop: `1px solid ${C.border}`, background: i % 2 === 0 ? C.card : "transparent" }}>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Avatar name={u.name} size={32} />
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: C.tx, margin: 0 }}>{u.name}</p>
                      <p style={{ fontSize: 11, color: C.txM, margin: 0 }}>{u.email}</p>
                    </div>
                  </div>
                </td>
                <td style={{ padding: "12px 16px", fontSize: 13, color: C.txS }}>{u.department}</td>
                <td style={{ padding: "12px 16px" }}>
                  <StatusBadge status={u.status} />
                </td>
                <td style={{ padding: "12px 16px", fontSize: 13, color: C.txM }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ color: C.txM, fontSize: 13 }}>-</span>
                </td>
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

export function AdminResourcesPage({ user: _user }: { user?: User | null }) {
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
    <div className="pageAnim" style={{ padding: 28 }}>
      <SectionHeader title="Resource Listings" subtitle="Moderate and manage platform resource listings" />
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {res.map((r) => (
          <div key={r.id} style={{ ...cardStyle(), borderLeft: `3px solid ${r.reportCount > 0 ? C.red : C.green}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                  <p style={{ fontWeight: 700, color: C.tx, margin: 0 }}>{r.title}</p>
                  <StatusBadge status={r.status} />
                </div>
                <p style={{ fontSize: 13, color: C.txS, margin: 0 }}>
                  by {r.ownerName} · {r.category}
                </p>
                {r.reportCount > 0 && <p style={{ fontSize: 12, color: C.red, margin: "6px 0 0" }}>⚑ Reported {r.reportCount} times</p>}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => removeItem(r.id)} style={btnD}>
                  <Trash2 size={14} /> Remove
                </button>
              </div>
            </div>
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

export function AdminReportsPage({ user: _user }: { user?: User | null }) {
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
    <div className="pageAnim" style={{ padding: 28 }}>
      <SectionHeader title="Platform Reports" subtitle="Review and resolve user-submitted reports" />
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {reports.map((r) => (
          <div key={r.id} style={cardStyle()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                  <Badge label={r.type} color={C.cyan} />
                  <StatusBadge status={r.status} />
                </div>
                <p style={{ fontWeight: 600, color: C.tx, margin: "0 0 4px" }}>{r.description}</p>
                <p style={{ fontSize: 13, color: C.txS, margin: 0 }}>
                  Reported: <strong>{r.reportedName}</strong> · By: {r.reporterName} · {new Date(r.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            {r.status !== "resolved" && (
              <div style={{ display: "flex", gap: 8 }}>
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
