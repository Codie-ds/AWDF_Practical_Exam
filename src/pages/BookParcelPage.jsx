import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin, Package, Sparkles, Weight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubError, setHubError] = useState("");
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("1");
  const [serviceType, setServiceType] = useState("standard");
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [parcel, setParcel] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    async function loadHubs() {
      setHubsLoading(true);
      setHubError("");
      try {
        const { response, data } = await apiRequest("/api/v1/hubs", { signal: controller.signal });
        if (!response.ok) throw new Error(data.message || "Unable to load available hubs.");
        const available = (data.hubs || []).filter((hub) => hub.isOperational);
        setHubs(available);
        setOriginHubId((current) => available.some((hub) => hub._id === current) ? current : available[0]?._id || "");
      } catch (err) {
        if (err.name !== "AbortError") setHubError(err.message || "Unable to load available hubs.");
      } finally {
        if (!controller.signal.aborted) setHubsLoading(false);
      }
    }
    loadHubs();
    return () => controller.abort();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const numericWeight = Number(weightKg);
    if (!originHubId) { setError("Choose an operational origin hub."); return; }
    if (!destinationCity.trim()) { setError("Enter a destination city."); return; }
    if (!Number.isFinite(numericWeight) || numericWeight < 0.1 || numericWeight > 30) { setError("Weight must be between 0.1 kg and 30 kg."); return; }
    setError(""); setParcel(null); setBooking(true);
    try {
      const { response, data } = await apiRequest("/api/v1/parcels", {
        method: "POST", authRequired: true,
        body: JSON.stringify({ originHubId, destinationCity: destinationCity.trim(), weightKg: numericWeight, serviceType }),
      });
      if (response.status === 401) { navigate("/", { replace: true }); return; }
      if (!response.ok) throw new Error(data.message || "Unable to book parcel.");
      setParcel(data.parcel);
      window.dispatchEvent(new Event("swiftparcel:parcels-changed"));
    } catch (err) { setError(err.message || "Unable to book parcel. Please try again."); }
    finally { setBooking(false); }
  }

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div><span className="eyebrow">SHIP SOMETHING TODAY</span><h1>Book a parcel<span>.</span></h1><p>Just a few details and we'll take it from here.</p></div>
        <Link className="text-link" to="/my-parcels"><ArrowLeft size={16} /> Back to my parcels</Link>
      </div>
      <div className="booking-layout">
        <form className="booking-card" onSubmit={handleSubmit}>
          <div className="section-heading"><div className="section-icon"><Package size={19} /></div><div><h2>Shipment details</h2><p>Tell us where your parcel needs to go.</p></div></div>
          <div className="form-field">
            <label htmlFor="origin">Origin hub</label>
            <div className="select-wrap"><MapPin size={17} /><select id="origin" value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} disabled={hubsLoading || !hubs.length} required>
              {hubsLoading && <option value="">Loading hubs…</option>}
              {!hubsLoading && !hubs.length && <option value="">No operational hubs available</option>}
              {hubs.map((hub) => <option value={hub._id} key={hub._id}>{hub.name} · {hub.city}</option>)}
            </select></div>
            {hubError && <p className="form-error" role="alert">{hubError}</p>}
            {!hubsLoading && !hubError && !hubs.length && <span className="field-hint">There are currently no operational hubs to book from.</span>}
          </div>
          <div className="form-field"><label htmlFor="destination">Destination city</label><input id="destination" className="plain-input" value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} placeholder="e.g. Mumbai, Pune, Rajkot" required /></div>
          <div className="form-grid">
            <div className="form-field"><label htmlFor="weight">Parcel weight</label><div className="input-with-unit"><Weight size={17} /><input id="weight" type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} required /><span>kg</span></div><span className="field-hint">Between 0.1 kg and 30 kg</span></div>
            <div className="form-field"><label htmlFor="service">Delivery speed</label><div className="select-wrap"><select id="service" value={serviceType} onChange={(e) => setServiceType(e.target.value)}><option value="standard">Standard</option><option value="express">Express</option></select></div></div>
          </div>
          <div className="estimate-box"><div><span className="eyebrow">DELIVERY CHARGE</span><strong>Confirmed on booking</strong><small>Final charge is calculated by SwiftParcel.</small></div><div className="estimate-spark"><Sparkles size={21} /></div></div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="primary-button full-button" disabled={booking || hubsLoading || !hubs.length}>{booking ? "Booking parcel…" : "Book parcel"}{!booking && <ArrowRight size={17} />}</button>
          {parcel && <div className="success-message" role="status"><CheckCircle2 size={18} /><span>Parcel booked successfully. Tracking ID: <strong>{parcel.trackingId}</strong> · Charge: <strong>₹{parcel.charge}</strong></span></div>}
          <p className="form-footnote">Charges shown in your confirmation are calculated by the backend.</p>
        </form>
        <aside className="booking-aside"><div className="aside-top"><span className="eyebrow">SIMPLE. SAFE. SWIFT.</span><h3>A little care goes a long way.</h3><p>Every shipment is handled by our network of trusted delivery partners.</p></div><div className="aside-benefit"><span className="benefit-number">01</span><div><strong>Clear pricing</strong><p>Your final charge is confirmed when you book.</p></div></div><div className="aside-benefit"><span className="benefit-number">02</span><div><strong>Track every step</strong><p>Stay updated from pickup to delivery.</p></div></div><div className="aside-benefit"><span className="benefit-number">03</span><div><strong>People you can count on</strong><p>Reliable support when you need it.</p></div></div><div className="aside-stamp"><Package size={19} /><span>DELIVERED WITH<br /><strong>CONFIDENCE</strong></span></div></aside>
      </div>
    </section>
  );
}
