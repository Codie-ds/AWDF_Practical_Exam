
import { useEffect, useState } from "react";
import { ArrowRight, Package, Plus, Search } from "lucide-react";
import { Link } from "react-router-dom";
import ParcelCard from "../components/ParcelCard";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

const filters = [
  "all",
  "booked",
  "in-transit",
  "out-for-delivery",
  "delivered",
  "cancelled",
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [cancelling, setCancelling] = useState("");
  const [actionError, setActionError] = useState("");

  const { customer } = useAuth();
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchParcels() {
      setLoading(true);
      setError("");

      try {
        const { response, data } = await apiRequest(
          "/api/v1/parcels/my",
          { method: "GET", authRequired: true }
        );

        if (!response.ok) {
          throw new Error(data.message || "Unable to load your parcels. Please try again.");
        }

        if (active) {
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load your parcels. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchParcels();

    return () => {
      active = false;
    };
  }, [customer?._id, reloadKey]);

  useEffect(() => {
    const refresh = () => setReloadKey((key) => key + 1);
    window.addEventListener("swiftparcel:parcels-changed", refresh);
    return () => window.removeEventListener("swiftparcel:parcels-changed", refresh);
  }, []);

  async function handleCancel(parcelId) {
    const parcel = parcels.find((item) => item._id === parcelId);
    if (!parcel?._id || parcel.status !== "booked") return;
    setCancelling(parcelId);
    setActionError("");

    try {
      const { response, data } = await apiRequest(
        `/api/v1/parcels/${parcel._id}/cancel`,
        { method: "PATCH", authRequired: true }
      );

      if (!response.ok) {
        throw new Error(data.message || "Unable to cancel parcel.");
      }

      const updatedParcel = data.parcel;

      setParcels((current) => current.map((item) => item._id === parcel._id ? { ...item, ...updatedParcel } : item));
    } catch (err) {
      setActionError(err.message || "Unable to cancel parcel. Please try again.");
    } finally {
      setCancelling("");
    }
  }

  const filteredParcels = parcels.filter((parcel) => {
    const matchesStatus =
      filter === "all" || parcel.status === filter;

    const matchesSearch =
      `${parcel.trackingId} ${parcel.destinationCity}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const activeCount = parcels.filter(
    (parcel) =>
      !["delivered", "cancelled"].includes(parcel.status)
  ).length;

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR SHIPMENTS, ALL IN ONE PLACE</span>
          <h1>My parcels<span>.</span></h1>
          <p>A clear view of every delivery, wherever it's headed.</p>
        </div>
        <Link to="/book" className="primary-button">
          <Plus size={17} /> Book a parcel
        </Link>
      </div>

      <div className="overview-strip">
        <div className="overview-main">
          <div className="overview-icon"><Package size={20} /></div>
          <div>
            <span className="eyebrow">TOTAL SHIPMENTS</span>
            <strong>{parcels.length.toString().padStart(2, "0")}</strong>
          </div>
        </div>

        <div className="overview-stat">
          <span className="eyebrow">IN PROGRESS</span>
          <strong>{activeCount.toString().padStart(2, "0")}</strong>
        </div>

        <div className="overview-stat">
          <span className="eyebrow">DELIVERED</span>
          <strong>
            {parcels.filter((p) => p.status === "delivered").length
              .toString().padStart(2, "0")}
          </strong>
        </div>

        <div className="overview-note">
          <span className="live-dot" /> All systems operational
        </div>
      </div>

      {actionError && <p className="form-error action-error" role="alert">{actionError}</p>}

      <div className="list-toolbar">
        <div>
          <h2>Your delivery list</h2>
          <span>{filteredParcels.length} shipments found</span>
        </div>

        <div className="toolbar-controls">
          <div className="search-box">
            <Search size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tracking ID or city"
            />
          </div>

          <select
            className="filter-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Filter by parcel status"
          >
            {filters.map((item) => (
              <option value={item} key={item}>
                {item === "all"
                  ? "All statuses"
                  : item.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading-panel">
          <span className="spinner" />
          Loading your parcels...
        </div>
      ) : error ? (
        <div className="empty-state">
          <h3>{error}</h3>
        </div>
      ) : filteredParcels.length ? (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <div key={parcel._id}>
              <ParcelCard
                trackingId={parcel.trackingId}
                parcelId={parcel._id}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                onCancel={handleCancel}
                cancelling={cancelling === parcel._id}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon"><Package size={25} /></div>
          <h3>No parcels found</h3>
          <p>Try another search or status filter.</p>
          <button
            className="text-link"
            onClick={() => {
              setSearch("");
              setFilter("all");
            }}
          >
            Clear filters <ArrowRight size={15} />
          </button>
        </div>
      )}
    </section>
  );
}
