import { useEffect, useState } from "react";
import { BookOpen, Calendar, ChevronLeft, ChevronRight, Layers, Megaphone, Package, Plus, Users } from "lucide-react";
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

type CardPosition = "center" | "left" | "right" | "hidden-left" | "hidden-right";

function getCardPosition(index: number, activeIndex: number, total: number): CardPosition {
  if (total <= 1) return "center";
  if (total === 2) return index === activeIndex ? "center" : "right";
  const offset = (index - activeIndex + total) % total;
  if (offset === 0) return "center";
  if (offset === 1) return "right";
  if (offset === total - 1) return "left";
  return offset <= Math.floor(total / 2) ? "hidden-right" : "hidden-left";
}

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
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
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

  const totalSlides = newsEvents.length;
  const safeIndex = totalSlides > 0 ? activeIndex % totalSlides : 0;

  // Auto-rotate news cards unless hovered, focused, or user prefers reduced motion
  useEffect(() => {
    if (totalSlides <= 1 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, 5000);
    return () => clearInterval(timer);
  }, [totalSlides, paused]);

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

  return (
    <div className="pageAnim uc-dashboard-page">
      {showSubmitModal && (
        <Modal title="Submit Society Event or News" onClose={() => setShowSubmitModal(false)} width={540}>
          <FormField label="Event or News Title" htmlFor="society-title">
            <input
              id="society-title"
              style={inp}
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Fall Tech Hackathon Registration"
            />
          </FormField>
          <div className="uc-grid-2">
            <FormField label="Society Name" htmlFor="society-name">
              <input
                id="society-name"
                style={inp}
                value={form.societyName}
                onChange={(e) => setForm((f) => ({ ...f, societyName: e.target.value }))}
                placeholder="e.g. ACM FAST Lahore"
              />
            </FormField>
            <FormField label="Type" htmlFor="society-type">
              <select
                id="society-type"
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
            <FormField label="Date & Timings" htmlFor="society-timings">
              <input
                id="society-timings"
                style={inp}
                value={form.eventTimings}
                onChange={(e) => setForm((f) => ({ ...f, eventTimings: e.target.value }))}
                placeholder="e.g. Friday, 2:30 PM - 4:30 PM"
              />
            </FormField>
            <FormField label="Venue" htmlFor="society-venue">
              <input
                id="society-venue"
                style={inp}
                value={form.venue}
                onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))}
                placeholder="e.g. CS Auditorium"
              />
            </FormField>
          </div>
          <FormField label="Details" htmlFor="society-desc">
            <textarea
              id="society-desc"
              style={{ ...inp, height: 76, resize: "vertical" }}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe the event, speakers, or announcement..."
            />
          </FormField>
          <FormField label="Society President Verification Proof (required for review)" htmlFor="society-proof">
            <textarea
              id="society-proof"
              style={{ ...inp, height: 64, resize: "vertical" }}
              value={form.proofNote}
              onChange={(e) => setForm((f) => ({ ...f, proofNote: e.target.value }))}
              placeholder="Include your society role, faculty advisor name, or office memo reference"
            />
          </FormField>
          {feedback?.type === "err" && (
            <div role="alert" style={{ marginBottom: 12, padding: "8px 12px", borderRadius: "var(--radius-sm)", background: C.dangerBg, color: C.dangerText, fontSize: 13 }}>
              {feedback.text}
            </div>
          )}
          <button type="button" onClick={submitEvent} style={{ ...btnP, width: "100%", justifyContent: "center" }}>
            <Plus size={15} aria-hidden="true" /> Submit for Admin Verification
          </button>
        </Modal>
      )}

      {/* Compact welcome summary header */}
      <div
        style={{
          ...cardStyle({ padding: "14px 20px", marginBottom: 14 }),
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: 0, letterSpacing: "-0.02em" }}>
            Welcome back, {user?.name?.split(" ")[0] || "Student"}
          </h2>
          <p style={{ color: C.txM, fontSize: 13, margin: "2px 0 0" }}>
            {user?.department || "Campus"}
            {user?.username && (
              <>
                {" "}
                (<span className="code-id">@{user.username}</span>)
              </>
            )}
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button type="button" onClick={() => setShowSubmitModal(true)} style={btnS}>
            <Megaphone size={15} aria-hidden="true" /> Post Society Event
          </button>
          <button type="button" onClick={() => onNavigate?.("resources")} style={btnP}>
            <Package size={15} aria-hidden="true" /> Browse Resources
          </button>
        </div>
      </div>

      {feedback?.type === "ok" && (
        <div
          role="status"
          style={{
            marginBottom: 12,
            padding: "8px 14px",
            borderRadius: "var(--radius-sm)",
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

      <div className="uc-stat-grid" style={{ marginBottom: 16 }}>
        <StatCard label="Study Partners" value={stats.partners} icon={Users} color="var(--brand-primary)" sub="Connected peers" />
        <StatCard label="Active Groups" value={stats.groups} icon={Layers} color="var(--brand-primary)" sub="Enrolled groups" />
        <StatCard label="My Resources" value={stats.resources} icon={Package} color="var(--success-text)" sub="Listed items" />
        <StatCard label="Active Loans" value={stats.loans} icon={BookOpen} color="var(--warning-text)" sub="Currently borrowed" />
      </div>

      {/* Rotating 3-Card University News & Society Events Carousel */}
      <section
        aria-roledescription="carousel"
        aria-label="University News and Society Events"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: C.tx, margin: 0 }}>
              University News & Society Events
            </h3>
            {totalSlides > 0 && (
              <span className="tabular-nums" style={{ fontSize: 12, color: C.txM }}>
                {safeIndex + 1} / {totalSlides}
              </span>
            )}
          </div>
          {totalSlides > 1 && (
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <button
                type="button"
                aria-label="Previous news card"
                onClick={() => setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides)}
                style={{
                  background: C.surface,
                  border: `1px solid ${C.border}`,
                  borderRadius: "var(--radius-sm)",
                  color: C.txS,
                  cursor: "pointer",
                  minWidth: 34,
                  minHeight: 34,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next news card"
                onClick={() => setActiveIndex((prev) => (prev + 1) % totalSlides)}
                style={{
                  background: C.surface,
                  border: `1px solid ${C.border}`,
                  borderRadius: "var(--radius-sm)",
                  color: C.txS,
                  cursor: "pointer",
                  minWidth: 34,
                  minHeight: 34,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {totalSlides === 0 ? (
          <EmptyState icon={Calendar} title="No campus announcements yet" subtitle="Verified university news and society events appear here." />
        ) : (
          <div className="uc-news-stage">
            {newsEvents.map((item, idx) => {
              const pos = getCardPosition(idx, safeIndex, totalSlides);
              const isCenter = pos === "center";
              const isSide = pos === "left" || pos === "right";
              return (
                <article
                  key={item.id}
                  aria-hidden={!isCenter}
                  onClick={isSide ? () => setActiveIndex(idx) : undefined}
                  className={`uc-news-card uc-news-card-${pos}`}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 8 }}>
                      <h4 style={{ fontSize: 16, fontWeight: 700, color: C.tx, margin: 0, lineHeight: 1.3 }}>
                        {item.title}
                      </h4>
                      <Badge
                        label={item.type === "news" ? "News" : "Event"}
                        color={item.type === "news" ? "var(--brand-primary)" : "var(--success-text)"}
                        bg={item.type === "news" ? "var(--brand-tint)" : "var(--success-bg)"}
                      />
                    </div>
                    <p style={{ fontSize: 13, fontWeight: 600, color: C.brand, margin: "0 0 10px" }}>
                      {item.societyName}
                    </p>
                    <p className="uc-quote uc-news-clamp" style={{ fontSize: 13, color: C.txS, margin: 0, lineHeight: 1.55 }}>
                      {item.description}
                    </p>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, paddingTop: 12, borderTop: `1px solid ${C.border}` }}>
                    <p style={{ fontSize: 12, color: C.txM, margin: 0, fontWeight: 600 }}>
                      {item.eventTimings || item.venue
                        ? `Scheduled: ${[item.eventTimings, item.venue].filter(Boolean).join(" at ")}`
                        : "Official campus notice"}
                    </p>
                    <span className="tabular-nums" style={{ fontSize: 12, color: C.txM, flexShrink: 0 }}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {mySubmissions.length > 0 && (
        <div
          style={{
            ...cardStyle({ padding: "10px 16px", marginTop: 14 }),
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 700, color: C.tx }}>Your Society Submissions</span>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            {mySubmissions.map((sub) => (
              <div key={sub.id} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 12, color: C.txS, fontWeight: 600 }}>{sub.title}</span>
                <StatusBadge status={sub.status === "published" ? "approved" : sub.status} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
