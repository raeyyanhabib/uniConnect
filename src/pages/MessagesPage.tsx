import { useEffect, useRef, useState } from "react";
import { Search, Send } from "lucide-react";
import { api } from "../services/api";
import { C, btnP, inp } from "../styles/theme";
import { Avatar } from "../components/ui";

interface ChatMessage {
  msgId: string;
  text: string;
  time: string;
  mine: boolean;
}

interface Conversation {
  conversationId: string;
  participant: { name: string };
  messages: ChatMessage[];
  lastMsg: string;
  unread: number;
  time: string;
}

interface PartnerRef {
  id: string;
  name: string;
}

export function MessagesPage({ onRefreshBadges }: { onRefreshBadges?: () => void }) {
  const [activeConv, setActiveConv] = useState<string | null>(null);
  const [msgInput, setMsgInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [convos, setConvos] = useState<Conversation[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [partners, setPartners] = useState<PartnerRef[]>([]);
  const [newTarget, setNewTarget] = useState<PartnerRef | null>(null);

  useEffect(() => {
    api.get("/api/partners").then(setPartners).catch(console.error);
  }, []);

  useEffect(() => {
    const fetchConvos = async () => {
      try {
        const res = await api.get("/api/messages");
        setConvos((cs) =>
          res.map((c: { id: string; participantName: string; lastMessage?: string; lastMessageTime?: string; unreadCount?: number; createdAt: string }) => ({
            conversationId: c.id,
            participant: { name: c.participantName },
            messages: cs.find((x) => x.conversationId === c.id)?.messages || [],
            lastMsg: c.lastMessage || "",
            unread: c.unreadCount || 0,
            time: new Date(c.lastMessageTime || c.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          }))
        );
        if (res.length > 0 && !activeConv && !newTarget) {
          setActiveConv(res[0].id);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchConvos();
    const interval = setInterval(fetchConvos, 3000);
    return () => clearInterval(interval);
  }, [activeConv, newTarget]);

  useEffect(() => {
    if (!activeConv) return;
    const fetchMsgs = async () => {
      try {
        const res = await api.get(`/api/messages/${activeConv}/messages`);
        setConvos((cs) =>
          cs.map((c) =>
            c.conversationId === activeConv
              ? {
                  ...c,
                  unread: 0,
                  messages: res.map((m: { id: string; text: string; sentAt: string; mine: number }) => ({
                    msgId: m.id,
                    text: m.text,
                    time: new Date(m.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                    mine: m.mine === 1,
                  })),
                }
              : c
          )
        );
        onRefreshBadges?.();
      } catch (err) {
        console.error(err);
      }
    };
    fetchMsgs();
    const interval = setInterval(fetchMsgs, 2000);
    return () => clearInterval(interval);
  }, [activeConv, onRefreshBadges]);

  const currentConvo = convos.find((c) => c.conversationId === activeConv);

  const sendMsg = async () => {
    if (!msgInput.trim()) return;
    if (!activeConv && !newTarget) return;
    const text = msgInput;
    setMsgInput("");
    try {
      const payload = activeConv ? { conversationId: activeConv, text } : { toUserId: newTarget?.id, text };
      const apiRes = await api.post("/api/messages/send", payload);

      const targetConvId = activeConv || apiRes.conversationId;
      const [convList, res] = await Promise.all([
        !activeConv ? api.get("/api/messages") : Promise.resolve(null),
        api.get(`/api/messages/${targetConvId}/messages`),
      ]);

      const formattedMsgs = res.map((m: { id: string; text: string; sentAt: string; mine: number }) => ({
        msgId: m.id,
        text: m.text,
        time: new Date(m.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        mine: m.mine === 1,
      }));

      if (convList) {
        // Hydrate newly created conversation immediately so UI updates without waiting for poll
        setConvos(
          convList.map((c: { id: string; participantName: string; lastMessage?: string; lastMessageTime?: string; unreadCount?: number; createdAt: string }) => ({
            conversationId: c.id,
            participant: { name: c.participantName },
            messages: c.id === targetConvId ? formattedMsgs : [],
            lastMsg: c.id === targetConvId ? text : c.lastMessage || "",
            unread: c.id === targetConvId ? 0 : c.unreadCount || 0,
            time: new Date(c.lastMessageTime || c.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          }))
        );
        setNewTarget(null);
        setActiveConv(targetConvId);
      } else {
        setConvos((cs) =>
          cs.map((c) =>
            c.conversationId === targetConvId
              ? { ...c, messages: formattedMsgs, lastMsg: text }
              : c
          )
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredConvos = convos.filter(
    (c) =>
      normalizedQuery === "" ||
      c.participant.name.toLowerCase().includes(normalizedQuery) ||
      c.lastMsg.toLowerCase().includes(normalizedQuery)
  );
  const availablePartners = partners
    .filter((p) => !convos.some((c) => c.participant.name === p.name))
    .filter((p) => normalizedQuery === "" || p.name.toLowerCase().includes(normalizedQuery));

  return (
    <div className="pageAnim uc-chat-shell" style={{ height: "100%", display: "flex", overflow: "hidden" }}>
      <div
        className="uc-chat-list"
        style={{
          width: 288,
          borderRight: `1px solid ${C.border}`,
          background: C.surface,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          flexShrink: 0,
        }}
      >
        <div style={{ padding: "14px 16px", borderBottom: `1px solid ${C.border}` }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: "0 0 10px" }}>Conversations</h2>
          <div style={{ position: "relative" }}>
            <Search size={14} aria-hidden="true" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
            <input
              aria-label="Search conversations"
              style={{ ...inp, fontSize: 13, padding: "8px 12px 8px 32px" }}
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div style={{ flex: 1, overflowY: "auto" }}>
          {availablePartners.length > 0 && (
            <div style={{ padding: "14px 16px", borderBottom: `1px solid ${C.border}` }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: C.txM, margin: "0 0 10px" }}>
                Study Partners
              </p>
              {availablePartners.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActiveConv(null);
                    setNewTarget(p);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    width: "100%",
                    padding: "8px 10px",
                    background: newTarget?.id === p.id ? C.brandTint : "transparent",
                    border: "none",
                    borderRadius: "var(--radius-sm)",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <Avatar name={p.name} size={30} />
                  <p style={{ fontSize: 13, fontWeight: 600, color: C.tx, margin: 0, flex: 1 }}>{p.name}</p>
                </button>
              ))}
            </div>
          )}

          {filteredConvos.map((c) => {
            const isSelected = activeConv === c.conversationId;
            return (
              <button
                key={c.conversationId}
                type="button"
                onClick={() => {
                  setNewTarget(null);
                  setActiveConv(c.conversationId);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  width: "100%",
                  padding: "12px 16px",
                  background: isSelected ? C.brandTint : "transparent",
                  border: "none",
                  borderBottom: `1px solid ${C.border}`,
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <Avatar name={c.participant.name} size={36} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <p style={{ fontSize: 13, fontWeight: 700, color: isSelected ? C.brand : C.tx, margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {c.participant.name}
                    </p>
                    <p className="tabular-nums" style={{ fontSize: 12, color: C.txM, margin: 0, flexShrink: 0 }}>
                      {c.time}
                    </p>
                  </div>
                  <p style={{ fontSize: 12, color: C.txM, margin: "2px 0 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {c.lastMsg}
                  </p>
                </div>
                {c.unread > 0 && (
                  <span
                    className="tabular-nums"
                    style={{
                      background: C.accent,
                      borderRadius: "var(--radius-sm)",
                      padding: "1px 6px",
                      fontSize: 12,
                      fontWeight: 700,
                      color: C.textOnBrand,
                      flexShrink: 0,
                    }}
                  >
                    {c.unread}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: C.base, minWidth: 0 }}>
        {currentConvo || newTarget ? (
          <>
            <div style={{ padding: "12px 20px", borderBottom: `1px solid ${C.border}`, background: C.surface, display: "flex", alignItems: "center", gap: 12 }}>
              <Avatar name={currentConvo ? currentConvo.participant.name : newTarget?.name} size={34} />
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 14, fontWeight: 700, color: C.tx, margin: 0 }}>
                  {currentConvo ? currentConvo.participant.name : newTarget?.name}
                </p>
                <p style={{ fontSize: 12, color: C.txM, margin: 0 }}>Direct campus thread</p>
              </div>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: 12 }}>
              {currentConvo?.messages?.map((m) => (
                <div key={m.msgId} style={{ display: "flex", justifyContent: m.mine ? "flex-end" : "flex-start", alignItems: "flex-end", gap: 8 }}>
                  {!m.mine && <Avatar name={currentConvo.participant.name} size={26} />}
                  <div className={m.mine ? "msgBubbleMine" : "msgBubbleOther"} style={{ maxWidth: "72%", padding: "10px 14px" }}>
                    <p style={{ fontSize: 13, margin: 0, lineHeight: 1.5 }}>{m.text}</p>
                    <p
                      className="tabular-nums"
                      style={{
                        fontSize: 12,
                        color: m.mine ? C.textOnBrandMuted : C.txM,
                        margin: "4px 0 0",
                        textAlign: m.mine ? "right" : "left",
                      }}
                    >
                      {m.time}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <div style={{ padding: "12px 20px", borderTop: `1px solid ${C.border}`, background: C.surface, display: "flex", gap: 10, alignItems: "center" }}>
              <label htmlFor="chat-input" className="visually-hidden">Type a message</label>
              <input
                id="chat-input"
                style={{ ...inp, flex: 1 }}
                placeholder="Type a message..."
                value={msgInput}
                onChange={(e) => setMsgInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMsg()}
              />
              <button type="button" onClick={sendMsg} style={{ ...btnP, padding: "10px 16px", flexShrink: 0 }} aria-label="Send message">
                <Send size={15} aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, color: C.txM, fontSize: 14, textAlign: "center" }}>
            Select a conversation or study partner to start messaging.
          </div>
        )}
      </div>
    </div>
  );
}
