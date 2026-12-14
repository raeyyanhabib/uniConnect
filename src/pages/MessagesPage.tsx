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
            time: new Date(c.lastMessageTime || c.createdAt).toLocaleTimeString(),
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
                    time: new Date(m.sentAt).toLocaleTimeString(),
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
        time: new Date(m.sentAt).toLocaleTimeString(),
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
            time: new Date(c.lastMessageTime || c.createdAt).toLocaleTimeString(),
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
        }}
      >
        <div style={{ padding: "14px 16px", borderBottom: `1px solid ${C.border}` }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: "0 0 10px" }}>Conversations</h2>
          <div style={{ position: "relative" }}>
            <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
            <input style={{ ...inp, fontSize: 13, padding: "8px 12px 8px 32px" }} placeholder="Search…" />
          </div>
        </div>
        <div style={{ flex: 1, overflowY: "auto" }}>
          {partners.filter((p) => !convos.some((c) => c.participant.name === p.name)).length > 0 && (
            <div style={{ padding: "14px 16px", borderBottom: `1px solid ${C.border}` }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: C.txM, margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Study Partners
              </p>
              {partners
                .filter((p) => !convos.some((c) => c.participant.name === p.name))
                .map((p) => (
                  <button
                    key={p.id}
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
                      borderRadius: 6,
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

          {convos.map((c) => {
            const isSelected = activeConv === c.conversationId;
            return (
              <button
                key={c.conversationId}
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
                  borderLeft: isSelected ? `3px solid ${C.brand}` : "3px solid transparent",
                  borderBottom: `1px solid ${C.border}`,
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <Avatar name={c.participant.name} size={36} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <p style={{ fontSize: 13, fontWeight: 700, color: isSelected ? C.brand : C.tx, margin: 0 }}>
                      {c.participant.name}
                    </p>
                    <p className="tabular-nums" style={{ fontSize: 10, color: C.txM, margin: 0 }}>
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
                      borderRadius: 6,
                      padding: "1px 6px",
                      fontSize: 10,
                      fontWeight: 700,
                      color: "#FFFFFF",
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

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: C.base }}>
        {currentConvo || newTarget ? (
          <>
            <div style={{ padding: "12px 20px", borderBottom: `1px solid ${C.border}`, background: C.surface, display: "flex", alignItems: "center", gap: 12 }}>
              <Avatar name={currentConvo ? currentConvo.participant.name : newTarget?.name} size={34} />
              <div>
                <p style={{ fontSize: 14, fontWeight: 700, color: C.tx, margin: 0 }}>
                  {currentConvo ? currentConvo.participant.name : newTarget?.name}
                </p>
                <p style={{ fontSize: 11, color: "#059669", fontWeight: 600, margin: 0 }}>Online</p>
              </div>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: 10 }}>
              {currentConvo?.messages?.map((m) => (
                <div key={m.msgId} style={{ display: "flex", justifyContent: m.mine ? "flex-end" : "flex-start", alignItems: "flex-end", gap: 8 }}>
                  {!m.mine && <Avatar name={currentConvo.participant.name} size={26} />}
                  <div className={m.mine ? "msgBubbleMine" : "msgBubbleOther"} style={{ maxWidth: "68%", padding: "10px 14px" }}>
                    <p style={{ fontSize: 13, margin: 0, lineHeight: 1.5 }}>{m.text}</p>
                    <p
                      className="tabular-nums"
                      style={{
                        fontSize: 10,
                        color: m.mine ? "rgba(255,255,255,0.75)" : C.txM,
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
              <input
                style={{ ...inp, flex: 1 }}
                placeholder="Type a message…"
                value={msgInput}
                onChange={(e) => setMsgInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMsg()}
              />
              <button onClick={sendMsg} style={{ ...btnP, padding: "10px 16px", flexShrink: 0 }} aria-label="Send message">
                <Send size={15} />
              </button>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: C.txM, fontSize: 14 }}>
            Select a conversation or study partner to start messaging.
          </div>
        )}
      </div>
    </div>
  );
}
