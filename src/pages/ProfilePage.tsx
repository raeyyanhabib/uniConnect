import { useEffect, useState } from "react";
import { Check, KeyRound, Layers, Package, ToggleLeft, ToggleRight, Users, X } from "lucide-react";
import { api } from "../services/api";
import { C, btnP, btnS, cardStyle, inp } from "../styles/theme";
import type { User } from "../types";
import { Avatar, FormField, StarRating, Tabs } from "../components/ui";

export function ProfilePage({
  user,
  onUserUpdate,
}: {
  user: User;
  onNavigate?: (page: string) => void;
  onUserUpdate?: (updated: Partial<User>) => void;
}) {
  const [profile, setProfile] = useState<User & { avgRating?: number }>(user);
  const [stats, setStats] = useState({ partners: 0, groups: 0, resources: 0 });
  const [tab, setTab] = useState("view");
  const [editForm, setEditForm] = useState({
    name: user.name,
    username: user.username || "",
    bio: user.bio || "",
    dept: user.department || "",
    semester: String(user.semester || ""),
  });
  const [privacySettings, setPrivacySettings] = useState<Record<string, boolean | string>>({
    showEmail: false,
    showDept: true,
    showSemester: true,
    showRating: true,
    allowPartnerRequests: true,
    profileVisibility: "public",
  });
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Load user profile and real summary counts
  useEffect(() => {
    Promise.all([api.get("/api/users/me"), api.get("/api/users/dashboard")])
      .then(([data, dash]) => {
        setProfile(data);
        setEditForm({
          name: data.name,
          username: data.username || "",
          bio: data.bio || "",
          dept: data.department || "",
          semester: String(data.semester || ""),
        });
        setPrivacySettings({
          showEmail: data.showEmail === 1,
          showDept: data.showDept === 1,
          showSemester: data.showSemester === 1,
          showRating: data.showRating === 1,
          allowPartnerRequests: data.allowRequests === 1,
          profileVisibility: data.visibility || "public",
        });
        if (dash?.stats) {
          setStats({
            partners: dash.stats.partners,
            groups: dash.stats.groups,
            resources: dash.stats.resources,
          });
        }
      })
      .catch(console.error);
  }, []);

  const upd = (k: string, v: string) => setEditForm((f) => ({ ...f, [k]: v }));
  const togglePrivacy = (k: string) => setPrivacySettings((p) => ({ ...p, [k]: !p[k] }));
  const depts = [
    "Computer Science",
    "Mathematics",
    "Physics",
    "Electrical Engineering",
    "Mechanical Engineering",
    "Chemistry",
    "Economics",
  ];
  const tabs = [
    { id: "view", label: "My Profile" },
    { id: "edit", label: "Edit Profile" },
    { id: "privacy", label: "Privacy Settings" },
  ];

  // Save edited display name, username, bio, department, and semester
  const saveProfile = async () => {
    setStatusMsg(null);
    try {
      const payload: Record<string, string> = {
        displayName: editForm.name,
        bio: editForm.bio,
        department: editForm.dept,
        semester: editForm.semester,
      };
      if (editForm.username.trim()) {
        payload.username = editForm.username.trim();
      }
      const updated = await api.put("/api/users/me", payload);
      setProfile((p) => ({ ...p, ...updated }));
      onUserUpdate?.({
        name: updated.name,
        username: updated.username,
        department: updated.department,
        semester: updated.semester,
        bio: updated.bio,
      });
      setStatusMsg({ type: "ok", text: "Profile updated." });
      setTab("view");
    } catch (err: unknown) {
      setStatusMsg({ type: "err", text: err instanceof Error ? err.message : "Failed to save profile" });
    }
  };

  // Save privacy visibility preference
  const savePrivacy = async () => {
    setStatusMsg(null);
    try {
      await api.put("/api/users/me", {
        privacyHideProfile: privacySettings.profileVisibility === "private",
      });
      setStatusMsg({ type: "ok", text: "Privacy settings saved." });
    } catch (err: unknown) {
      setStatusMsg({ type: "err", text: err instanceof Error ? err.message : "Failed to save privacy settings" });
    }
  };

  // Change password with current password check
  const updatePassword = async () => {
    setStatusMsg(null);
    try {
      await api.put("/api/users/password", pwForm);
      setPwForm({ currentPassword: "", newPassword: "" });
      setStatusMsg({ type: "ok", text: "Password updated successfully." });
    } catch (err: unknown) {
      setStatusMsg({ type: "err", text: err instanceof Error ? err.message : "Password update failed" });
    }
  };

  return (
    <div className="pageAnim uc-page-narrow">
      <Tabs tabs={tabs} active={tab} onSelect={(t) => { setStatusMsg(null); setTab(t); }} />
      {statusMsg && (
        <div
          role={statusMsg.type === "err" ? "alert" : "status"}
          style={{
            marginBottom: 16,
            padding: "10px 14px",
            borderRadius: "var(--radius-sm)",
            fontSize: 13,
            fontWeight: 600,
            background: statusMsg.type === "ok" ? C.successBg : C.dangerBg,
            color: statusMsg.type === "ok" ? C.successText : C.dangerText,
            border: `1px solid ${statusMsg.type === "ok" ? C.successBorder : C.dangerBorder}`,
          }}
        >
          {statusMsg.text}
        </div>
      )}

      {tab === "view" && (
        <div>
          <div style={{ ...cardStyle(), display: "flex", gap: 20, alignItems: "flex-start", marginBottom: 16, flexWrap: "wrap" }}>
            <Avatar name={profile.name} size={68} />
            <div style={{ flex: 1, minWidth: 200 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: 0 }}>{profile.name}</h2>
              {profile.username && (
                <p className="code-id" style={{ color: C.brand, fontSize: 13, fontWeight: 600, margin: "2px 0 0" }}>
                  @{profile.username}
                </p>
              )}
              <p style={{ color: C.txM, fontSize: 14, margin: "4px 0 8px" }}>
                {profile.department}, Semester {profile.semester}
              </p>
              <StarRating rating={profile.avgRating || 0} />
              <p style={{ fontSize: 14, color: C.txS, margin: "12px 0 0", lineHeight: 1.6 }}>{profile.bio}</p>
            </div>
          </div>
          <div className="uc-grid-3">
            {[
              { label: "Study Partners", value: stats.partners, icon: Users },
              { label: "Study Groups", value: stats.groups, icon: Layers },
              { label: "Resources Listed", value: stats.resources, icon: Package },
            ].map((s) => (
              <div key={s.label} style={cardStyle({ textAlign: "center", padding: 16 })}>
                <s.icon size={20} color={C.brand} aria-hidden="true" style={{ marginBottom: 8 }} />
                <p className="tabular-nums" style={{ fontSize: 24, fontWeight: 700, color: C.tx, margin: 0 }}>{s.value}</p>
                <p style={{ fontSize: 12, color: C.txM, margin: "4px 0 0" }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "edit" && (
        <div style={cardStyle()}>
          <h3 style={{ fontSize: 17, fontWeight: 700, color: C.tx, margin: "0 0 20px" }}>Edit Profile</h3>
          <div className="uc-grid-2">
            <FormField label="Display Name" htmlFor="prof-name">
              <input id="prof-name" style={inp} value={editForm.name} onChange={(e) => upd("name", e.target.value)} />
            </FormField>
            <FormField label="Username (handle)" htmlFor="prof-username">
              <input id="prof-username" className="code-id" style={inp} value={editForm.username} onChange={(e) => upd("username", e.target.value)} placeholder="e.g. raeyyan" />
            </FormField>
          </div>
          <FormField label="Bio" htmlFor="prof-bio">
            <textarea
              id="prof-bio"
              style={{ ...inp, height: 90, resize: "vertical", lineHeight: 1.5 }}
              value={editForm.bio}
              onChange={(e) => upd("bio", e.target.value)}
            />
          </FormField>
          <div className="uc-grid-2">
            <FormField label="Department" htmlFor="prof-dept">
              <select id="prof-dept" style={inp} value={editForm.dept} onChange={(e) => upd("dept", e.target.value)}>
                {depts.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Current Semester" htmlFor="prof-sem">
              <select id="prof-sem" style={inp} value={editForm.semester} onChange={(e) => upd("semester", e.target.value)}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button type="button" onClick={saveProfile} style={btnP}>
              <Check size={15} aria-hidden="true" /> Save Profile
            </button>
            <button type="button" style={btnS} onClick={() => setTab("view")}>
              <X size={15} aria-hidden="true" /> Cancel
            </button>
          </div>
        </div>
      )}

      {tab === "privacy" && (
        <div style={cardStyle()}>
          <h3 style={{ fontSize: 17, fontWeight: 700, color: C.tx, margin: "0 0 4px" }}>Privacy Settings</h3>
          <p style={{ color: C.txM, fontSize: 13, marginBottom: 20 }}>
            Personal email and contact info are hidden from public listings and partner cards.
          </p>
          {[
            { key: "showEmail", label: "Show email address", desc: "Keep hidden by default on campus exchanges" },
            { key: "showDept", label: "Show department", desc: "Display your department on your profile" },
            { key: "showSemester", label: "Show semester", desc: "Display your current semester" },
            { key: "showRating", label: "Show rating", desc: "Allow others to see your average rating" },
            {
              key: "allowPartnerRequests",
              label: "Allow partner requests",
              desc: "Let other students send you study partner requests",
            },
          ].map((s) => {
            const pressed = Boolean(privacySettings[s.key]);
            return (
              <div
                key={s.key}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "14px 0",
                  borderBottom: `1px solid ${C.border}`,
                  gap: 12,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: 14, fontWeight: 600, color: C.tx, margin: 0 }}>{s.label}</p>
                  <p style={{ fontSize: 12, color: C.txM, margin: "3px 0 0" }}>{s.desc}</p>
                </div>
                <button
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => togglePrivacy(s.key)}
                  aria-label={s.label}
                  style={{ background: "none", border: "none", cursor: "pointer", color: pressed ? C.brand : C.txM, flexShrink: 0 }}
                >
                  {pressed ? <ToggleRight size={28} aria-hidden="true" /> : <ToggleLeft size={28} aria-hidden="true" />}
                </button>
              </div>
            );
          })}
          <div style={{ marginTop: 20 }}>
            <FormField label="Profile Visibility" htmlFor="prof-visibility">
              <select
                id="prof-visibility"
                style={{ ...inp, maxWidth: 260 }}
                value={String(privacySettings.profileVisibility)}
                onChange={(e) => setPrivacySettings((p) => ({ ...p, profileVisibility: e.target.value }))}
              >
                <option value="public">Public: Visible to all students</option>
                <option value="partners">Partners Only</option>
                <option value="private">Private: Hidden</option>
              </select>
            </FormField>
            <button type="button" onClick={savePrivacy} style={{ ...btnP, marginTop: 4 }}>
              <Check size={15} aria-hidden="true" /> Save Privacy Settings
            </button>
          </div>
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: `1px solid ${C.border}` }}>
            <h3 style={{ fontSize: 17, fontWeight: 700, color: C.tx, margin: "0 0 4px" }}>Change Password</h3>
            <p style={{ color: C.txM, fontSize: 13, marginBottom: 16 }}>Update your account security credentials.</p>
            <FormField label="Current Password" htmlFor="pw-current">
              <input
                id="pw-current"
                type="password"
                autoComplete="current-password"
                style={{ ...inp, maxWidth: 320 }}
                placeholder="Current password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
              />
            </FormField>
            <FormField label="New Password" htmlFor="pw-new">
              <input
                id="pw-new"
                type="password"
                autoComplete="new-password"
                style={{ ...inp, maxWidth: 320 }}
                placeholder="Min 3 characters"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
              />
            </FormField>
            <button type="button" style={{ ...btnP, marginTop: 8 }} onClick={updatePassword}>
              <KeyRound size={15} aria-hidden="true" /> Update Password
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
