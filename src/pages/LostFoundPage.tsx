import { useEffect, useState } from "react";
import { Check, Flag, Image, MapPin, MessageSquare, Plus } from "lucide-react";
import { api } from "../services/api";
import { C, btnG, btnP, btnS, cardStyle, inp } from "../styles/theme";
import { Badge, FormField, Modal, SectionHeader, StatusBadge } from "../components/ui";

interface LostFoundItem {
  itemId: string;
  type: string;
  description: string;
  location: string;
  dateReported: string;
  status: string;
  reporter: string;
}

export function LostFoundPage() {
  const [items, setItems] = useState<LostFoundItem[]>([]);
  const [filter, setFilter] = useState("All");
  const [showReport, setShowReport] = useState(false);
  const [reportType, setReportType] = useState("Lost");
  const [descInput, setDescInput] = useState("");
  const [locInput, setLocInput] = useState("");

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const res = await api.get("/api/lost-found");
        setItems(
          res.map((x: { id: string; type: string; description: string; location: string; createdAt: string; status: string; reporterName: string }) => ({
            itemId: x.id,
            type: x.type,
            description: x.description,
            location: x.location,
            dateReported: new Date(x.createdAt).toLocaleDateString(),
            status: x.status,
            reporter: x.reporterName,
          }))
        );
      } catch (err) {
        console.error(err);
      }
    };
    fetchItems();
    const interval = setInterval(fetchItems, 3000);
    return () => clearInterval(interval);
  }, []);

  const submitReport = async () => {
    if (!descInput || !locInput) return alert("Description and Location are required");
    try {
      await api.post("/api/lost-found", { type: reportType, description: descInput, location: locInput });
      setShowReport(false);
      setDescInput("");
      setLocInput("");
    } catch (err) {
      console.error(err);
    }
  };

  const resolveItem = async (id: string) => {
    try {
      await api.put(`/api/lost-found/${id}/resolve`);
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = items.filter(
    (i) => filter === "All" || i.type === filter || (filter === "Open" ? i.status === "open" : i.status === "resolved")
  );

  return (
    <div className="pageAnim" style={{ padding: 28, maxWidth: 1120, margin: "0 auto" }}>
      {showReport && (
        <Modal title={`Report ${reportType} Item`} onClose={() => setShowReport(false)}>
          <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
            {["Lost", "Found"].map((t) => {
              const selected = reportType === t;
              return (
                <button
                  key={t}
                  onClick={() => setReportType(t)}
                  style={{
                    flex: 1,
                    padding: "9px 16px",
                    borderRadius: 6,
                    border: `1px solid ${selected ? C.brand : C.border}`,
                    background: selected ? C.brandTint : C.surface,
                    color: selected ? C.brand : C.txS,
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: 13,
                  }}
                >
                  {t}
                </button>
              );
            })}
          </div>
          <FormField label="Description">
            <textarea
              style={{ ...inp, height: 80, resize: "none" }}
              value={descInput}
              onChange={(e) => setDescInput(e.target.value)}
              placeholder="Describe the item in detail (color, brand, features)…"
            />
          </FormField>
          <FormField label="Location">
            <input
              style={inp}
              value={locInput}
              onChange={(e) => setLocInput(e.target.value)}
              placeholder="Where was it lost/found?"
            />
          </FormField>
          <FormField label="Upload Image (optional)">
            <div style={{ border: `1px dashed ${C.borderLight}`, borderRadius: 8, padding: "18px 16px", textAlign: "center", background: C.base, cursor: "pointer" }}>
              <Image size={20} color={C.txM} style={{ marginBottom: 6 }} />
              <p style={{ color: C.txM, fontSize: 12, margin: 0 }}>Click to upload image</p>
            </div>
          </FormField>
          <button onClick={submitReport} style={{ ...btnP, marginTop: 8, width: "100%", justifyContent: "center" }}>
            <Flag size={15} /> Submit Report
          </button>
        </Modal>
      )}

      <SectionHeader
        title="Lost & Found"
        subtitle="Help reunite students with their belongings"
        action={
          <button onClick={() => setShowReport(true)} style={btnP}>
            <Plus size={16} /> Report Item
          </button>
        }
      />

      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {["All", "Lost", "Found", "Open"].map((f) => {
          const selected = filter === f;
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: "7px 14px",
                borderRadius: 6,
                border: `1px solid ${selected ? C.brand : C.border}`,
                background: selected ? C.brandTint : C.surface,
                color: selected ? C.brand : C.txS,
                cursor: "pointer",
                fontSize: 13,
                fontWeight: selected ? 700 : 500,
              }}
            >
              {f}
            </button>
          );
        })}
      </div>

      <div className="uc-grid-2">
        {filtered.map((item) => (
          <div
            key={item.itemId}
            className="cardHover"
            style={{
              ...cardStyle(),
              borderLeft: `3px solid ${item.type === "Lost" ? "#DC2626" : "#059669"}`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Badge
                  label={item.type}
                  color={item.type === "Lost" ? "var(--danger-text)" : "var(--success-text)"}
                  bg={item.type === "Lost" ? "var(--danger-bg)" : "var(--success-bg)"}
                />
                <StatusBadge status={item.status} />
              </div>
              <span className="tabular-nums" style={{ fontSize: 11, color: C.txM }}>
                {item.dateReported}
              </span>
            </div>
            <p style={{ fontSize: 14, color: C.tx, margin: "0 0 8px", fontWeight: 600, lineHeight: 1.5 }}>{item.description}</p>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14 }}>
              <MapPin size={13} color={C.txM} />
              <span style={{ fontSize: 12, color: C.txM }}>{item.location}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 12, color: C.txM }}>Reported by: {item.reporter}</span>
              {item.status === "open" && (
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => resolveItem(item.itemId)} style={{ ...btnG, padding: "5px 12px", fontSize: 12 }}>
                    <Check size={13} /> Mark Resolved
                  </button>
                  <button style={{ ...btnS, padding: "5px 12px", fontSize: 12 }}>
                    <MessageSquare size={13} /> Contact
                  </button>
                </div>
              )}
              {item.status === "resolved" && <Badge label="Reunited" color="var(--success-text)" bg="var(--success-bg)" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
