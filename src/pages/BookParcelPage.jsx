import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin, Package, Sparkles, Weight } from "lucide-react";
import { Link } from "react-router-dom";

const hubs = [
  { id: "h1", name: "Ahmedabad Central", city: "Ahmedabad" },
  { id: "h2", name: "Vadodara Hub", city: "Vadodara" },
  { id: "h3", name: "Surat Distribution Centre", city: "Surat" },
];

export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState("h2");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("1");
  const [serviceType, setServiceType] = useState("standard");
  const [confirmation, setConfirmation] = useState("");

  // Derived during render as required by the question paper — not stored in useState.
  const numericWeight = Number(weightKg);
  const baseCharge = 50 + 20 * (Number.isFinite(numericWeight) ? numericWeight : 0);
  const estimate = Math.round(serviceType === "express" ? baseCharge * 1.5 : baseCharge);

  function handleSubmit(event) {
    event.preventDefault();
    if (!destinationCity.trim() || !weightKg || numericWeight < 0.1 || numericWeight > 30) return;
    const trackingId = `SP${Date.now().toString().slice(-8)}${Math.floor(10 + Math.random() * 90)}`;
    setConfirmation(trackingId);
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
            <div className="select-wrap"><MapPin size={17} /><select id="origin" value={originHub} onChange={(e) => setOriginHub(e.target.value)}>{hubs.map((hub) => <option value={hub.id} key={hub.id}>{hub.name} · {hub.city}</option>)}</select></div>
          </div>

          <div className="form-field">
            <label htmlFor="destination">Destination city</label>
            <input id="destination" className="plain-input" value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} placeholder="e.g. Mumbai, Pune, Rajkot" required />
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="weight">Parcel weight</label>
              <div className="input-with-unit"><Weight size={17} /><input id="weight" type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} required /><span>kg</span></div>
              <span className="field-hint">Between 0.1 kg and 30 kg</span>
            </div>
            <div className="form-field">
              <label htmlFor="service">Delivery speed</label>
              <div className="select-wrap"><select id="service" value={serviceType} onChange={(e) => setServiceType(e.target.value)}><option value="standard">Standard</option><option value="express">Express</option></select></div>
            </div>
          </div>

          <div className="estimate-box">
            <div><span className="eyebrow">ESTIMATED DELIVERY CHARGE</span><strong>₹{estimate}</strong><small>{serviceType === "express" ? "Express · 1.5× rate applied" : "Standard · Base rate applied"}</small></div>
            <div className="estimate-spark"><Sparkles size={21} /></div>
          </div>
          <button type="submit" className="primary-button full-button">Continue to booking <ArrowRight size={17} /></button>
          {confirmation && <div className="success-message"><CheckCircle2 size={18} /><span>Demo booking prepared. Tracking ID: <strong>{confirmation}</strong></span></div>}
          <p className="form-footnote">Final charges are confirmed when the parcel is booked through the connected service.</p>
        </form>

        <aside className="booking-aside">
          <div className="aside-top"><span className="eyebrow">SIMPLE. SAFE. SWIFT.</span><h3>A little care goes a long way.</h3><p>Every shipment is handled by our network of trusted delivery partners.</p></div>
          <div className="aside-benefit"><span className="benefit-number">01</span><div><strong>Clear pricing</strong><p>Know your estimated charge before you book.</p></div></div>
          <div className="aside-benefit"><span className="benefit-number">02</span><div><strong>Track every step</strong><p>Stay updated from pickup to delivery.</p></div></div>
          <div className="aside-benefit"><span className="benefit-number">03</span><div><strong>People you can count on</strong><p>Reliable support when you need it.</p></div></div>
          <div className="aside-stamp"><Package size={19} /><span>DELIVERED WITH<br /><strong>CONFIDENCE</strong></span></div>
        </aside>
      </div>
    </section>
  );
}
