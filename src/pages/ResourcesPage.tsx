import { useEffect, useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle,
  Download,
  Image,
  MessageSquare,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { api } from "../services/api";
import { C, btnD, btnG, btnP, btnS, cardStyle, inp } from "../styles/theme";
import type { Resource, User } from "../types";
import { Badge, EmptyState, FormField, ResourceCard, SectionHeader, StarRating, StatusBadge, Tabs } from "../components/ui";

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
  const [newResource, setNewResource] = useState({
    title: "",
    category: "Book",
    condition: "Good",
    duration: "7",
    description: "",
  });
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [allResources, setAllResources] = useState<Resource[]>([]);
  const [myResources, setMyResources] = useState<Resource[]>([]);
  const [borrowReqs, setBorrowReqs] = useState<BorrowRequestItem[]>([]);
  const [history, setHistory] = useState<LendingTransaction[]>([]);

  // Poll all resource feeds so listings and request updates sync across accounts
  useEffect(() => {
    const fetchData = async () => {
      try {
        const queryParams: string[] = [];
        if (catFilter !== "All") queryParams.push(`category=${catFilter}`);
        if (searchQ) queryParams.push(`q=${encodeURIComponent(searchQ)}`);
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

  // Toggle listing visibility between available and paused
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

  // Delete an owned listing
  const removeResource = async (id: string) => {
    try {
      await api.delete(`/api/resources/${id}`);
      setMyResources((rs) => rs.filter((r) => r.resourceId !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // Create a new resource listing visible to all accounts
  const submitPosting = async () => {
    setFeedback(null);
    if (!newResource.title.trim()) {
      setFeedback({ type: "err", text: "Please enter a resource title." });
      return;
    }
    try {
      await api.post("/api/resources", {
        title: newResource.title,
        category: newResource.category,
        description: newResource.description,
      });
      setTab("myListings");
      setNewResource({ title: "", category: "Book", condition: "Good", duration: "7", description: "" });
      setFeedback({ type: "ok", text: "Resource posted and shared across campus." });
    } catch (err: unknown) {
      setFeedback({ type: "err", text: err instanceof Error ? err.message : "Failed to post resource" });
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
    <div className="pageAnim uc-page">
      <SectionHeader title="Resources" subtitle="Lend and borrow campus resources" />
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

      {tab === "browse" && (
        <div>
          <p style={{ fontSize: 13, color: C.txM, margin: "0 0 14px" }}>
            Listings display student names and campus handles only. Personal email and contact details stay private during exchanges.
          </p>
          <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
            <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
              <Search size={16} aria-hidden="true" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
              <input
                aria-label="Search resources"
                style={{ ...inp, paddingLeft: 36 }}
                placeholder="Search resources..."
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
              />
            </div>
            <select aria-label="Filter by category" style={{ ...inp, width: 170 }} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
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
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {r.status === "available" && r.ownerId !== _user?.userId && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await api.post(`/api/resources/${r.resourceId}/borrow`, {});
                            setFeedback({ type: "ok", text: `Borrow request sent for "${r.title}".` });
                          } catch (err: unknown) {
                            setFeedback({ type: "err", text: err instanceof Error ? err.message : "Borrow failed" });
                          }
                        }}
                        style={{ ...btnP, padding: "7px 14px", fontSize: 12 }}
                      >
                        <Download size={14} aria-hidden="true" /> Request Borrow
                      </button>
                    )}
                    <button type="button" style={{ ...btnS, padding: "7px 12px", fontSize: 12 }}>
                      <MessageSquare size={14} aria-hidden="true" /> Contact Owner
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
            <FormField label="Title" htmlFor="res-title">
              <input
                id="res-title"
                style={inp}
                value={newResource.title}
                onChange={(e) => setNewResource((r) => ({ ...r, title: e.target.value }))}
                placeholder="e.g. Introduction to Algorithms 4th ed."
              />
            </FormField>
            <div className="uc-grid-2">
              <FormField label="Category" htmlFor="res-category">
                <select
                  id="res-category"
                  style={inp}
                  value={newResource.category}
                  onChange={(e) => setNewResource((r) => ({ ...r, category: e.target.value }))}
                >
                  {["Book", "Equipment", "Notes", "Other"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Condition" htmlFor="res-condition">
                <select
                  id="res-condition"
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
            <FormField label="Max Borrow Duration (days)" htmlFor="res-duration">
              <input
                id="res-duration"
                type="number"
                style={inp}
                value={newResource.duration}
                onChange={(e) => setNewResource((r) => ({ ...r, duration: e.target.value }))}
                min="1"
                max="30"
              />
            </FormField>
            <FormField label="Description" htmlFor="res-desc">
              <textarea
                id="res-desc"
                style={{ ...inp, height: 80, resize: "none" }}
                value={newResource.description}
                onChange={(e) => setNewResource((r) => ({ ...r, description: e.target.value }))}
                placeholder="Describe the item..."
              />
            </FormField>
            <FormField label="Upload Image (optional)">
              <div style={{ border: `1px dashed ${C.borderLight}`, borderRadius: "var(--radius-md)", padding: "22px 16px", textAlign: "center", background: C.base }}>
                <Image size={22} color={C.txM} aria-hidden="true" style={{ marginBottom: 6 }} />
                <p style={{ color: C.txM, fontSize: 13, margin: 0 }}>Optional image reference</p>
              </div>
            </FormField>
            <button type="button" onClick={submitPosting} style={{ ...btnP, marginTop: 4 }}>
              <Plus size={16} aria-hidden="true" /> Post Listing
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
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontWeight: 700, color: C.tx, margin: 0 }}>{r.title}</p>
                  <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                    <Badge label={r.category} color="var(--brand-primary)" bg="var(--brand-tint)" />
                    <StatusBadge status={r.status} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" onClick={() => toggleStatus(r.resourceId)} style={{ ...btnS, padding: "6px 12px", fontSize: 12 }}>
                    {r.status === "paused" ? <><Play size={13} aria-hidden="true" /> Resume</> : <><Pause size={13} aria-hidden="true" /> Pause</>}
                  </button>
                  <button type="button" onClick={() => removeResource(r.resourceId)} style={{ ...btnD, padding: "6px 10px", fontSize: 12 }} aria-label={`Delete ${r.title}`}>
                    <Trash2 size={13} aria-hidden="true" />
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
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontWeight: 700, color: C.tx, margin: "0 0 4px" }}>{req.resource.title}</p>
                  <p style={{ fontSize: 13, color: C.txM, margin: 0 }}>
                    {req.status === "pending" ? "Action needed: requested by " : "Requested by "}
                    <strong style={{ color: C.tx }}>{req.requester.name}</strong> for {req.requestedDuration} days on {req.requestDate}
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <StatusBadge status={req.status} />
                  {req.status === "pending" && (
                    <>
                      <button
                        type="button"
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
                        <Check size={14} aria-hidden="true" /> Approve
                      </button>
                      <button
                        type="button"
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
                        <X size={14} aria-hidden="true" /> Reject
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
          <div style={cardStyle({ padding: 0, overflow: "hidden" })}>
            <div tabIndex={0} role="region" aria-labelledby="lending-history-caption" className="uc-table-wrap">
              <table className="uc-table">
                <caption id="lending-history-caption" className="visually-hidden">
                  Campus lending history and active return status
                </caption>
                <thead>
                  <tr style={{ background: C.base }}>
                    {["Resource", "Borrower", "Dates", "Status", "Action"].map((h) => (
                      <th
                        key={h}
                        scope="col"
                        style={{
                          padding: "12px 16px",
                          textAlign: "left",
                          fontSize: 12,
                          fontWeight: 700,
                          color: C.txM,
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
                      <td data-label="Resource" style={{ padding: "14px 16px", fontWeight: 700, fontSize: 13, color: C.tx }}>
                        {h.resourceTitle}
                      </td>
                      <td data-label="Borrower" style={{ padding: "14px 16px", fontSize: 13, color: C.txS }}>
                        {h.borrowerName}
                      </td>
                      <td data-label="Dates" className="tabular-nums" style={{ padding: "14px 16px", fontSize: 12, color: C.txM }}>
                        {h.returnDate ? `${h.startDate} to ${h.returnDate}` : `Borrowed ${h.startDate} (return pending)`}
                      </td>
                      <td data-label="Status" style={{ padding: "14px 16px" }}>
                        <StatusBadge status={h.status} />
                        {h.rating && (
                          <div style={{ marginTop: 6 }}>
                            <StarRating rating={h.rating} />
                          </div>
                        )}
                      </td>
                      <td data-label="Action" style={{ padding: "14px 16px" }}>
                        {h.status === "active" && _user?.userId === h.ownerId && (
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await api.put(`/api/resources/transactions/${h.transactionId}/return`, {});
                              } catch (err) {
                                console.error(err);
                              }
                            }}
                            style={{ ...btnG, padding: "6px 12px", fontSize: 12 }}
                          >
                            <CheckCircle size={14} aria-hidden="true" /> Mark Returned
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}
    </div>
  );
}
