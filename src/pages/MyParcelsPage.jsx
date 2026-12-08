import { useState } from "react";
import { ArrowRight, Package, Plus, Search } from "lucide-react";
import { Link } from "react-router-dom";
import ParcelCard from "../components/ParcelCard";
import { initialParcels } from "../data/demoParcels";

const filters = ["all", "booked", "in-transit", "out-for-delivery", "delivered", "cancelled"];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(initialParcels);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  function handleCancel(trackingId) {
    setParcels((current) => current.map((parcel) =>
      parcel.trackingId === trackingId ? { ...parcel, status: "cancelled" } : parcel
    ));
  }

  const filteredParcels = parcels.filter((parcel) => {
    const matchesStatus = filter === "all" || parcel.status === filter;
    const matchesSearch = `${parcel.trackingId} ${parcel.destinationCity}`.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const activeCount = parcels.filter((parcel) => !["delivered", "cancelled"].includes(parcel.status)).length;

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div><span className="eyebrow">YOUR SHIPMENTS, ALL IN ONE PLACE</span><h1>My parcels<span>.</span></h1><p>A clear view of every delivery, wherever it's headed.</p></div>
        <Link to="/book" className="primary-button"><Plus size={17} /> Book a parcel</Link>
      </div>

      <div className="overview-strip">
        <div className="overview-main"><div className="overview-icon"><Package size={20} /></div><div><span className="eyebrow">TOTAL SHIPMENTS</span><strong>{parcels.length.toString().padStart(2, "0")}</strong></div></div>
        <div className="overview-stat"><span className="eyebrow">IN PROGRESS</span><strong>{activeCount.toString().padStart(2, "0")}</strong></div>
        <div className="overview-stat"><span className="eyebrow">DELIVERED</span><strong>{parcels.filter((p) => p.status === "delivered").length.toString().padStart(2, "0")}</strong></div>
        <div className="overview-note"><span className="live-dot" /> All systems operational</div>
      </div>

      <div className="list-toolbar">
        <div><h2>Your delivery list</h2><span>{filteredParcels.length} shipment{filteredParcels.length === 1 ? "" : "s"} found</span></div>
        <div className="toolbar-controls">
          <div className="search-box"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tracking ID or city" /></div>
          <select className="filter-select" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by parcel status">
            {filters.map((item) => <option value={item} key={item}>{item === "all" ? "All statuses" : item.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase())}</option>)}
          </select>
        </div>
      </div>

      {filteredParcels.length ? (
        <div className="parcel-grid">{filteredParcels.map((parcel) => <ParcelCard key={parcel.id} {...parcel} onCancel={handleCancel} />)}</div>
      ) : (
        <div className="empty-state"><div className="empty-icon"><Package size={25} /></div><h3>No parcels found</h3><p>Try another search or status filter.</p><button className="text-link" onClick={() => { setSearch(""); setFilter("all"); }}>Clear filters <ArrowRight size={15} /></button></div>
      )}
    </section>
  );
}
