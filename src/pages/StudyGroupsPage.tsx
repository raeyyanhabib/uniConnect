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
    if (!newGroup.name) return alert("Group name required");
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
    } catch (err) {
      console.error(err);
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
    if (!grp) return <div style={{ padding: 28, color: C.txM }}>Loading group details...</div>;
    return (
      <div className="pageAnim" style={{ padding: 28, maxWidth: 860, margin: "0 auto" }}>
        <button onClick={() => setSelectedGroup(null)} style={{ ...btnS, marginBottom: 18, padding: "7px 14px", fontSize: 13 }}>
          <ArrowLeft size={15} /> Back to Groups
        </button>

        <div style={{ ...cardStyle(), marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: 0 }}>{grp.name}</h2>
              <p style={{ color: C.txS, fontSize: 13, margin: "6px 0 0" }}>{grp.description}</p>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <StatusBadge status={grp.visibility || "public"} />
              {grp.isCreator === 1 && <Badge label="Creator" color="var(--warning-text)" bg="var(--warning-bg)" />}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Badge label={grp.courseCode || "General"} color="var(--brand-primary)" bg="var(--brand-tint)" />
            <Badge label={`${grp.memberCount}/${grp.maxMembers} members`} color="var(--neutral-text)" bg="var(--neutral-bg)" />
          </div>
        </div>

        <div className="uc-grid-2">
          <div style={cardStyle()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: 0 }}>
                Members ({grp.members?.length || 0})
              </h3>
              {grp.isCreator === 1 && (
                <button style={{ ...btnS, padding: "5px 10px", fontSize: 12 }}>
                  <UserPlus size={13} /> Invite
                </button>
              )}
            </div>
            {grp.members?.map((m) => (
              <div
                key={m.id}
                style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: `1px solid ${C.border}` }}
              >
                <Avatar name={m.name} size={32} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: C.tx, margin: 0 }}>{m.name}</p>
                  <p style={{ fontSize: 11, color: C.txM, margin: 0 }}>{m.department}</p>
                </div>
                {m.id === user?.userId && <Badge label="You" color="var(--brand-primary)" bg="var(--brand-tint)" />}
                {grp.isCreator === 1 && m.id !== user?.userId && (
                  <button
                    onClick={() => removeMember(m.id)}
                    style={{ background: "none", border: "none", color: "#DC2626", cursor: "pointer", padding: 4 }}
                  >
                    <UserMinus size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div style={cardStyle()}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: C.tx, margin: "0 0 14px" }}>Announcements</h3>
            {grp.isCreator === 1 && (
              <div style={{ marginBottom: 16 }}>
                <textarea
                  style={{ ...inp, height: 72, resize: "none", fontSize: 13 }}
                  value={newAnnouncement}
                  onChange={(e) => setNewAnnouncement(e.target.value)}
                  placeholder="Post an announcement…"
                />
                <button onClick={postAnnouncement} style={{ ...btnP, marginTop: 8, padding: "7px 14px", fontSize: 12 }}>
                  <Send size={13} /> Post Announcement
                </button>
              </div>
            )}
            {(grp.announcements?.length ?? 0) === 0 ? (
              <EmptyState icon={Volume2} title="No announcements yet" subtitle="" />
            ) : (
              grp.announcements?.map((a) => (
                <div
                  key={a.id}
                  style={{ padding: "12px 14px", background: C.base, borderRadius: 8, border: `1px solid ${C.border}`, marginBottom: 10 }}
                >
                  <p style={{ fontSize: 13, color: C.tx, margin: "0 0 6px", lineHeight: 1.5 }}>{a.content}</p>
                  <p style={{ fontSize: 11, color: C.txM, margin: 0 }}>
                    {a.authorName} ({new Date(a.createdAt).toLocaleDateString()})
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {grp.isCreator === 0 && (
          <button onClick={() => handleLeave(grp.id)} style={{ ...btnD, marginTop: 20 }}>
            <LogOut size={14} /> Leave Group
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="pageAnim" style={{ padding: 28, maxWidth: 1120, margin: "0 auto" }}>
      <SectionHeader title="Study Groups" subtitle="Collaborate with classmates on shared courses" />
      <Tabs tabs={tabs} active={tab} onSelect={setTab} />
      {tab === "myGroups" &&
        (myGroups.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="You haven't joined any groups"
            subtitle="Discover groups to join"
            action={
              <button onClick={() => setTab("discover")} style={btnP}>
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
                  <Badge label={g.courseCode || "General"} color="var(--brand-primary)" bg="var(--brand-tint)" />
                  <Badge label={`${g.memberCount}/${g.maxMembers}`} color="var(--neutral-text)" bg="var(--neutral-bg)" />
                  {g.isCreator === 1 && <Badge label="Creator" color="var(--warning-text)" bg="var(--warning-bg)" />}
                </div>
                <button onClick={() => setSelectedGroup(g.id)} style={{ ...btnS, padding: "7px 14px", fontSize: 12 }}>
                  <Eye size={14} /> View Group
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
                <Badge label={g.courseCode || "General"} color="var(--brand-primary)" bg="var(--brand-tint)" />
                <Badge label={`${g.memberCount}/${g.maxMembers} members`} color="var(--neutral-text)" bg="var(--neutral-bg)" />
              </div>
              {g.isMember === 1 ? (
                <Badge label="Joined" color="var(--success-text)" bg="var(--success-bg)" />
              ) : g.visibility === "private" ? (
                <button style={{ ...btnS, padding: "7px 14px", fontSize: 12 }}>
                  <Lock size={14} /> Request to Join
                </button>
              ) : (
                <button onClick={() => handleJoin(g.id)} style={{ ...btnP, padding: "7px 14px", fontSize: 12 }}>
                  <Plus size={14} /> Join Group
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
            <FormField label="Group Name">
              <input
                style={inp}
                value={newGroup.name}
                onChange={(e) => setNewGroup((g) => ({ ...g, name: e.target.value }))}
                placeholder="e.g. CS401 Algorithms Team"
              />
            </FormField>
            <FormField label="Description">
              <textarea
                style={{ ...inp, height: 80, resize: "none" }}
                value={newGroup.desc}
                onChange={(e) => setNewGroup((g) => ({ ...g, desc: e.target.value }))}
                placeholder="What will your group study?"
              />
            </FormField>
            <div className="uc-grid-2">
              <FormField label="Course Code">
                <input
                  style={inp}
                  value={newGroup.course}
                  onChange={(e) => setNewGroup((g) => ({ ...g, course: e.target.value }))}
                  placeholder="e.g. CS401"
                />
              </FormField>
              <FormField label="Max Members">
                <select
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
                      onClick={() => setNewGroup((g) => ({ ...g, visibility: v }))}
                      style={{
                        flex: 1,
                        padding: "9px 14px",
                        borderRadius: 6,
                        border: `1px solid ${selected ? C.brand : C.border}`,
                        background: selected ? C.brandTint : C.surface,
                        color: selected ? C.brand : C.txS,
                        cursor: "pointer",
                        fontWeight: 600,
                        fontSize: 13,
                        textTransform: "capitalize",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                      }}
                    >
                      {v === "public" ? <Eye size={14} /> : <Lock size={14} />}
                      {v}
                    </button>
                  );
                })}
              </div>
            </FormField>
            <button onClick={createGroup} style={{ ...btnP, marginTop: 4 }}>
              <Plus size={16} /> Create Group
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
