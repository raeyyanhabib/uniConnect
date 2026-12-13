import type React from "react";
import { useEffect, useState } from "react";
import { Bell, Check, Clock, Layers, MessageSquare, Package, RefreshCw, UserPlus } from "lucide-react";
import { api } from "../services/api";
import { C, btnS, cardStyle } from "../styles/theme";
import { EmptyState, SectionHeader } from "../components/ui";

interface NotificationItem {
  id: string;
  type: string;
  content: string;
  time: string;
  isRead: boolean;
}

export function NotificationsPage({ onRefreshBadges }: { onRefreshBadges?: () => void }) {
  const [notifs, setNotifs] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const fetchAndClear = async () => {
      try {
        const res: NotificationItem[] = await api.get("/api/notifications");
        setNotifs(res);
        if (res.some((n) => !n.isRead)) {
          await api.put("/api/notifications/read-all");
          setNotifs(res.map((n) => ({ ...n, isRead: true })));
          onRefreshBadges?.();
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchAndClear();
    const interval = setInterval(fetchAndClear, 5000);
    return () => clearInterval(interval);
  }, [onRefreshBadges]);

  const markAllRead = async () => {
    try {
      await api.put("/api/notifications/read-all");
      setNotifs((ns) => ns.map((n) => ({ ...n, isRead: true })));
      onRefreshBadges?.();
    } catch (err) {
      console.error(err);
    }
  };

  const markRead = async (id: string) => {
    try {
      await api.put(`/api/notifications/${id}/read`);
      setNotifs((ns) => ns.map((x) => (x.id === id ? { ...x, isRead: true } : x)));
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
    <div className="pageAnim" style={{ padding: 28, maxWidth: 720, margin: "0 auto" }}>
      <SectionHeader
        title="Notifications"
        subtitle={`${notifs.filter((n) => !n.isRead).length} unread`}
        action={
          <button onClick={markAllRead} style={{ ...btnS, padding: "7px 14px", fontSize: 12 }}>
            <Check size={14} /> Mark all read
          </button>
        }
      />
      {notifs.length === 0 ? (
        <EmptyState icon={Bell} title="You're all caught up" subtitle="New campus activity will show up here" />
      ) : (
        <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
          {notifs.map((n, idx) => {
            const info = notifIcons[n.type] || { icon: Bell, color: "var(--neutral-text)", bg: "var(--neutral-bg)" };
            const Icon = info.icon;
            return (
              <div
                key={n.id}
                onClick={() => !n.isRead && markRead(n.id)}
                style={{
                  padding: "14px 18px",
                  cursor: n.isRead ? "default" : "pointer",
                  background: n.isRead ? C.surface : C.brandTint,
                  borderTop: idx > 0 ? `1px solid ${C.border}` : "none",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: info.bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={17} color={info.color} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, color: C.tx, margin: 0, fontWeight: n.isRead ? 500 : 700 }}>
                    {n.content}
                  </p>
                  <p className="tabular-nums" style={{ fontSize: 11, color: C.txM, margin: "3px 0 0" }}>
                    {n.time}
                  </p>
                </div>
                {!n.isRead && <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.accent, flexShrink: 0 }} />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
