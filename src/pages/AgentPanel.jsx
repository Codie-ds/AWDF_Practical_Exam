import { useState } from "react";
import { Activity, CheckCircle2, ClipboardList, MapPin, Package, Truck } from "lucide-react";
import { apiRequest } from "../services/api";

const transitions = {
  booked: "in-transit",
  "in-transit": "out-for-delivery",
  "out-for-delivery": "delivered",
};

export default function AgentPanel() {
  const [parcelId, setParcelId] = useState("");
  const [currentStatus, setCurrentStatus] = useState("booked");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError(""); setMessage(""); setLoading(true);
    try {
      const { response, data } = await apiRequest(`/api/v1/parcels/${encodeURIComponent(parcelId.trim())}/status`, {
        method: "PATCH", authRequired: true,
        body: JSON.stringify({ status: transitions[currentStatus] }),
      });
      if (!response.ok) throw new Error(data.message || "Unable to update parcel status.");
      setMessage(`${data.message} Tracking ID: ${data.parcel.trackingId}. Current status: ${data.parcel.status}.`);
      setParcelId("");
    } catch (err) { setError(err.message || "Unable to update parcel status."); }
    finally { setLoading(false); }
  }

  return (
    <section className="page-wrap">
      <div className="page-heading"><div><span className="eyebrow">SWIFTPARCEL OPERATIONS</span><h1>Agent panel<span>.</span></h1><p>Your daily overview for keeping deliveries moving.</p></div><span className="agent-live"><span className="live-dot" /> Agent workspace</span></div>
      <div className="agent-welcome"><div><span className="eyebrow">GOOD WORK STARTS HERE</span><h2>One delivery at a time.</h2><p>Advance a parcel by one permitted status step.</p></div><div className="agent-illustration"><Truck size={56} strokeWidth={1.2} /></div></div>
      <div className="placeholder-panel agent-api-note"><div className="placeholder-icon"><Activity size={21} /></div><div><h3>Parcel queue unavailable</h3><p>The backend currently has no agent endpoint for listing parcels. This panel cannot load a queue or parcel details. The smallest backend addition is an authenticated agent-only endpoint returning the fields needed for status management.</p></div></div>
      <form className="booking-card agent-update-card" onSubmit={handleSubmit}>
        <div className="section-heading"><div className="section-icon"><ClipboardList size={19} /></div><div><h2>Update a known parcel</h2><p>Requires the parcel MongoDB ID. The backend enforces the next status transition.</p></div></div>
        <div className="form-grid">
          <div className="form-field"><label htmlFor="parcel-id">Parcel MongoDB ID</label><input id="parcel-id" className="plain-input" value={parcelId} onChange={(event) => setParcelId(event.target.value)} required placeholder="Paste parcel _id" /></div>
          <div className="form-field"><label htmlFor="parcel-current-status">Current status</label><div className="select-wrap"><select id="parcel-current-status" value={currentStatus} onChange={(event) => setCurrentStatus(event.target.value)}><option value="booked">Booked → In transit</option><option value="in-transit">In transit → Out for delivery</option><option value="out-for-delivery">Out for delivery → Delivered</option></select></div></div>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <div className="success-message" role="status"><CheckCircle2 size={18} /><span>{message}</span></div>}
        <button className="primary-button" type="submit" disabled={loading}>{loading ? "Updating…" : "Advance status"}</button>
      </form>
      <div className="agent-hint"><MapPin size={16} /> Statuses advance in order: booked → in transit → out for delivery → delivered. Parcel identifiers must come from a trusted administrative source.</div>
    </section>
  );
}
