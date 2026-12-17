import type React from "react";
import { useEffect, useState } from "react";
import { Bell, Check, Clock, Layers, MessageSquare, Package, RefreshCw, UserPlus } from "lucide-react";
import { api } from "../services/api";
import { C, btnS, cardStyle } from "../styles/theme";
import { Badge, EmptyState, SectionHeader } from "../components/ui";

interface NotificationItem {
  id: string;
  type: string;
  content: string;
  time: string;
  isRead: boolean;
}

export function NotificationsPage({ onRefreshBadges }: { onRefreshBadges?: () => void }) {
  const [notifs, setNotifs] = useState<NotificationItem[]>([]);

  // Poll unread notifications from the server without auto-clearing on open
  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res: NotificationItem[] = await api.get("/api/notifications");
        setNotifs(res);
      } catch (err) {
        console.error(err);
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 5000);
    return () => clearInterval(interval);
  }, []);

  // Mark all notifications read and clear the list immediately
  const markAllRead = async () => {
    try {
      await api.put("/api/notifications/read-all");
      setNotifs([]);
      onRefreshBadges?.();
    } catch (err) {
      console.error(err);
    }
  };

  // Mark a single notification read and remove it from the view
  const markRead = async (id: string) => {
    try {
      await api.put(`/api/notifications/${id}/read`);
      setNotifs((ns) => ns.filter((x) => x.id !== id));
      onRefreshBadges?.();
    } catch (err) {
      console.error(err);
    }
  };

  const notifIcons: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
    partner: { icon: UserPlus, color: "var(--brand-primary)", bg: "var(--brand-tint)" },
    borrow: { icon: Package, color: "var(--success-text)", bg: "var(--success-bg)" },
    group: { icon: Layers, color: "var(--brand-primary)", bg: "var(--brand-tint)" },
    return: { icon: RefreshCw, color: "var(--warning-text)", bg: "var(--warning-bg)" },
    message: { icon: MessageSquare, color: "var(--brand-primary)", bg: "var(--brand-tint)" },
    reminder: { icon: Clock, color: "var(--danger-text)", bg: "var(--danger-bg)" },
  };

  return (
    <div className="pageAnim uc-page-narrow">
      <SectionHeader
        title="Notifications"
        subtitle={`${notifs.length} unread`}
        action={
          notifs.length > 0 ? (
            <button type="button" onClick={markAllRead} style={{ ...btnS, padding: "7px 14px", fontSize: 12 }}>
              <Check size={14} aria-hidden="true" /> Mark all read
            </button>
          ) : undefined
        }
      />
      {notifs.length === 0 ? (
        <EmptyState icon={Bell} title="You are all caught up" subtitle="New campus activity will show up here" />
      ) : (
        <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
          {notifs.map((n, idx) => {
            const info = notifIcons[n.type] || { icon: Bell, color: "var(--neutral-text)", bg: "var(--neutral-bg)" };
            const Icon = info.icon;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => markRead(n.id)}
                style={{
                  width: "100%",
                  padding: "14px 18px",
                  cursor: "pointer",
                  background: C.brandTint,
                  border: "none",
                  borderTop: idx > 0 ? `1px solid ${C.border}` : "none",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  textAlign: "left",
                }}
              >
                <div
                  aria-hidden="true"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "var(--radius-md)",
                    background: info.bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={17} color={info.color} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, color: C.tx, margin: 0, fontWeight: 700 }}>{n.content}</p>
                  <p className="tabular-nums" style={{ fontSize: 12, color: C.txM, margin: "3px 0 0" }}>
                    {n.time}
                  </p>
                </div>
                <Badge label="Unread" color="var(--accent-cta)" bg="var(--accent-tint)" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
