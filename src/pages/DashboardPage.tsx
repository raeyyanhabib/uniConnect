import { useEffect, useState } from "react";
import { BookOpen, Calendar, ChevronLeft, ChevronRight, Layers, MapPin, Megaphone, Package, Plus, Users } from "lucide-react";
import { api } from "../services/api";
import { C, btnP, btnS, cardStyle, inp } from "../styles/theme";
import type { User } from "../types";
import { Badge, EmptyState, FormField, Modal, StatCard, StatusBadge } from "../components/ui";

interface CampusNewsItem {
  id: string;
  title: string;
  societyName: string;
  type: "news" | "event";
  description: string;
  eventTimings: string;
  venue: string;
  status: string;
  submittedBy: string;
  createdAt: string;
}

const GUIDELINES = [
  "Keep resource handovers in public campus areas like the Library entrance or CS Block.",
  "Use official course codes when creating study groups so classmates can find your squad.",
  "Society presidents can submit campus events with verification proof for admin approval.",
  "Return borrowed books and lab gear on time to keep your campus lending rating high.",
];

export function DashboardPage({
  user,
  onNavigate,
}: {
  user?: User | null;
  onNavigate?: (page: string) => void;
}) {
  const [stats, setStats] = useState({ partners: 0, groups: 0, resources: 0, loans: 0 });
  const [newsEvents, setNewsEvents] = useState<CampusNewsItem[]>([]);
  const [mySubmissions, setMySubmissions] = useState<CampusNewsItem[]>([]);
  const [tipIndex, setTipIndex] = useState(0);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [form, setForm] = useState({
    title: "",
    societyName: "",
    type: "event",
    eventTimings: "",
    venue: "",
    description: "",
    proofNote: "",
  });
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadDashboard = () => {
    Promise.all([
      api.get("/api/users/dashboard"),
      api.get("/api/news-events"),
      api.get("/api/news-events/mine"),
    ])
      .then(([dash, feed, mine]) => {
        if (dash?.stats) setStats(dash.stats);
        if (Array.isArray(feed)) setNewsEvents(feed);
        if (Array.isArray(mine)) setMySubmissions(mine);
      })
      .catch(console.error);
  };

  useEffect(() => {
    loadDashboard();
    const poll = setInterval(loadDashboard, 5000);
    return () => clearInterval(poll);
  }, []);

  // Rotate campus guidelines strip unless user prefers reduced motion
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      setTipIndex((i) => (i + 1) % GUIDELINES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const submitEvent = async () => {
    setFeedback(null);
    try {
      const res = await api.post("/api/news-events", form);
      setShowSubmitModal(false);
      setForm({ title: "", societyName: "", type: "event", eventTimings: "", venue: "", description: "", proofNote: "" });
      setFeedback({ type: "ok", text: res.message || "Submitted for admin review." });
      loadDashboard();
    } catch (err: unknown) {
      setFeedback({ type: "err", text: err instanceof Error ? err.message : "Failed to submit event" });
    }
  };

  const quickActions = [
    { label: "Find Study Partners", desc: "Connect with classmates in your courses", page: "studyPartners", icon: Users },
    { label: "Browse Study Groups", desc: "Join or create a course study group", page: "studyGroups", icon: Layers },
    { label: "Lend or Borrow Resources", desc: "Share textbooks, notes, and lab gear", page: "resources", icon: Package },
    { label: "Campus Lost and Found", desc: "Report or claim misplaced items", page: "lostFound", icon: MapPin },
  ];

  return (
    <div className="pageAnim" style={{ padding: 28, maxWidth: 1120, margin: "0 auto" }}>
      {showSubmitModal && (
        <Modal title="Submit Society Event or News" onClose={() => setShowSubmitModal(false)} width={540}>
          <FormField label="Event or News Title">
            <input
              style={inp}
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Fall Tech Hackathon Registration"
            />
          </FormField>
          <div className="uc-grid-2">
            <FormField label="Society Name">
              <input
                style={inp}
                value={form.societyName}
                onChange={(e) => setForm((f) => ({ ...f, societyName: e.target.value }))}
                placeholder="e.g. ACM FAST Lahore"
              />
            </FormField>
            <FormField label="Type">
              <select
                style={inp}
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
              >
                <option value="event">Society Event</option>
                <option value="news">University News</option>
              </select>
            </FormField>
          </div>
          <div className="uc-grid-2">
            <FormField label="Date & Timings">
              <input
                style={inp}
                value={form.eventTimings}
                onChange={(e) => setForm((f) => ({ ...f, eventTimings: e.target.value }))}
                placeholder="e.g. Friday, 2:30 PM - 4:30 PM"
              />
            </FormField>
            <FormField label="Venue">
              <input
                style={inp}
                value={form.venue}
                onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))}
                placeholder="e.g. CS Auditorium"
              />
            </FormField>
          </div>
          <FormField label="Details">
            <textarea
              style={{ ...inp, height: 76, resize: "vertical" }}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe the event, speakers, or announcement..."
            />
          </FormField>
          <FormField label="Society President Verification Proof (required for review)">
            <textarea
              style={{ ...inp, height: 64, resize: "vertical" }}
              value={form.proofNote}
              onChange={(e) => setForm((f) => ({ ...f, proofNote: e.target.value }))}
              placeholder="Include your society role, faculty advisor name, or office memo reference"
            />
          </FormField>
          {feedback?.type === "err" && (
            <div style={{ marginBottom: 12, padding: "8px 12px", borderRadius: 6, background: C.dangerBg, color: C.dangerText, fontSize: 13 }}>
              {feedback.text}
            </div>
          )}
          <button onClick={submitEvent} style={{ ...btnP, width: "100%", justifyContent: "center" }}>
            <Plus size={15} /> Submit for Admin Verification
          </button>
        </Modal>
      )}

      {/* Rotating compact campus guidelines strip */}
      <div
        style={{
          background: C.surface,
          border: `1px solid ${C.border}`,
          borderRadius: 8,
          padding: "8px 14px",
          marginBottom: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <p style={{ margin: 0, fontSize: 13, color: C.txM, flex: 1 }}>
          <strong style={{ color: C.tx }}>Campus tip:</strong> {GUIDELINES[tipIndex]}
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
          <button
            onClick={() => setTipIndex((i) => (i - 1 + GUIDELINES.length) % GUIDELINES.length)}
            aria-label="Previous guideline"
            style={{ background: "none", border: `1px solid ${C.border}`, borderRadius: 6, color: C.txM, cursor: "pointer", padding: 4, display: "flex" }}
          >
            <ChevronLeft size={14} />
          </button>
          <button
            onClick={() => setTipIndex((i) => (i + 1) % GUIDELINES.length)}
            aria-label="Next guideline"
            style={{ background: "none", border: `1px solid ${C.border}`, borderRadius: 6, color: C.txM, cursor: "pointer", padding: 4, display: "flex" }}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Clean welcome header without left stripe */}
      <div
        style={{
          ...cardStyle({ padding: "22px 24px", marginBottom: 20 }),
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: C.tx, margin: 0, letterSpacing: "-0.02em" }}>
            Welcome back, {user?.name?.split(" ")[0] || "Student"}
          </h2>
          <p style={{ color: C.txM, fontSize: 14, margin: "4px 0 0" }}>
            {user?.department || "Campus"}
            {user?.username ? ` (@${user.username})` : ""}
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button onClick={() => setShowSubmitModal(true)} style={btnS}>
            <Megaphone size={15} /> Post Society Event
          </button>
          <button onClick={() => onNavigate?.("resources")} style={btnP}>
            <Package size={15} /> Browse Resources
          </button>
        </div>
      </div>

      {feedback?.type === "ok" && (
        <div
          style={{
            marginBottom: 16,
            padding: "10px 14px",
            borderRadius: 6,
            fontSize: 13,
            fontWeight: 600,
            background: C.successBg,
            color: C.successText,
            border: `1px solid ${C.successBorder}`,
          }}
        >
          {feedback.text}
        </div>
      )}

      <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
        <StatCard label="Study Partners" value={stats.partners} icon={Users} color="#3B5BDB" sub="Connected peers" />
        <StatCard label="Active Groups" value={stats.groups} icon={Layers} color="#3B5BDB" sub="Enrolled groups" />
        <StatCard label="My Resources" value={stats.resources} icon={Package} color="#059669" sub="Listed items" />
        <StatCard label="Active Loans" value={stats.loans} icon={BookOpen} color="#D97706" sub="Currently borrowed" />
      </div>

      <div className="uc-split">
        {/* Synced University News & Society Events */}
        <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
          <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: 0 }}>University News & Society Events</h3>
            <span className="tabular-nums" style={{ fontSize: 12, color: C.txM }}>{newsEvents.length} published</span>
          </div>
          {newsEvents.length === 0 ? (
            <EmptyState icon={Calendar} title="No campus announcements yet" subtitle="Verified university news and society events appear here." />
          ) : (
            <div>
              {newsEvents.map((item, idx) => (
                <div key={item.id} style={{ padding: "16px 20px", borderTop: idx > 0 ? `1px solid ${C.border}` : "none" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 6 }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: C.tx, margin: 0 }}>{item.title}</p>
                    <Badge
                      label={item.type === "news" ? "News" : "Event"}
                      color={item.type === "news" ? "var(--brand-primary)" : "var(--success-text)"}
                      bg={item.type === "news" ? "var(--brand-tint)" : "var(--success-bg)"}
                    />
                  </div>
                  <p style={{ fontSize: 12, fontWeight: 600, color: C.brand, margin: "0 0 6px" }}>{item.societyName}</p>
                  <p style={{ fontSize: 13, color: C.txS, margin: "0 0 8px", lineHeight: 1.5 }}>{item.description}</p>
                  {(item.eventTimings || item.venue) && (
                    <p style={{ fontSize: 12, color: C.txM, margin: 0 }}>
                      {[item.eventTimings, item.venue].filter(Boolean).join(" at ")}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {mySubmissions.length > 0 && (
            <div style={{ padding: "14px 20px", borderTop: `1px solid ${C.border}`, background: C.base }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: C.tx, margin: "0 0 8px" }}>Your Society Submissions</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {mySubmissions.map((sub) => (
                  <div key={sub.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 12, color: C.txS }}>{sub.title}</span>
                    <StatusBadge status={sub.status === "published" ? "approved" : sub.status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Quick Actions List */}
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
                    transition: "background-color 150ms ease",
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
      </div>
    </div>
  );
}
