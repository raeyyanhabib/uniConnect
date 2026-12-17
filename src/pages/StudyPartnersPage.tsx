import { useEffect, useState } from "react";
import { Check, MessageSquare, Search, UserMinus, UserPlus, Users, X } from "lucide-react";
import { api } from "../services/api";
import { C, btnBrand, btnD, btnG, btnP, cardStyle, inp } from "../styles/theme";
import type { User } from "../types";
import { Avatar, Badge, EmptyState, SectionHeader, StarRating, StudentCard, Tabs } from "../components/ui";

interface PartnerRecord extends User {
  id: string;
}

interface PartnerRequest {
  id: string;
  fromName: string;
  fromDept: string;
  fromSemester: string | number;
  createdAt: string;
  avgRating?: number;
}

export function StudyPartnersPage({ onNavigate }: { onNavigate: (p: string) => void }) {
  const [tab, setTab] = useState("search");
  const [searchQuery, setSearchQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [discoverableStudents, setDiscoverableStudents] = useState<PartnerRecord[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<PartnerRequest[]>([]);
  const [myPartners, setMyPartners] = useState<PartnerRecord[]>([]);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [searchRes, reqRes, partRes] = await Promise.all([
          api.get("/api/partners/search"),
          api.get("/api/partners/requests"),
          api.get("/api/partners"),
        ]);
        setDiscoverableStudents(searchRes);
        setIncomingRequests(reqRes);
        setMyPartners(partRes);
      } catch (err) {
        console.error("Failed to load partners data:", err);
      }
    };
    fetchData();
  }, [tab]);

  const sendRequest = async (userId: string) => {
    setFeedback(null);
    try {
      await api.post("/api/partners/requests", { toId: userId });
      setFeedback({ type: "ok", text: "Partner request sent." });
    } catch (err: unknown) {
      setFeedback({ type: "err", text: err instanceof Error ? err.message : "Failed to send request" });
    }
  };

  const handleRequestAction = async (id: string, action: "accept" | "decline") => {
    setFeedback(null);
    try {
      await api.put(`/api/partners/requests/${id}`, { action });
      setIncomingRequests((reqs) => reqs.filter((r) => r.id !== id));
      if (action === "accept") {
        setMyPartners(await api.get("/api/partners"));
        setFeedback({ type: "ok", text: "Study partner request accepted." });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const removePartner = async (partnerId: string) => {
    try {
      await api.delete(`/api/partners/${partnerId}`);
      setMyPartners((pts) => pts.filter((p) => p.id !== partnerId));
    } catch (err) {
      console.error(err);
    }
  };

  const depts = ["All", "Computer Science", "Mathematics", "Physics", "Electrical Engineering"];

  const filtered = discoverableStudents.filter(
    (s) =>
      (deptFilter === "All" || s.department === deptFilter) &&
      (searchQuery === "" ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.department || "").toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const tabs = [
    { id: "search", label: "Search Partners" },
    { id: "requests", label: "Partner Requests", count: incomingRequests.length },
    { id: "partners", label: "My Partners", count: myPartners.length },
  ];

  return (
    <div className="pageAnim uc-page">
      <SectionHeader title="Study Partners" subtitle="Find and connect with students who share your courses" />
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

      {tab === "search" && (
        <div>
          <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
            <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
              <Search size={16} aria-hidden="true" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
              <input
                aria-label="Search partners"
                style={{ ...inp, paddingLeft: 36 }}
                placeholder="Search by name, department, or course..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <select aria-label="Filter by department" style={{ ...inp, width: 200 }} value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
              {depts.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
          <div className="uc-grid-2">
            {filtered.map((student) => (
              <StudentCard
                key={student.id}
                student={student}
                actionEl={
                  student.status === "blocked" ? (
                    <Badge label="Account Blocked" color="var(--danger-text)" bg="var(--danger-bg)" />
                  ) : (
                    <button type="button" onClick={() => sendRequest(student.id)} style={{ ...btnP, padding: "7px 14px", fontSize: 12 }}>
                      <UserPlus size={14} aria-hidden="true" /> Send Request
                    </button>
                  )
                }
              />
            ))}
          </div>
        </div>
      )}

      {tab === "requests" && (
        <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
          {incomingRequests.length === 0 ? (
            <EmptyState icon={Users} title="No pending requests" subtitle="Partner requests will appear here" />
          ) : (
            incomingRequests.map((req, idx) => (
              <div
                key={req.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "16px 20px",
                  borderTop: idx > 0 ? `1px solid ${C.border}` : "none",
                  flexWrap: "wrap",
                }}
              >
                <Avatar name={req.fromName} size={44} />
                <div style={{ flex: 1, minWidth: 180 }}>
                  <p style={{ fontWeight: 700, color: C.tx, margin: 0 }}>{req.fromName}</p>
                  <p style={{ fontSize: 12, color: C.txM, margin: "2px 0 4px" }}>
                    {req.fromDept} (Sem {req.fromSemester})
                  </p>
                  <p style={{ fontSize: 12, color: C.txM, margin: 0 }}>
                    Action needed: waiting for your response since {new Date(req.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <StarRating rating={req.avgRating || 0} />
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" onClick={() => handleRequestAction(req.id, "accept")} style={btnG}>
                    <Check size={14} aria-hidden="true" /> Accept
                  </button>
                  <button type="button" onClick={() => handleRequestAction(req.id, "decline")} style={btnD}>
                    <X size={14} aria-hidden="true" /> Decline
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "partners" && (
        <div className="uc-grid-2">
          {myPartners.map((partner) => (
            <StudentCard
              key={partner.id}
              student={partner}
              actionEl={
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" onClick={() => onNavigate("messages")} style={{ ...btnBrand, padding: "7px 14px", fontSize: 12 }}>
                    <MessageSquare size={14} aria-hidden="true" /> Message
                  </button>
                  <button type="button" aria-label={`Remove ${partner.name}`} onClick={() => removePartner(partner.id)} style={{ ...btnD, padding: "7px 12px", fontSize: 12 }}>
                    <UserMinus size={14} aria-hidden="true" />
                  </button>
                </div>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
