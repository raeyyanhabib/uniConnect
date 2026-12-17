import { useEffect, useState } from "react";
import { ArrowLeft, Eye, Layers, Lock, LogOut, Plus, Send, UserMinus, UserPlus, Volume2 } from "lucide-react";
import { api } from "../services/api";
import { C, btnD, btnP, btnS, cardStyle, inp } from "../styles/theme";
import type { User } from "../types";
import { Avatar, Badge, EmptyState, FormField, SectionHeader, StatusBadge, Tabs } from "../components/ui";

interface GroupMember {
  id: string;
  name: string;
  department?: string;
}

interface GroupAnnouncement {
  id: string;
  content: string;
  authorName: string;
  createdAt: string;
}

interface GroupItem {
  id: string;
  name: string;
  description: string;
  courseCode?: string;
  maxMembers: number;
  memberCount: number;
  visibility: string;
  isCreator?: number;
  isMember?: number;
  members?: GroupMember[];
  announcements?: GroupAnnouncement[];
}

export function StudyGroupsPage({ user }: { user?: User | null }) {
  const [tab, setTab] = useState("myGroups");
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [detailedGroup, setDetailedGroup] = useState<GroupItem | null>(null);
  const [newGroup, setNewGroup] = useState({ name: "", desc: "", course: "", max: "8", visibility: "public" });
  const [newAnnouncement, setNewAnnouncement] = useState("");
  const [myGroups, setMyGroups] = useState<GroupItem[]>([]);
  const [discoverGroups, setDiscoverGroups] = useState<GroupItem[]>([]);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        if (tab === "myGroups") {
          setMyGroups(await api.get("/api/groups/mine"));
        } else if (tab === "discover") {
          setDiscoverGroups(await api.get("/api/groups/discover"));
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchGroups();
  }, [tab]);

  useEffect(() => {
    if (!selectedGroup) return;
    api.get(`/api/groups/${selectedGroup}`).then(setDetailedGroup).catch(console.error);
  }, [selectedGroup]);

  const handleJoin = async (id: string) => {
    try {
      await api.post(`/api/groups/${id}/join`, {});
      setTab("myGroups");
      setMyGroups(await api.get("/api/groups/mine"));
      setFeedback({ type: "ok", text: "Joined study group." });
    } catch (err) {
      console.error(err);
    }
  };

  const handleLeave = async (id: string) => {
    try {
      await api.delete(`/api/groups/${id}/leave`);
      setSelectedGroup(null);
      setMyGroups(await api.get("/api/groups/mine"));
    } catch (err) {
      console.error(err);
    }
  };

  const createGroup = async () => {
    setFeedback(null);
    if (!newGroup.name.trim()) {
      setFeedback({ type: "err", text: "Group name is required." });
      return;
    }
    try {
      await api.post("/api/groups", {
        name: newGroup.name,
        description: newGroup.desc,
        courseCode: newGroup.course,
        maxMembers: parseInt(newGroup.max, 10) || 10,
        visibility: newGroup.visibility,
      });
      setTab("myGroups");
      setNewGroup({ name: "", desc: "", course: "", max: "10", visibility: "public" });
      setMyGroups(await api.get("/api/groups/mine"));
      setFeedback({ type: "ok", text: "Study group created and visible across campus." });
    } catch (err: unknown) {
      setFeedback({ type: "err", text: err instanceof Error ? err.message : "Failed to create group" });
    }
  };

  const postAnnouncement = async () => {
    if (!newAnnouncement.trim() || !selectedGroup) return;
    try {
      await api.post(`/api/groups/${selectedGroup}/announcements`, { content: newAnnouncement });
      setNewAnnouncement("");
      setDetailedGroup(await api.get(`/api/groups/${selectedGroup}`));
    } catch (err) {
      console.error(err);
    }
  };

  const removeMember = async (userId: string) => {
    if (!selectedGroup) return;
    try {
      await api.delete(`/api/groups/${selectedGroup}/members/${userId}`);
      setDetailedGroup(await api.get(`/api/groups/${selectedGroup}`));
    } catch (err) {
      console.error(err);
    }
  };

  const tabs = [
    { id: "myGroups", label: "My Groups", count: myGroups.length },
    { id: "discover", label: "Discover", count: discoverGroups.length },
    { id: "create", label: "Create Group" },
  ];

  if (selectedGroup) {
    const grp = detailedGroup?.id === selectedGroup ? detailedGroup : null;
    if (!grp) return <div className="uc-page" style={{ color: C.txM }}>Loading group details...</div>;
    return (
      <div className="pageAnim uc-page-narrow">
        <button type="button" onClick={() => setSelectedGroup(null)} style={{ ...btnS, marginBottom: 18, padding: "7px 14px", fontSize: 13 }}>
          <ArrowLeft size={15} aria-hidden="true" /> Back to Groups
        </button>

        <div style={{ ...cardStyle(), marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: 0 }}>{grp.name}</h2>
              <p style={{ color: C.txS, fontSize: 13, margin: "6px 0 0" }}>{grp.description}</p>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <StatusBadge status={grp.visibility || "public"} />
              {grp.isCreator === 1 && <Badge label="Creator" color="var(--warning-text)" bg="var(--warning-bg)" />}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Badge label={<span className="code-id">{grp.courseCode || "General"}</span>} color="var(--brand-primary)" bg="var(--brand-tint)" />
            <Badge label={`${grp.memberCount}/${grp.maxMembers} members`} color="var(--neutral-text)" bg="var(--neutral-bg)" />
          </div>
        </div>

        <div className="uc-grid-2">
          <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
            <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: 0 }}>
                Members ({grp.members?.length || 0})
              </h3>
              {grp.isCreator === 1 && (
                <button type="button" style={{ ...btnS, padding: "5px 10px", fontSize: 12 }}>
                  <UserPlus size={13} aria-hidden="true" /> Invite
                </button>
              )}
            </div>
            {grp.members?.map((m, idx) => (
              <div
                key={m.id}
                style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 20px", borderTop: idx > 0 ? `1px solid ${C.border}` : "none" }}
              >
                <Avatar name={m.name} size={32} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: C.tx, margin: 0 }}>{m.name}</p>
                  <p style={{ fontSize: 12, color: C.txM, margin: 0 }}>{m.department}</p>
                </div>
                {m.id === user?.userId && <Badge label="You" color="var(--brand-primary)" bg="var(--brand-tint)" />}
                {grp.isCreator === 1 && m.id !== user?.userId && (
                  <button
                    type="button"
                    aria-label={`Remove ${m.name}`}
                    onClick={() => removeMember(m.id)}
                    style={{ background: "none", border: "none", color: C.dangerText, cursor: "pointer", padding: 6 }}
                  >
                    <UserMinus size={15} aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
            <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}` }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: 0 }}>Announcements</h3>
            </div>
            {grp.isCreator === 1 && (
              <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}` }}>
                <label htmlFor="grp-announce" className="visually-hidden">Announcement text</label>
                <textarea
                  id="grp-announce"
                  style={{ ...inp, height: 72, resize: "none", fontSize: 13 }}
                  value={newAnnouncement}
                  onChange={(e) => setNewAnnouncement(e.target.value)}
                  placeholder="Post an announcement..."
                />
                <button type="button" onClick={postAnnouncement} style={{ ...btnP, marginTop: 8, padding: "7px 14px", fontSize: 12 }}>
                  <Send size={13} aria-hidden="true" /> Post Announcement
                </button>
              </div>
            )}
            {(grp.announcements?.length ?? 0) === 0 ? (
              <EmptyState icon={Volume2} title="No announcements yet" subtitle="" />
            ) : (
              <div>
                {grp.announcements?.map((a, idx) => (
                  <div
                    key={a.id}
                    style={{ padding: "14px 20px", borderTop: idx > 0 ? `1px solid ${C.border}` : "none" }}
                  >
                    <p className="uc-quote" style={{ fontSize: 13, color: C.tx, margin: "0 0 6px", lineHeight: 1.5 }}>{a.content}</p>
                    <p style={{ fontSize: 12, color: C.txM, margin: 0 }}>
                      {a.authorName} ({new Date(a.createdAt).toLocaleDateString()})
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {grp.isCreator === 0 && (
          <button type="button" onClick={() => handleLeave(grp.id)} style={{ ...btnD, marginTop: 20 }}>
            <LogOut size={14} aria-hidden="true" /> Leave Group
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="pageAnim uc-page">
      <SectionHeader title="Study Groups" subtitle="Collaborate with classmates on shared courses" />
      <Tabs tabs={tabs} active={tab} onSelect={(t) => { setFeedback(null); setTab(t); }} />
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

      {tab === "myGroups" &&
        (myGroups.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="You haven't joined any groups"
            subtitle="Discover groups to join"
            action={
              <button type="button" onClick={() => setTab("discover")} style={btnP}>
                Explore Groups
              </button>
            }
          />
        ) : (
          <div className="uc-grid-2">
            {myGroups.map((g) => (
              <div key={g.id} className="cardHover" style={cardStyle()}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 8 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: 0 }}>{g.name}</h3>
                  <StatusBadge status={g.visibility} />
                </div>
                <p style={{ fontSize: 13, color: C.txS, margin: "0 0 12px", lineHeight: 1.5 }}>{g.description}</p>
                <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
                  <Badge label={<span className="code-id">{g.courseCode || "General"}</span>} color="var(--brand-primary)" bg="var(--brand-tint)" />
                  <Badge label={`${g.memberCount}/${g.maxMembers}`} color="var(--neutral-text)" bg="var(--neutral-bg)" />
                  {g.isCreator === 1 && <Badge label="Creator" color="var(--warning-text)" bg="var(--warning-bg)" />}
                </div>
                <button type="button" onClick={() => setSelectedGroup(g.id)} style={{ ...btnS, padding: "7px 14px", fontSize: 12 }}>
                  <Eye size={14} aria-hidden="true" /> View Group
                </button>
              </div>
            ))}
          </div>
        ))}

      {tab === "discover" && (
        <div className="uc-grid-2">
          {discoverGroups.map((g) => (
            <div key={g.id} className="cardHover" style={cardStyle()}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 8 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: 0 }}>{g.name}</h3>
                <StatusBadge status={g.visibility} />
              </div>
              <p style={{ fontSize: 13, color: C.txS, margin: "0 0 12px", lineHeight: 1.5 }}>{g.description}</p>
              <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
                <Badge label={<span className="code-id">{g.courseCode || "General"}</span>} color="var(--brand-primary)" bg="var(--brand-tint)" />
                <Badge label={`${g.memberCount}/${g.maxMembers} members`} color="var(--neutral-text)" bg="var(--neutral-bg)" />
              </div>
              {g.isMember === 1 ? (
                <Badge label="Joined" color="var(--success-text)" bg="var(--success-bg)" />
              ) : g.visibility === "private" ? (
                <button type="button" style={{ ...btnS, padding: "7px 14px", fontSize: 12 }}>
                  <Lock size={14} aria-hidden="true" /> Request to Join
                </button>
              ) : (
                <button type="button" onClick={() => handleJoin(g.id)} style={{ ...btnP, padding: "7px 14px", fontSize: 12 }}>
                  <Plus size={14} aria-hidden="true" /> Join Group
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "create" && (
        <div style={{ maxWidth: 540 }}>
          <div style={cardStyle()}>
            <h3 style={{ fontSize: 17, fontWeight: 700, color: C.tx, margin: "0 0 20px" }}>Create New Study Group</h3>
            <FormField label="Group Name" htmlFor="grp-name">
              <input
                id="grp-name"
                style={inp}
                value={newGroup.name}
                onChange={(e) => setNewGroup((g) => ({ ...g, name: e.target.value }))}
                placeholder="e.g. CS401 Algorithms Team"
              />
            </FormField>
            <FormField label="Description" htmlFor="grp-desc">
              <textarea
                id="grp-desc"
                style={{ ...inp, height: 80, resize: "none" }}
                value={newGroup.desc}
                onChange={(e) => setNewGroup((g) => ({ ...g, desc: e.target.value }))}
                placeholder="What will your group study?"
              />
            </FormField>
            <div className="uc-grid-2">
              <FormField label="Course Code" htmlFor="grp-course">
                <input
                  id="grp-course"
                  className="code-id"
                  style={inp}
                  value={newGroup.course}
                  onChange={(e) => setNewGroup((g) => ({ ...g, course: e.target.value }))}
                  placeholder="e.g. CS401"
                />
              </FormField>
              <FormField label="Max Members" htmlFor="grp-max">
                <select
                  id="grp-max"
                  style={inp}
                  value={newGroup.max}
                  onChange={(e) => setNewGroup((g) => ({ ...g, max: e.target.value }))}
                >
                  {[4, 6, 8, 10, 12, 15, 20].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </FormField>
            </div>
            <FormField label="Visibility">
              <div style={{ display: "flex", gap: 10 }}>
                {["public", "private"].map((v) => {
                  const selected = newGroup.visibility === v;
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setNewGroup((g) => ({ ...g, visibility: v }))}
                      style={{
                        flex: 1,
                        padding: "9px 14px",
                        borderRadius: "var(--radius-sm)",
                        border: `1px solid ${selected ? C.brand : C.border}`,
                        background: selected ? C.brandTint : C.surface,
                        color: selected ? C.brand : C.txS,
                        cursor: "pointer",
                        fontWeight: 600,
                        fontSize: 13,
                        textTransform: "capitalize",
                        whiteSpace: "nowrap",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                      }}
                    >
                      {v === "public" ? <Eye size={14} aria-hidden="true" /> : <Lock size={14} aria-hidden="true" />}
                      {v}
                    </button>
                  );
                })}
              </div>
            </FormField>
            <button type="button" onClick={createGroup} style={{ ...btnP, marginTop: 4 }}>
              <Plus size={16} aria-hidden="true" /> Create Group
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
