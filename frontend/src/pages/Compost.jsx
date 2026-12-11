import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000";

const initialForm = {
  name: "",
  wasteType: "Fruit and vegetable scraps",
  quantity: "",
  location: "",
  contact: "",
};

export default function Compost() {
  const [form, setForm] = useState(initialForm);
  const [coordinates, setCoordinates] = useState(null);
  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [acceptingId, setAcceptingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));

    if (field === "location") {
      setCoordinates(null);
    }
  }

  async function loadRequests() {
    setLoading(true);

    try {
      const response = await fetch(`${API}/compost`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load compost requests.");
      }

      setRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(error.message || "Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  async function getLiveLocation() {
    setMessage("");

    if (!navigator.geolocation) {
      setMessage("Your browser does not support live location.");
      return;
    }

    setLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        setCoordinates(coords);

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.latitude}&lon=${coords.longitude}`,
          );

          const data = await response.json();

          const address =
            data.display_name ||
            `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`;

          setForm((current) => ({
            ...current,
            location: address,
          }));

          setMessage("Live location captured successfully.");
        } catch {
          setForm((current) => ({
            ...current,
            location: `${coords.latitude}, ${coords.longitude}`,
          }));

          setMessage("GPS location captured. Address lookup was unavailable.");
        } finally {
          setLocating(false);
        }
      },
      () => {
        setMessage("Location permission denied. Please enter your address.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setSubmitting(true);

    try {
      if (!form.location.trim()) {
        throw new Error("Please enter your pickup location.");
      }

      let finalCoordinates = coordinates;

      if (!finalCoordinates) {
        const geoResponse = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(form.location)}`,
        );

        if (!geoResponse.ok) {
          throw new Error("Unable to find your address.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.length) {
          throw new Error("Location not found. Enter a complete address.");
        }

        finalCoordinates = {
          latitude: Number(geoData[0].lat),
          longitude: Number(geoData[0].lon),
        };
      }

      const response = await fetch(`${API}/compost`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          waste_type: form.wasteType,
          quantity: form.quantity,
          location: form.location,
          contact: form.contact,
          latitude: finalCoordinates.latitude,
          longitude: finalCoordinates.longitude,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to save compost request.");
      }

      setMessage("Compost request saved successfully!");
      setForm(initialForm);
      setCoordinates(null);

      await loadRequests();
    } catch (error) {
      setMessage(error.message || "Unable to save compost request.");
    } finally {
      setSubmitting(false);
    }
  }

  async function acceptRequest(requestId) {
    setAcceptingId(requestId);
    setMessage("");

    try {
      const response = await fetch(
        `${API}/compost/${requestId}/accept`,
        { method: "POST" },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to accept request.");
      }

      setRequests((previous) =>
        previous.map((item) =>
          item.id === requestId
            ? { ...item, status: "accepted" }
            : item,
        ),
      );

      setMessage("Compost request accepted successfully!");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setAcceptingId(null);
    }
  }

  const pendingCount = requests.filter(
    (item) => item.status === "pending",
  ).length;

  const acceptedCount = requests.filter(
    (item) => item.status === "accepted",
  ).length;

  const totalCount = requests.length;

  return (
    <div className="compost-dashboard">
      <section className="compost-dashboard-hero">
        <div>
          <span className="eyebrow">♻️ GREEN CYCLE DASHBOARD</span>
          <h1>
            Give Waste a
            <br />
            <span>Second Life.</span>
          </h1>
          <p>
            Turn suitable organic waste into something useful. Help create
            healthy soil and a greener environment.
          </p>
          <a href="#compost-form" className="compost-hero-button">
            Submit Organic Waste →
          </a>
        </div>
        <div className="compost-hero-art">🌱</div>
      </section>

      <section className="compost-dashboard-stats">
        <article className="compost-stat-card">
          <span>♻️</span>
          <div>
            <h2>{totalCount}</h2>
            <p>Total Requests</p>
          </div>
        </article>

        <article className="compost-stat-card">
          <span>⏳</span>
          <div>
            <h2>{pendingCount}</h2>
            <p>Pending Requests</p>
          </div>
        </article>

        <article className="compost-stat-card">
          <span>✅</span>
          <div>
            <h2>{acceptedCount}</h2>
            <p>Accepted Requests</p>
          </div>
        </article>
      </section>

      <section className="compost-options">
        <div className="compost-card">
          <span>🍱</span>
          <h2>Fresh Food</h2>
          <p>Safe, fresh food can be donated to people who need it.</p>
          <a href="/donor">Donate Food →</a>
        </div>

        <div className="compost-card">
          <span>♻️</span>
          <h2>Organic Waste</h2>
          <p>Suitable organic waste can be sent for composting.</p>
          <a href="#compost-form">Submit Organic Waste →</a>
        </div>

        <div className="compost-card">
          <span>🌳</span>
          <h2>Plantation</h2>
          <p>Finished compost can nourish gardens and plants.</p>
          <a href="#plantation">Explore Green Cycle ↓</a>
        </div>
      </section>

      <section className="compost-form-section" id="compost-form">
        <div className="compost-form-heading">
          <span>🌿</span>
          <div>
            <h2>Submit Organic Waste</h2>
            <p>Enter your personal and organic waste details.</p>
          </div>
        </div>

        <form className="compost-form" onSubmit={handleSubmit}>
          <label htmlFor="compost-name">Your name</label>
          <input
            id="compost-name"
            required
            placeholder="Enter your full name"
            value={form.name}
            onChange={(event) => updateForm("name", event.target.value)}
          />

          <label htmlFor="waste-type">Type of organic waste</label>
          <select
            id="waste-type"
            value={form.wasteType}
            onChange={(event) => updateForm("wasteType", event.target.value)}
          >
            <option>Fruit and vegetable scraps</option>
            <option>Fruit peels</option>
            <option>Vegetable peels</option>
            <option>Other compostable food waste</option>
          </select>

          <label htmlFor="waste-quantity">Approximate quantity</label>
          <input
            id="waste-quantity"
            required
            placeholder="Example: 5 kg"
            value={form.quantity}
            onChange={(event) => updateForm("quantity", event.target.value)}
          />

          <label htmlFor="pickup-location">Pickup location</label>
          <input
            id="pickup-location"
            required
            placeholder="Enter your address or area"
            value={form.location}
            onChange={(event) => updateForm("location", event.target.value)}
          />

          <button
            type="button"
            className="button button-secondary"
            onClick={getLiveLocation}
            disabled={locating}
          >
            {locating ? "Capturing location..." : "📍 Use My Live Location"}
          </button>

          {coordinates && (
            <p className="compost-location-success">
              ✓ GPS captured: {coordinates.latitude.toFixed(5)},{" "}
              {coordinates.longitude.toFixed(5)}
            </p>
          )}

          <label htmlFor="contact-number">Contact phone number</label>
          <input
            id="contact-number"
            required
            type="tel"
            autoComplete="tel"
            placeholder="Enter your phone number"
            value={form.contact}
            onChange={(event) => updateForm("contact", event.target.value)}
          />

          <button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : "Submit Organic Waste ♻️"}
          </button>
        </form>

        {message && (
          <p className="compost-message" role="status">
            {message}
          </p>
        )}

        <p className="safety-note">
          Safety: Only suitable organic materials should be composted. Keep
          plastic, glass, chemicals and hazardous waste out.
        </p>
      </section>

      <section className="compost-submissions">
        <div className="compost-form-heading">
          <span>📋</span>
          <div>
            <h2>Compost Collection Requests</h2>
            <p>View contact details and accept collection requests.</p>
          </div>
        </div>

        <button
          className="button button-primary"
          onClick={loadRequests}
          disabled={loading}
        >
          {loading ? "Loading..." : "↻ Refresh Requests"}
        </button>

        {loading ? (
          <div className="compost-empty">Loading compost requests...</div>
        ) : requests.length === 0 ? (
          <div className="compost-empty">
            <span>🌱</span>
            <h3>No compost requests yet</h3>
            <p>New requests will appear here after submission.</p>
          </div>
        ) : (
          <div className="compost-submission-list">
            {requests.map((item) => {
              const hasLocation =
                item.latitude != null &&
                item.longitude != null &&
                Number.isFinite(Number(item.latitude)) &&
                Number.isFinite(Number(item.longitude));

              return (
                <article className="compost-request-card" key={item.id}>
                  <div className="compost-request-header">
                    <span className="compost-request-icon">♻️</span>
                    <span
                      className={`compost-request-status ${
                        item.status === "accepted"
                          ? "compost-accepted"
                          : "compost-pending"
                      }`}
                    >
                      {item.status || "pending"}
                    </span>
                  </div>

                  <h3>{item.waste_type}</h3>

                  <p><strong>Quantity:</strong> {item.quantity}</p>
                  <p><strong>Name:</strong> {item.name || "Not available"}</p>
                  <p><strong>Phone:</strong> {item.contact || "Not available"}</p>
                  <p><strong>Location:</strong> {item.location}</p>

                  {item.contact && (
                    <a
                      className="receiver-call-button"
                      href={`tel:${item.contact}`}
                    >
                      📞 Call Person
                    </a>
                  )}

                  <div className="compost-request-map">
                    <h4>📍 Live / Pickup Location</h4>

                    {hasLocation ? (
                      <>
                        <iframe
                          title={`Compost location ${item.id}`}
                          width="100%"
                          height="200"
                          style={{ border: 0, borderRadius: "12px" }}
                          loading="lazy"
                          src={`https://www.google.com/maps?q=${item.latitude},${item.longitude}&output=embed`}
                        />

                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${item.latitude},${item.longitude}`}
                          target="_blank"
                          rel="noreferrer"
                          className="receiver-directions"
                        >
                          Get directions →
                        </a>
                      </>
                    ) : (
                      <p>Map coordinates are not available.</p>
                    )}
                  </div>

                  <button
                    className="receiver-accept-button"
                    disabled={
                      item.status === "accepted" || acceptingId !== null
                    }
                    onClick={() => acceptRequest(item.id)}
                  >
                    {acceptingId === item.id
                      ? "Accepting..."
                      : item.status === "accepted"
                        ? "✓ Accepted"
                        : "Accept Compost Request"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="plantation-section" id="plantation">
        <h2>From Waste to Wonderful</h2>
        <p>Organic waste → Compost → Healthy soil → Greener gardens.</p>
        <div className="cycle-steps">
          <span>♻️ Collect</span>
          <span>→</span>
          <span>🌱 Compost</span>
          <span>→</span>
          <span>🌳 Grow</span>
        </div>
      </section>
    </div>
  );
}
