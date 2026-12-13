import { useEffect, useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle,
  Download,
  Edit,
  Flag,
  Image,
  MessageSquare,
  Pause,
  Play,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { api } from "../services/api";
import { C, btnD, btnG, btnP, btnS, cardStyle, inp } from "../styles/theme";
import type { Resource, User } from "../types";
import { Avatar, Badge, EmptyState, FormField, Modal, ResourceCard, SectionHeader, StarRating, StatusBadge, Tabs } from "../components/ui";

interface BorrowRequestItem {
  requestId: string;
  status: string;
  resource: { title: string };
  requester: { name: string };
  requestedDuration: number;
  requestDate: string;
}

interface LendingTransaction {
  transactionId: string;
  resourceTitle: string;
  borrowerName: string;
  ownerId?: string;
  startDate: string;
  returnDate?: string | null;
  status: string;
  rating?: number;
}

export function ResourcesPage({ user: _user }: { user?: User | null }) {
  const [tab, setTab] = useState("browse");
  const [searchQ, setSearchQ] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [showHandover, setShowHandover] = useState(false);
  const [showReview, setShowReview] = useState<LendingTransaction | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [newResource, setNewResource] = useState({
    title: "",
    category: "Book",
    condition: "Good",
    duration: "7",
    description: "",
  });
  const [userRating, setUserRating] = useState(0);

  const [allResources, setAllResources] = useState<Resource[]>([]);
  const [myResources, setMyResources] = useState<Resource[]>([]);
  const [borrowReqs, setBorrowReqs] = useState<BorrowRequestItem[]>([]);
  const [history, setHistory] = useState<LendingTransaction[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const queryParams: string[] = [];
        if (catFilter !== "All") queryParams.push(`category=${catFilter}`);
        if (searchQ) queryParams.push(`q=${searchQ}`);
        const qs = queryParams.length > 0 ? `?${queryParams.join("&")}` : "";

        const [resRes, mineRes, reqsRes, histRes] = await Promise.all([
          api.get(`/api/resources${qs}`),
          api.get("/api/resources/mine"),
          api.get("/api/resources/borrow-requests"),
          api.get("/api/resources/history"),
        ]);
        setAllResources(resRes.map((r: Resource & { id: string }) => ({ ...r, resourceId: r.id })));
        setMyResources(mineRes.map((r: Resource & { id: string }) => ({ ...r, resourceId: r.id })));
        setBorrowReqs(
          reqsRes.map((r: { id: string; status: string; resourceTitle: string; requesterName: string; duration: number; createdAt: string }) => ({
            ...r,
            requestId: r.id,
            resource: { title: r.resourceTitle },
            requester: { name: r.requesterName },
            requestedDuration: r.duration,
            requestDate: new Date(r.createdAt).toLocaleDateString(),
          }))
        );
        setHistory(
          histRes.map((h: LendingTransaction & { id: string }) => ({
            ...h,
            transactionId: h.id,
            startDate: new Date(h.startDate).toLocaleDateString(),
            returnDate: h.returnDate ? new Date(h.returnDate).toLocaleDateString() : null,
          }))
        );
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, [catFilter, searchQ, tab]);

  const cats = ["All", "Book", "Equipment", "Notes"];

  const toggleStatus = async (id: string) => {
    try {
      await api.patch(`/api/resources/${id}/toggle`, {});
      setMyResources((rs) =>
        rs.map((r) => (r.resourceId === id ? { ...r, status: r.status === "paused" ? "available" : "paused" } : r))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const removeResource = async (id: string) => {
    try {
      await api.delete(`/api/resources/${id}`);
      setMyResources((rs) => rs.filter((r) => r.resourceId !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const submitPosting = async () => {
    if (!newResource.title) return alert("Title is required");
    try {
      await api.post("/api/resources", {
        title: newResource.title,
        category: newResource.category,
        condition: newResource.condition,
        maxDays: parseInt(newResource.duration, 10),
        description: newResource.description,
      });
      setTab("myListings");
      setNewResource({ title: "", category: "Book", condition: "Good", duration: "7", description: "" });
    } catch (err) {
      console.error(err);
    }
  };

  const tabs = [
    { id: "browse", label: "Browse" },
    { id: "post", label: "Post Resource" },
    { id: "myListings", label: "My Listings", count: myResources.length },
    { id: "borrowRequests", label: "Borrow Requests", count: borrowReqs.filter((b) => b.status === "pending").length },
    { id: "history", label: "Lending History" },
  ];

  return (
    <div className="pageAnim" style={{ padding: 28, maxWidth: 1120, margin: "0 auto" }}>
      {showHandover && (
        <Modal title="Schedule Campus Handover" onClose={() => setShowHandover(false)}>
          <FormField label="Meeting Location">
            <input style={inp} defaultValue="Library Main Entrance" />
          </FormField>
          <FormField label="Date">
            <input type="date" style={inp} defaultValue="2024-03-13" />
          </FormField>
          <FormField label="Time">
            <input type="time" style={inp} defaultValue="14:00" />
          </FormField>
          <FormField label="Notes (optional)">
            <input style={inp} placeholder="Any special instructions?" />
          </FormField>
          <button onClick={() => setShowHandover(false)} style={{ ...btnP, marginTop: 8, width: "100%", justifyContent: "center" }}>
            <Calendar size={15} /> Confirm Handover
          </button>
        </Modal>
      )}

      {showReview && (
        <Modal title="Rate & Review User" onClose={() => setShowReview(null)}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <Avatar name={showReview.borrowerName} size={44} />
            <div>
              <p style={{ fontWeight: 700, color: C.tx, margin: 0 }}>{showReview.borrowerName}</p>
              <p style={{ fontSize: 12, color: C.txM, margin: "3px 0 0" }}>Returned: {showReview.resourceTitle}</p>
            </div>
          </div>
          <FormField label="Rating">
            <div style={{ display: "flex", gap: 8 }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <button key={i} onClick={() => setUserRating(i)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                  <Star size={28} fill={i <= userRating ? "#F59E0B" : "none"} color={i <= userRating ? "#F59E0B" : "#CBD5E1"} />
                </button>
              ))}
            </div>
          </FormField>
          <FormField label="Comment">
            <textarea style={{ ...inp, height: 80, resize: "none" }} placeholder="How was the experience?" />
          </FormField>
          <button onClick={() => setShowReview(null)} style={{ ...btnP, marginTop: 8, width: "100%", justifyContent: "center" }}>
            <Star size={15} /> Submit Review
          </button>
        </Modal>
      )}

      {showReport && (
        <Modal title="Report Overdue / Damaged Item" onClose={() => setShowReport(false)}>
          <div style={{ padding: "12px 14px", background: "var(--danger-bg)", border: "1px solid var(--danger-border)", borderRadius: 6, marginBottom: 16 }}>
            <p style={{ color: "var(--danger-text)", fontSize: 13, margin: 0 }}>Filing a dispute will notify the admin team and the borrower.</p>
          </div>
          <FormField label="Issue Type">
            <select style={inp}>
              <option>Item returned damaged</option>
              <option>Item not returned (overdue)</option>
              <option>Wrong item returned</option>
              <option>Other</option>
            </select>
          </FormField>
          <FormField label="Description">
            <textarea style={{ ...inp, height: 80, resize: "none" }} placeholder="Describe the issue in detail…" />
          </FormField>
          <button onClick={() => setShowReport(false)} style={{ ...btnD, marginTop: 8, width: "100%", justifyContent: "center" }}>
            <Flag size={15} /> Submit Dispute
          </button>
        </Modal>
      )}

      <SectionHeader title="Resources" subtitle="Lend and borrow campus resources" />
      <Tabs tabs={tabs} active={tab} onSelect={setTab} />

      {tab === "browse" && (
        <div>
          <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
            <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
              <Search size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
              <input style={{ ...inp, paddingLeft: 36 }} placeholder="Search resources…" value={searchQ} onChange={(e) => setSearchQ(e.target.value)} />
            </div>
            <select style={{ ...inp, width: 170 }} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
              {cats.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="uc-grid-2">
            {allResources.map((r) => (
              <ResourceCard
                key={r.resourceId}
                resource={r}
                actionEl={
                  <div style={{ display: "flex", gap: 8 }}>
                    {r.status === "available" && (
                      <button
                        onClick={async () => {
                          try {
                            await api.post(`/api/resources/${r.resourceId}/borrow`, {});
                            alert("Borrow request sent!");
                          } catch (err: unknown) {
                            alert("Error: " + (err instanceof Error ? err.message : "Borrow failed"));
                          }
                        }}
                        style={{ ...btnP, padding: "7px 14px", fontSize: 12 }}
                      >
                        <Download size={14} /> Request Borrow
                      </button>
                    )}
                    <button style={{ ...btnS, padding: "7px 12px", fontSize: 12 }}>
                      <MessageSquare size={14} /> Contact
                    </button>
                  </div>
                }
              />
            ))}
          </div>
        </div>
      )}

      {tab === "post" && (
        <div style={{ maxWidth: 540 }}>
          <div style={cardStyle()}>
            <h3 style={{ fontSize: 17, fontWeight: 700, color: C.tx, margin: "0 0 20px" }}>Post Resource for Lending</h3>
            <FormField label="Title">
              <input
                style={inp}
                value={newResource.title}
                onChange={(e) => setNewResource((r) => ({ ...r, title: e.target.value }))}
                placeholder="e.g. Introduction to Algorithms 4th ed."
              />
            </FormField>
            <div className="uc-grid-2">
              <FormField label="Category">
                <select
                  style={inp}
                  value={newResource.category}
                  onChange={(e) => setNewResource((r) => ({ ...r, category: e.target.value }))}
                >
                  {["Book", "Equipment", "Notes", "Other"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Condition">
                <select
                  style={inp}
                  value={newResource.condition}
                  onChange={(e) => setNewResource((r) => ({ ...r, condition: e.target.value }))}
                >
                  {["Excellent", "Good", "Fair", "Poor"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </FormField>
            </div>
            <FormField label="Max Borrow Duration (days)">
              <input
                type="number"
                style={inp}
                value={newResource.duration}
                onChange={(e) => setNewResource((r) => ({ ...r, duration: e.target.value }))}
                min="1"
                max="30"
              />
            </FormField>
            <FormField label="Description">
              <textarea
                style={{ ...inp, height: 80, resize: "none" }}
                value={newResource.description}
                onChange={(e) => setNewResource((r) => ({ ...r, description: e.target.value }))}
                placeholder="Describe the item…"
              />
            </FormField>
            <FormField label="Upload Image (optional)">
              <div style={{ border: `1px dashed ${C.borderLight}`, borderRadius: 8, padding: "22px 16px", textAlign: "center", background: C.base, cursor: "pointer" }}>
                <Image size={22} color={C.txM} style={{ marginBottom: 6 }} />
                <p style={{ color: C.txM, fontSize: 13, margin: 0 }}>Click or drag to upload an image</p>
              </div>
            </FormField>
            <button onClick={submitPosting} style={{ ...btnP, marginTop: 4 }}>
              <Plus size={16} /> Post Listing
            </button>
          </div>
        </div>
      )}

      {tab === "myListings" && (
        myResources.length === 0 ? (
          <EmptyState icon={Plus} title="No listings yet" subtitle="Post a resource to share with classmates" />
        ) : (
          <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
            {myResources.map((r, idx) => (
              <div
                key={r.resourceId}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  padding: "16px 20px",
                  borderTop: idx > 0 ? `1px solid ${C.border}` : "none",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <p style={{ fontWeight: 700, color: C.tx, margin: 0 }}>{r.title}</p>
                  <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                    <Badge label={r.category} color="var(--brand-primary)" bg="var(--brand-tint)" />
                    <StatusBadge status={r.status} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => toggleStatus(r.resourceId)} style={{ ...btnS, padding: "6px 12px", fontSize: 12 }}>
                    {r.status === "paused" ? <><Play size={13} /> Resume</> : <><Pause size={13} /> Pause</>}
                  </button>
                  <button style={{ ...btnS, padding: "6px 10px", fontSize: 12 }} aria-label="Edit listing">
                    <Edit size={13} />
                  </button>
                  <button onClick={() => removeResource(r.resourceId)} style={{ ...btnD, padding: "6px 10px", fontSize: 12 }} aria-label="Delete listing">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === "borrowRequests" && (
        borrowReqs.length === 0 ? (
          <EmptyState icon={Download} title="No borrow requests" subtitle="Incoming requests for your items will appear here" />
        ) : (
          <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
            {borrowReqs.map((req, idx) => (
              <div
                key={req.requestId}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  padding: "16px 20px",
                  borderTop: idx > 0 ? `1px solid ${C.border}` : "none",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <p style={{ fontWeight: 700, color: C.tx, margin: "0 0 4px" }}>{req.resource.title}</p>
                  <p style={{ fontSize: 13, color: C.txM, margin: 0 }}>
                    Requested by <strong style={{ color: C.tx }}>{req.requester.name}</strong> · {req.requestedDuration} days · {req.requestDate}
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <StatusBadge status={req.status} />
                  {req.status === "pending" && (
                    <>
                      <button
                        onClick={async () => {
                          try {
                            await api.put(`/api/resources/borrow-requests/${req.requestId}`, { action: "approve" });
                            setBorrowReqs((rs) => rs.map((r) => (r.requestId === req.requestId ? { ...r, status: "approved" } : r)));
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        style={btnG}
                      >
                        <Check size={14} /> Approve
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            await api.put(`/api/resources/borrow-requests/${req.requestId}`, { action: "reject" });
                            setBorrowReqs((rs) => rs.map((r) => (r.requestId === req.requestId ? { ...r, status: "rejected" } : r)));
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        style={btnD}
                      >
                        <X size={14} /> Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === "history" && (
        history.length === 0 ? (
          <EmptyState icon={Calendar} title="No lending history" subtitle="Completed and active loans will appear here" />
        ) : (
          <div style={cardStyle({ padding: 0, overflowX: "auto" })}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: C.base }}>
                  {["Resource", "Borrower", "Dates", "Status", "Action"].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "12px 16px",
                        textAlign: "left",
                        fontSize: 11,
                        fontWeight: 700,
                        color: C.txM,
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.transactionId} style={{ borderTop: `1px solid ${C.border}` }}>
                    <td style={{ padding: "14px 16px", fontWeight: 700, fontSize: 13, color: C.tx }}>{h.resourceTitle}</td>
                    <td style={{ padding: "14px 16px", fontSize: 13, color: C.txS }}>{h.borrowerName}</td>
                    <td className="tabular-nums" style={{ padding: "14px 16px", fontSize: 12, color: C.txM }}>
                      {h.startDate} → {h.returnDate || "Active"}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <StatusBadge status={h.status} />
                      {h.rating && (
                        <div style={{ marginTop: 6 }}>
                          <StarRating rating={h.rating} />
                        </div>
                      )}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      {h.status === "active" && _user?.userId === h.ownerId && (
                        <button
                          onClick={async () => {
                            try {
                              await api.put(`/api/resources/transactions/${h.transactionId}/return`, {});
                            } catch (err) {
                              console.error(err);
                            }
                          }}
                          style={{ ...btnG, padding: "6px 12px", fontSize: 12 }}
                        >
                          <CheckCircle size={14} /> Mark Returned
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
}
