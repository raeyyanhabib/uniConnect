import type React from "react";
import { Star, X } from "lucide-react";
import { C, cardStyle } from "../../styles/theme";
import type { Resource, TabData, User } from "../../types";

export function Avatar({ name, size = 36 }: { name?: string; size?: number }) {
  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";
  const colors = [C.cyanDk, "#5B21B6", "#065F46", "#92400E", "#1E40AF", "#831843"];
  const colorIndex = name ? name.charCodeAt(0) % colors.length : 0;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: colors[colorIndex],
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 700,
        fontSize: size * 0.35,
        color: "#fff",
        flexShrink: 0,
      }}
    >
      {initials}
    </div>
  );
}

export function Badge({
  label,
  color = C.cyan,
  bg,
}: {
  label: React.ReactNode;
  color?: string;
  bg?: string;
}) {
  const bgCol = bg || `${color}22`;
  return (
    <span className="chip" style={{ background: bgCol, color }}>
      {label}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { color: string; label: string }> = {
    available: { color: C.green, label: "Available" },
    borrowed: { color: C.amber, label: "Borrowed" },
    paused: { color: C.txM, label: "Paused" },
    pending: { color: C.amber, label: "Pending" },
    approved: { color: C.green, label: "Approved" },
    rejected: { color: C.red, label: "Rejected" },
    active: { color: C.green, label: "Active" },
    blocked: { color: C.red, label: "Blocked" },
    overdue: { color: C.red, label: "Overdue" },
    returned: { color: C.green, label: "Returned" },
    open: { color: C.cyan, label: "Open" },
    resolved: { color: C.green, label: "Resolved" },
    flagged: { color: C.red, label: "Flagged" },
    investigating: { color: C.amber, label: "Investigating" },
    public: { color: C.cyan, label: "Public" },
    private: { color: C.purple, label: "Private" },
  };
  const info = map[status] || { color: C.txM, label: status };
  return <Badge label={info.label} color={info.color} />;
}

export function StarRating({ rating = 0, size = 14 }: { rating?: number; size?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          fill={i <= Math.round(rating) ? C.amber : "none"}
          color={i <= Math.round(rating) ? C.amber : C.txM}
        />
      ))}
      <span style={{ color: C.txS, fontSize: 12, marginLeft: 4 }}>{rating.toFixed(1)}</span>
    </div>
  );
}

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        marginBottom: 24,
      }}
    >
      <div>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: C.tx, margin: 0 }}>{title}</h2>
        {subtitle && <p style={{ color: C.txS, fontSize: 14, marginTop: 4 }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Tabs({
  tabs,
  active,
  onSelect,
}: {
  tabs: TabData[];
  active: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div style={{ display: "flex", gap: 0, borderBottom: `1px solid ${C.border}`, marginBottom: 24 }}>
      {tabs.map((t) => (
        <button
          key={t.id}
          className={`tabBtn${active === t.id ? " tabActive" : ""}`}
          onClick={() => onSelect(t.id)}
          style={{
            background: "none",
            border: "none",
            borderBottom: active === t.id ? `2px solid ${C.cyan}` : "2px solid transparent",
            color: active === t.id ? C.cyanLt : C.txS,
            padding: "10px 18px",
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            marginBottom: -1,
          }}
        >
          {t.icon && <span style={{ marginRight: 6 }}>{t.icon}</span>}
          {t.label}
          {t.count !== undefined && (
            <span
              style={{
                marginLeft: 8,
                background: active === t.id ? C.cyan : C.border,
                borderRadius: 20,
                padding: "1px 7px",
                fontSize: 11,
                color: active === t.id ? "#fff" : C.txS,
              }}
            >
              {t.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  color = C.cyan,
  sub,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ElementType;
  color?: string;
  sub?: React.ReactNode;
}) {
  return (
    <div style={{ ...cardStyle(), flex: 1, minWidth: 160 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p
            style={{
              color: C.txS,
              fontSize: 12,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: 1,
              margin: 0,
            }}
          >
            {label}
          </p>
          <p style={{ fontSize: 32, fontWeight: 800, color: C.tx, margin: "6px 0 0" }}>{value}</p>
          {sub && <p style={{ fontSize: 12, color: C.txM, margin: "4px 0 0" }}>{sub}</p>}
        </div>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: `${color}18`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon size={22} color={color} />
        </div>
      </div>
    </div>
  );
}

export function Modal({
  title,
  onClose,
  children,
  width = 500,
}: {
  title: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  width?: number;
}) {
  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: width }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 24px 0",
          }}
        >
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: C.tx }}>{title}</h3>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", color: C.txS, cursor: "pointer", padding: 4 }}
          >
            <X size={18} />
          </button>
        </div>
        <div style={{ padding: "16px 24px 24px" }}>{children}</div>
      </div>
    </div>
  );
}

export function FormField({
  label,
  children,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: C.txS, marginBottom: 6 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  subtitle,
  action,
}: {
  icon: React.ElementType;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div style={{ textAlign: "center", padding: "60px 20px", color: C.txM }}>
      <Icon size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
      <p style={{ fontSize: 18, fontWeight: 700, color: C.txS, margin: 0 }}>{title}</p>
      {subtitle && <p style={{ fontSize: 14, margin: "8px 0 20px" }}>{subtitle}</p>}
      {action}
    </div>
  );
}

export function StudentCard({
  student,
  actionEl,
}: {
  student: User;
  actionEl?: React.ReactNode;
}) {
  return (
    <div className="cardHover" style={{ ...cardStyle(), display: "flex", gap: 14, alignItems: "flex-start" }}>
      <Avatar name={student.name} size={44} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <div>
            <p style={{ fontWeight: 700, fontSize: 15, color: C.tx, margin: 0 }}>{student.name}</p>
            <p style={{ fontSize: 12, color: C.txS, margin: "2px 0 0" }}>
              {student.department} · Sem {student.semester}
            </p>
          </div>
          <StarRating rating={student.averageRating} />
        </div>
        <p style={{ fontSize: 13, color: C.txM, margin: "6px 0 10px", lineHeight: 1.5 }}>{student.bio}</p>
        {student.mutualCourses && student.mutualCourses.length > 0 && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
            {student.mutualCourses.map((c) => (
              <Badge key={c} label={c} color={C.purple} />
            ))}
          </div>
        )}
        {actionEl}
      </div>
    </div>
  );
}

export function ResourceCard({
  resource,
  actionEl,
}: {
  resource: Resource;
  actionEl?: React.ReactNode;
}) {
  const catColor: Record<string, string> = { Book: C.cyan, Equipment: C.amber, Notes: C.green };
  const color = catColor[resource.category] || C.txS;
  return (
    <div className="cardHover" style={cardStyle()}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <div style={{ flex: 1 }}>
          <p style={{ fontWeight: 700, fontSize: 14, color: C.tx, margin: 0 }}>{resource.title}</p>
          <p style={{ fontSize: 12, color: C.txS, margin: "4px 0" }}>
            by {resource.ownerName || resource.owner}
          </p>
        </div>
        <StatusBadge status={resource.status} />
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
        <Badge label={resource.category} color={color} />
        {resource.condition && <Badge label={`Condition: ${resource.condition}`} color={C.txS} />}
        {resource.maxBorrowDuration && <Badge label={`Max ${resource.maxBorrowDuration}d`} color={C.txM} />}
      </div>
      <p style={{ fontSize: 13, color: C.txM, margin: "0 0 12px", lineHeight: 1.5 }}>{resource.description}</p>
      {actionEl}
    </div>
  );
}
