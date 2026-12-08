import { ArrowUpRight, MapPin, Package, Scale, X } from "lucide-react";

const statusColors = {
  booked: "blue",
  "in-transit": "orange",
  "out-for-delivery": "purple",
  delivered: "green",
  cancelled: "gray",
};

const statusLabels = {
  booked: "Booked",
  "in-transit": "In transit",
  "out-for-delivery": "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function ParcelCard({
  trackingId,
  parcelId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  cancelling = false,
}) {
  const badgeColor = statusColors[status] || "gray";

  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <div className="parcel-icon"><Package size={20} /></div>
        <div className="tracking-copy">
          <span className="eyebrow">TRACKING ID</span>
          <strong>{trackingId}</strong>
        </div>
        <span className={`status-badge ${badgeColor}`}><i />{statusLabels[status] || status}</span>
      </div>

      <div className="parcel-destination">
        <span className="eyebrow">DELIVERING TO</span>
        <div><MapPin size={17} /><strong>{destinationCity}</strong></div>
      </div>

      <div className="parcel-details">
        <div className="detail-item"><Scale size={16} /><span>{weightKg} kg</span></div>
        <div className="detail-item"><Package size={16} /><span>{serviceType}</span></div>
        <div className="detail-item"><span className="rupee-symbol">₹</span><span>₹{charge}</span></div>
      </div>

      <div className="parcel-card-bottom">
        <div className="parcel-tags">
          {serviceType === "express" && <span className="express-tag"><ArrowUpRight size={12} /> EXPRESS</span>}
          <span className="service-caption">{serviceType === "express" ? "Priority handling" : "Standard delivery"}</span>
        </div>
        {status === "booked" && (
          <button className="cancel-button" onClick={() => onCancel(parcelId)} disabled={cancelling}>
            <X size={14} /> {cancelling ? "Cancelling…" : "Cancel"}
          </button>
        )}
      </div>
    </article>
  );
}
