import type React from "react";
import { useEffect, useId, useRef } from "react";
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
  const colors = [
    "var(--avatar-1)",
    "var(--avatar-2)",
    "var(--avatar-3)",
    "var(--avatar-4)",
    "var(--avatar-5)",
    "var(--avatar-6)",
  ];
  const colorIndex = name ? name.charCodeAt(0) % colors.length : 0;
  return (
    <div
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: colors[colorIndex],
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 700,
        fontSize: Math.max(12, size * 0.36),
        color: C.textOnBrand,
        flexShrink: 0,
      }}
    >
      {initials}
    </div>
  );
}

export function Badge({
  label,
  color = "var(--brand-primary)",
  bg = "var(--brand-tint)",
}: {
  label: React.ReactNode;
  color?: string;
  bg?: string;
}) {
  return (
    <span className="chip" style={{ background: bg, color }}>
      {label}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { color: string; bg: string; label: string }> = {
    available: { color: "var(--success-text)", bg: "var(--success-bg)", label: "Available" },
    borrowed: { color: "var(--warning-text)", bg: "var(--warning-bg)", label: "Borrowed" },
    paused: { color: "var(--neutral-text)", bg: "var(--neutral-bg)", label: "Paused" },
    pending: { color: "var(--warning-text)", bg: "var(--warning-bg)", label: "Pending" },
    approved: { color: "var(--success-text)", bg: "var(--success-bg)", label: "Approved" },
    rejected: { color: "var(--danger-text)", bg: "var(--danger-bg)", label: "Rejected" },
    active: { color: "var(--success-text)", bg: "var(--success-bg)", label: "Active" },
    blocked: { color: "var(--danger-text)", bg: "var(--danger-bg)", label: "Blocked" },
    overdue: { color: "var(--danger-text)", bg: "var(--danger-bg)", label: "Overdue" },
    returned: { color: "var(--success-text)", bg: "var(--success-bg)", label: "Returned" },
    open: { color: "var(--brand-primary)", bg: "var(--brand-tint)", label: "Open" },
    resolved: { color: "var(--success-text)", bg: "var(--success-bg)", label: "Resolved" },
    flagged: { color: "var(--danger-text)", bg: "var(--danger-bg)", label: "Flagged" },
    investigating: { color: "var(--warning-text)", bg: "var(--warning-bg)", label: "Investigating" },
    escalated: { color: "var(--danger-text)", bg: "var(--danger-bg)", label: "Escalated" },
    public: { color: "var(--brand-primary)", bg: "var(--brand-tint)", label: "Public" },
    private: { color: "var(--neutral-text)", bg: "var(--neutral-bg)", label: "Private" },
  };
  const info = map[status] || { color: "var(--neutral-text)", bg: "var(--neutral-bg)", label: status };
  return <Badge label={info.label} color={info.color} bg={info.bg} />;
}

export function StarRating({ rating = 0, size = 14 }: { rating?: number; size?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 2 }} aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          aria-hidden="true"
          fill={i <= Math.round(rating) ? "var(--status-pending)" : "none"}
          color={i <= Math.round(rating) ? "var(--status-pending)" : "var(--border-hover)"}
        />
      ))}
      <span className="tabular-nums" style={{ color: C.txM, fontSize: 12, fontWeight: 600, marginLeft: 4 }}>
        {rating.toFixed(1)}
      </span>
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
        gap: 16,
        flexWrap: "wrap",
        marginBottom: 20,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: C.tx, margin: 0, letterSpacing: "-0.02em" }}>{title}</h2>
        {subtitle && <p style={{ color: C.txM, fontSize: 14, margin: "4px 0 0" }}>{subtitle}</p>}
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
    <div
      role="tablist"
      style={{
        display: "flex",
        gap: 4,
        borderBottom: `1px solid ${C.border}`,
        marginBottom: 24,
        overflowX: "auto",
      }}
    >
      {tabs.map((t) => {
        const isActive = active === t.id;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className="tabBtn"
            onClick={() => onSelect(t.id)}
            style={{
              background: "none",
              border: "none",
              borderBottom: isActive ? `2px solid ${C.brand}` : "2px solid transparent",
              color: isActive ? C.brand : C.txM,
              padding: "10px 16px",
              fontSize: 13,
              fontWeight: isActive ? 700 : 600,
              cursor: "pointer",
              marginBottom: -1,
              whiteSpace: "nowrap",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            {t.icon}
            {t.label}
            {t.count !== undefined && (
              <span
                className="tabular-nums"
                style={{
                  background: isActive ? C.brandTint : C.neutralBg,
                  borderRadius: "var(--radius-sm)",
                  padding: "1px 7px",
                  fontSize: 12,
                  fontWeight: 700,
                  color: isActive ? C.brand : C.txM,
                }}
              >
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  color = "var(--brand-primary)",
  sub,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ElementType;
  color?: string;
  sub?: React.ReactNode;
}) {
  return (
    <div style={cardStyle({ padding: "18px 20px" })}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ color: C.txM, fontSize: 12, fontWeight: 600, margin: 0 }}>{label}</p>
          <p className="tabular-nums" style={{ fontSize: 28, fontWeight: 700, color: C.tx, margin: "6px 0 0", letterSpacing: "-0.02em" }}>
            {value}
          </p>
          {sub && <p style={{ fontSize: 12, color: C.txM, margin: "4px 0 0" }}>{sub}</p>}
        </div>
        <div
          aria-hidden="true"
          style={{
            width: 38,
            height: 38,
            borderRadius: "var(--radius-md)",
            background: C.brandTint,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Icon size={18} color={color} />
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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onCloseRef.current();
    };
    dialog.addEventListener("close", handleClose);

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      // Remove listener before cleanup close() so StrictMode re-invocation does not unmount the modal
      dialog.removeEventListener("close", handleClose);
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  const isOutsideDialog = (clientX: number, clientY: number, dialog: HTMLDialogElement) => {
    const r = dialog.getBoundingClientRect();
    return clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom;
  };

  return (
    <dialog
      ref={dialogRef}
      className="uc-dialog"
      aria-labelledby={titleId}
      style={{ "--dialog-width": `${width}px` } as React.CSSProperties}
      onPointerDown={(e) => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        pressedOutsideRef.current = isOutsideDialog(e.clientX, e.clientY, dialog);
      }}
      onPointerUp={(e) => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (pressedOutsideRef.current && isOutsideDialog(e.clientX, e.clientY, dialog)) {
          dialog.close();
        }
        pressedOutsideRef.current = false;
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "18px 24px 14px",
          borderBottom: `1px solid ${C.border}`,
        }}
      >
        <h1 id={titleId} style={{ margin: 0, fontSize: 17, fontWeight: 700, color: C.tx }}>
          {title}
        </h1>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close modal"
          style={{
            background: "none",
            border: "none",
            color: C.txM,
            cursor: "pointer",
            padding: 8,
            borderRadius: "var(--radius-sm)",
            minWidth: 36,
            minHeight: 36,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <X size={18} />
        </button>
      </div>
      <div style={{ padding: "20px 24px 24px" }}>{children}</div>
    </dialog>
  );
}

export function FormField({
  label,
  htmlFor,
  children,
}: {
  label: React.ReactNode;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label htmlFor={htmlFor} style={{ display: "block", fontSize: 13, fontWeight: 600, color: C.tx, marginBottom: 6 }}>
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
    <div
      style={{
        ...cardStyle({ padding: "48px 20px", textAlign: "center" }),
        color: C.txM,
      }}
    >
      <Icon size={36} aria-hidden="true" style={{ opacity: 0.45, marginBottom: 12, color: C.brand }} />
      <p style={{ fontSize: 16, fontWeight: 700, color: C.tx, margin: 0 }}>{title}</p>
      {subtitle && <p style={{ fontSize: 13, margin: "6px 0 18px", color: C.txM }}>{subtitle}</p>}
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
      <Avatar name={student.name} size={42} />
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
          <div style={{ minWidth: 0 }}>
            <p style={{ fontWeight: 700, fontSize: 15, color: C.tx, margin: 0 }}>{student.name}</p>
            <p style={{ fontSize: 12, color: C.txM, margin: "2px 0 0" }}>
              {student.department} (Sem {student.semester})
            </p>
          </div>
          <StarRating rating={student.averageRating} />
        </div>
        <p style={{ fontSize: 13, color: C.txS, margin: "8px 0 12px", lineHeight: 1.5 }}>{student.bio}</p>
        {student.mutualCourses && student.mutualCourses.length > 0 && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
            {student.mutualCourses.map((c) => (
              <Badge key={c} label={<span className="code-id">{c}</span>} color={C.brand} bg={C.brandTint} />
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
  const catMap: Record<string, { color: string; bg: string }> = {
    Book: { color: "var(--brand-primary)", bg: "var(--brand-tint)" },
    Equipment: { color: "var(--warning-text)", bg: "var(--warning-bg)" },
    Notes: { color: "var(--success-text)", bg: "var(--success-bg)" },
  };
  const catStyle = catMap[resource.category] || { color: "var(--neutral-text)", bg: "var(--neutral-bg)" };
  return (
    <div className="cardHover" style={{ ...cardStyle(), display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontWeight: 700, fontSize: 15, color: C.tx, margin: 0 }}>{resource.title}</p>
            <p style={{ fontSize: 12, color: C.txM, margin: "4px 0 0" }}>
              Owner: {resource.ownerName || resource.owner}
            </p>
          </div>
          <StatusBadge status={resource.status} />
        </div>
        <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
          <Badge label={resource.category} color={catStyle.color} bg={catStyle.bg} />
          {resource.condition && <Badge label={resource.condition} color="var(--neutral-text)" bg="var(--neutral-bg)" />}
          {resource.maxBorrowDuration && (
            <Badge label={`Max ${resource.maxBorrowDuration}d`} color="var(--neutral-text)" bg="var(--neutral-bg)" />
          )}
        </div>
        <p style={{ fontSize: 13, color: C.txS, margin: "0 0 14px", lineHeight: 1.5 }}>{resource.description}</p>
      </div>
      {actionEl}
    </div>
  );
}
