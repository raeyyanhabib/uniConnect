import { useEffect, useState } from "react";
import { Activity, Check, CheckCircle, ChevronRight, Flag, Layers, Megaphone, Package, Search, Trash2, UserCheck, UserX, Users, X } from "lucide-react";
import { api } from "../services/api";
import { C, btnD, btnG, btnP, btnS, cardStyle, inp } from "../styles/theme";
import { Avatar, Badge, EmptyState, FormField, SectionHeader, StatCard, StatusBadge } from "../components/ui";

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
    { label: "Total Users", value: data ? data.totalUsers : "-", icon: Users, color: "var(--brand-primary)", sub: `${data ? data.activeUsers : "-"} active` },
    { label: "Active Loans", value: data ? data.activeLoans : "-", icon: Package, color: "var(--warning-text)", sub: `${data ? data.overdueLoans : "-"} overdue` },
    { label: "Study Groups", value: data ? data.totalGroups : "-", icon: Layers, color: "var(--brand-primary)", sub: `${data ? data.totalResources : "-"} listings` },
    { label: "Pending Reports", value: data ? data.pendingReports : "-", icon: Flag, color: "var(--danger-text)", sub: `${data ? data.lostItems : "-"} lost items` },
  ];

  return (
    <div className="pageAnim uc-page">
      <SectionHeader title="Admin Dashboard" subtitle="Platform health and moderation overview" />
      <div className="uc-stat-grid" style={{ marginBottom: 24 }}>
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
            { label: "Society events awaiting verification", count: "Review", color: "var(--brand-primary)", bg: "var(--brand-tint)", page: "adminNewsEvents" },
            { label: "User reports awaiting review", count: data?.pendingReports ?? 0, color: "var(--danger-text)", bg: "var(--danger-bg)", page: "adminReports" },
            { label: "Flagged resource listings", count: data?.flaggedResources ?? 0, color: "var(--warning-text)", bg: "var(--warning-bg)", page: "adminResources" },
            { label: "Inactive or blocked accounts", count: data ? Math.max(0, data.totalUsers - data.activeUsers) : 0, color: "var(--brand-primary)", bg: "var(--brand-tint)", page: "adminUsers" },
          ].map((a, idx) => (
            <button
              key={a.label}
              type="button"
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
              <span style={{ flex: 1 }}>{a.label}</span>
              <span className="tabular-nums" style={{ background: a.bg, color: a.color, borderRadius: "var(--radius-sm)", padding: "2px 8px", fontSize: 12, fontWeight: 700 }}>
                {a.count}
              </span>
              <ChevronRight size={14} color={C.txM} aria-hidden="true" />
            </button>
          ))}
        </div>

        <div style={cardStyle()}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: "0 0 16px" }}>Platform Stats</h3>
          {[
            { label: "Active Users", value: data ? `${data.activeUsers}` : "-", pct: 100, color: "var(--success-text)" },
            { label: "Resource Utilization", value: data ? `${data.totalResources} listed` : "-", pct: 100, color: "var(--brand-primary)" },
            { label: "Group Fill Rate", value: data ? `${data.totalGroups} groups` : "-", pct: 100, color: "var(--accent-cta)" },
          ].map((s) => (
            <div key={s.label} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: C.txS, fontWeight: 500 }}>{s.label}</span>
                <span className="tabular-nums" style={{ fontSize: 13, fontWeight: 700, color: C.tx }}>{s.value}</span>
              </div>
              <div style={{ height: 6, background: C.border, borderRadius: 3, overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: "100%",
                    transform: `scaleX(${s.pct / 100})`,
                    transformOrigin: "left",
                    background: s.color,
                    borderRadius: 3,
                    transition: "transform 220ms ease",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface PendingNewsEvent {
  id: string;
  title: string;
  societyName: string;
  type: "news" | "event";
  description: string;
  eventTimings: string;
  venue: string;
  proofNote: string;
  submittedBy: string;
  createdAt: string;
}

export function AdminNewsEventsPage() {
  const [pending, setPending] = useState<PendingNewsEvent[]>([]);
  const [published, setPublished] = useState<PendingNewsEvent[]>([]);
  const [form, setForm] = useState({
    title: "",
    societyName: "",
    type: "news",
    eventTimings: "",
    venue: "",
    description: "",
  });
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadAll = () => {
    Promise.all([api.get("/api/news-events/pending"), api.get("/api/news-events")])
      .then(([pendRes, pubRes]) => {
        setPending(pendRes);
        setPublished(pubRes);
      })
      .catch(console.error);
  };

  useEffect(() => {
    loadAll();
  }, []);

  // Admin directly publishes official election results or university news across all dashboards
  const publishOfficial = async () => {
    setFeedback(null);
    try {
      await api.post("/api/news-events", form);
      setForm({ title: "", societyName: "", type: "news", eventTimings: "", venue: "", description: "" });
      setFeedback({ type: "ok", text: "Published across all student dashboards." });
      loadAll();
    } catch (err: unknown) {
      setFeedback({ type: "err", text: err instanceof Error ? err.message : "Failed to publish" });
    }
  };

  // Review a society president submission (approve publishes globally, reject notifies submitter)
  const reviewItem = async (id: string, action: "approve" | "reject") => {
    setFeedback(null);
    try {
      await api.put(`/api/news-events/${id}/review`, { action });
      setPending((items) => items.filter((i) => i.id !== id));
      setFeedback({
        type: "ok",
        text: action === "approve" ? "Event approved and published to student dashboards." : "Submission rejected.",
      });
      loadAll();
    } catch (err: unknown) {
      setFeedback({ type: "err", text: err instanceof Error ? err.message : "Review failed" });
    }
  };

  return (
    <div className="pageAnim uc-page">
      <SectionHeader
        title="University News & Society Events"
        subtitle="Publish official announcements or verify society president event submissions"
      />

      {feedback && (
        <div
          role={feedback.type === "err" ? "alert" : "status"}
          style={{
            marginBottom: 16,
            padding: "10px 14px",
            borderRadius: "var(--radius-sm)",
            fontSize: 13,
            fontWeight: 600,
            background: feedback.type === "ok" ? C.successBg : C.dangerBg,
            color: feedback.type === "ok" ? C.successText : C.dangerText,
            border: `1px solid ${feedback.type === "ok" ? C.successBorder : C.dangerBorder}`,
          }}
        >
          {feedback.text}
        </div>
      )}

      <div className="uc-split">
        {/* Publish Official News / Election Announcement */}
        <div style={cardStyle()}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: C.tx, margin: "0 0 16px" }}>
            Publish Official News or Society Election
          </h3>
          <FormField label="Headline" htmlFor="admin-news-title">
            <input
              id="admin-news-title"
              style={inp}
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. IEEE Society President Elected"
            />
          </FormField>
          <div className="uc-grid-2">
            <FormField label="Society or Office Name" htmlFor="admin-news-society">
              <input
                id="admin-news-society"
                style={inp}
                value={form.societyName}
                onChange={(e) => setForm((f) => ({ ...f, societyName: e.target.value }))}
                placeholder="e.g. Student Affairs"
              />
            </FormField>
            <FormField label="Category" htmlFor="admin-news-type">
              <select
                id="admin-news-type"
                style={inp}
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
              >
                <option value="news">Official News</option>
                <option value="event">University Event</option>
              </select>
            </FormField>
          </div>
          <div className="uc-grid-2">
            <FormField label="Timings (optional)" htmlFor="admin-news-timings">
              <input
                id="admin-news-timings"
                style={inp}
                value={form.eventTimings}
                onChange={(e) => setForm((f) => ({ ...f, eventTimings: e.target.value }))}
                placeholder="e.g. Effective Dec 20, 2026"
              />
            </FormField>
            <FormField label="Venue (optional)" htmlFor="admin-news-venue">
              <input
                id="admin-news-venue"
                style={inp}
                value={form.venue}
                onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))}
                placeholder="e.g. Main Auditorium"
              />
            </FormField>
          </div>
          <FormField label="Announcement Details" htmlFor="admin-news-desc">
            <textarea
              id="admin-news-desc"
              style={{ ...inp, height: 80, resize: "vertical" }}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Share elected president name, timings, and venue details..."
            />
          </FormField>
          <button type="button" onClick={publishOfficial} style={{ ...btnP, width: "100%", justifyContent: "center" }}>
            <Megaphone size={15} aria-hidden="true" /> Publish to All Dashboards
          </button>
        </div>

        {/* Pending Proof Verification Queue */}
        <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
          <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: 0 }}>Pending President Verification</h3>
            <span className="tabular-nums" style={{ fontSize: 12, color: C.txM }}>{pending.length} awaiting review</span>
          </div>
          {pending.length === 0 ? (
            <EmptyState icon={CheckCircle} title="No pending submissions" subtitle="All society submissions have been reviewed." />
          ) : (
            pending.map((item, idx) => (
              <div key={item.id} style={{ padding: "16px 20px", borderTop: idx > 0 ? `1px solid ${C.border}` : "none" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 6 }}>
                  <p style={{ fontWeight: 700, fontSize: 14, color: C.tx, margin: 0 }}>{item.title}</p>
                  <StatusBadge status="pending" />
                </div>
                <p style={{ fontSize: 12, fontWeight: 600, color: C.brand, margin: "0 0 6px" }}>
                  {item.societyName} (submitted by {item.submittedBy})
                </p>
                <p className="uc-quote" style={{ fontSize: 13, color: C.txS, margin: "0 0 8px", lineHeight: 1.5 }}>{item.description}</p>
                {(item.eventTimings || item.venue) && (
                  <p style={{ fontSize: 12, color: C.txM, margin: "0 0 8px" }}>
                    Scheduled: {[item.eventTimings, item.venue].filter(Boolean).join(" at ")}
                  </p>
                )}
                <p style={{ padding: "8px 12px", background: C.brandTint, borderLeft: `2px solid ${C.brand}`, fontSize: 12, color: C.tx, margin: "0 0 12px" }}>
                  <strong>Verification proof (action needed):</strong> {item.proofNote}
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button type="button" onClick={() => reviewItem(item.id, "approve")} style={btnG}>
                    <Check size={14} aria-hidden="true" /> Approve & Publish
                  </button>
                  <button type="button" onClick={() => reviewItem(item.id, "reject")} style={btnD}>
                    <X size={14} aria-hidden="true" /> Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {published.length > 0 && (
        <div style={{ ...cardStyle({ padding: 0, overflow: "hidden", marginTop: 20 }) }}>
          <div style={{ padding: "14px 20px", borderBottom: `1px solid ${C.border}` }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: 0 }}>Published Feed ({published.length})</h3>
          </div>
          {published.map((item, idx) => (
            <div key={item.id} style={{ padding: "12px 20px", borderTop: idx > 0 ? `1px solid ${C.border}` : "none", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: C.tx }}>{item.title}</p>
                <p style={{ margin: "2px 0 0", fontSize: 12, color: C.txM }}>{item.societyName}</p>
              </div>
              <StatusBadge status="approved" />
            </div>
          ))}
        </div>
      )}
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
    <div className="pageAnim uc-page">
      <SectionHeader title="Manage Users" subtitle="Block, unblock, and monitor student accounts" />
      <div style={{ position: "relative", maxWidth: 400, marginBottom: 20 }}>
        <Search size={15} aria-hidden="true" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
        <input aria-label="Search users" style={{ ...inp, paddingLeft: 34 }} placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
        <div tabIndex={0} role="region" aria-labelledby="admin-users-caption" className="uc-table-wrap">
          <table className="uc-table">
            <caption id="admin-users-caption" className="visually-hidden">
              Campus user directory and moderation status
            </caption>
            <thead>
              <tr style={{ background: C.base }}>
                {["User", "Department", "Status", "Joined", "Reports", "Actions"].map((h) => (
                  <th
                    key={h}
                    scope="col"
                    style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 700, color: C.txM }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} style={{ borderTop: `1px solid ${C.border}` }}>
                  <td data-label="User" style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Avatar name={u.name} size={32} />
                      <div style={{ textAlign: "left" }}>
                        <p style={{ fontSize: 13, fontWeight: 700, color: C.tx, margin: 0 }}>{u.name}</p>
                        <p className="code-id" style={{ fontSize: 12, color: C.txM, margin: 0 }}>{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td data-label="Department" style={{ padding: "12px 16px", fontSize: 13, color: C.txS }}>{u.department}</td>
                  <td data-label="Status" style={{ padding: "12px 16px" }}>
                    <StatusBadge status={u.status} />
                  </td>
                  <td data-label="Joined" className="tabular-nums" style={{ padding: "12px 16px", fontSize: 13, color: C.txM }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td data-label="Reports" className="tabular-nums" style={{ padding: "12px 16px", color: C.txM, fontSize: 13 }}>0</td>
                  <td data-label="Actions" style={{ padding: "12px 16px" }}>
                    <button
                      type="button"
                      onClick={() => toggleBlock(u.id)}
                      style={{ ...(u.status === "blocked" ? btnG : btnD), padding: "6px 12px", fontSize: 12 }}
                    >
                      {u.status === "blocked" ? <><UserCheck size={13} aria-hidden="true" /> Unblock</> : <><UserX size={13} aria-hidden="true" /> Block</>}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
    <div className="pageAnim uc-page">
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
              flexWrap: "wrap",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                <p style={{ fontWeight: 700, color: C.tx, margin: 0 }}>{r.title}</p>
                <StatusBadge status={r.status} />
              </div>
              <p style={{ fontSize: 13, color: C.txM, margin: 0 }}>
                Listed by {r.ownerName} ({r.category})
              </p>
              {r.reportCount > 0 && <p style={{ fontSize: 12, color: C.dangerText, fontWeight: 600, margin: "4px 0 0" }}>Flagged {r.reportCount} times — review required</p>}
            </div>
            <button type="button" onClick={() => removeItem(r.id)} style={btnD}>
              <Trash2 size={14} aria-hidden="true" /> Remove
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
    <div className="pageAnim uc-page">
      <SectionHeader title="Platform Reports" subtitle="Review and resolve user-submitted reports" />
      <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
        {reports.length === 0 ? (
          <EmptyState icon={Flag} title="No open reports" subtitle="Submitted user and resource reports will appear here." />
        ) : (
          reports.map((r, idx) => (
            <div
              key={r.id}
              style={{
                padding: "16px 20px",
                borderTop: idx > 0 ? `1px solid ${C.border}` : "none",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                    <Badge label={r.type} color="var(--brand-primary)" bg="var(--brand-tint)" />
                    <StatusBadge status={r.status} />
                  </div>
                  <p style={{ fontWeight: 600, color: C.tx, margin: "0 0 4px" }}>{r.description}</p>
                  <p style={{ fontSize: 13, color: C.txM, margin: 0 }}>
                    Reported: <strong style={{ color: C.tx }}>{r.reportedName}</strong>, submitted by {r.reporterName} on{" "}
                    {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {r.status !== "resolved" && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {r.status === "pending" && (
                    <button type="button" onClick={() => updateStatus(r.id, "investigating")} style={btnS}>
                      <Activity size={14} aria-hidden="true" /> Start Investigation
                    </button>
                  )}
                  <button type="button" onClick={() => updateStatus(r.id, "resolved")} style={btnG}>
                    <CheckCircle size={14} aria-hidden="true" /> Mark Resolved
                  </button>
                  <button type="button" onClick={() => updateStatus(r.id, "escalated")} style={btnD}>
                    <Flag size={14} aria-hidden="true" /> Escalate
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
