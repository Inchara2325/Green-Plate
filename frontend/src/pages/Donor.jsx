import { useEffect, useState } from "react";
import { enableNotifications } from "../notifications";

const API = "http://127.0.0.1:8000";

export default function Donor() {
  const [title, setTitle] = useState("");
  const [quantity, setQuantity] = useState("");
  const [foodType, setFoodType] = useState("Vegetarian");
  const [location, setLocation] = useState("");
  const [coordinates, setCoordinates] = useState(null);
  const [safeHours, setSafeHours] = useState("5");
  const [listings, setListings] = useState([]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notificationMessage, setNotificationMessage] = useState("");

  async function loadListings(clearMessage = true) {
    if (clearMessage) setMessage("");

    try {
      const response = await fetch(`${API}/listings`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load donations.");
      }

      setListings(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(error.message || "Unable to load donations.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadListings();
  }, []);

  function getLiveLocation() {
    setMessage("");

    if (!navigator.geolocation) {
      setMessage("Your browser does not support live location.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });

        setLocation("Live location captured");
        setMessage("Your live location was captured successfully.");
      },
      () => {
        setMessage(
          "Location access denied. Please allow location permission or enter your address."
        );
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setSubmitting(true);

    try {
      let finalCoordinates = coordinates;

      if (!finalCoordinates) {
        if (!location.trim()) {
          throw new Error("Please enter or capture your location.");
        }

        const geoResponse = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(location)}`
        );

        if (!geoResponse.ok) {
          throw new Error("Unable to find this address. Try again.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.length) {
          throw new Error(
            "Location not found. Please enter a more complete address."
          );
        }

        finalCoordinates = {
          latitude: Number(geoData[0].lat),
          longitude: Number(geoData[0].lon),
        };
      }

      const response = await fetch(`${API}/listings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          quantity,
          food_type: foodType,
          latitude: finalCoordinates.latitude,
          longitude: finalCoordinates.longitude,
          safe_hours: Number(safeHours),
          donor_name: localStorage.getItem("userName") || "",
          donor_phone: localStorage.getItem("userPhone") || "",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to add donation.");
      }

      setTitle("");
      setQuantity("");
      setFoodType("Vegetarian");
      setLocation("");
      setCoordinates(null);
      setSafeHours("5");
      setMessage("Your food donation was added successfully!");

      await loadListings(false);
    } catch (error) {
      setMessage(error.message || "Unable to add donation.");
    } finally {
      setSubmitting(false);
    }
  }

  const availableCount = listings.filter(
    (food) => food.status?.toLowerCase() === "available"
  ).length;

  const acceptedCount = listings.filter(
    (food) => food.status?.toLowerCase() === "accepted"
  ).length;

  const totalCount = listings.length;

  const handleEnableNotifications = async () => {
    const result = await enableNotifications();
    setNotificationMessage(result.message);
  };

  return (
    <div className="donor-dashboard">
      <section className="donor-welcome">
        <div>
          <span className="eyebrow">🌿 GREEN PLATE COMMUNITY</span>
          <h1>Welcome, Food Hero!</h1>
          <p>
            Every meal you share brings hope to someone. Together, let's
            reduce food waste and make our community stronger.
          </p>
        </div>

        <div className="donor-welcome-icon">💚</div>
      </section>

      <div className="notification-section">
        <button onClick={handleEnableNotifications}>
          Enable Notifications
        </button>

        {notificationMessage && <p>{notificationMessage}</p>}
      </div>

      <section className="donor-stats">
        <article className="donor-stat-card">
          <span>🍱</span>
          <h2>{totalCount}</h2>
          <p>Total Food Listings</p>
        </article>

        <article className="donor-stat-card">
          <span>🌱</span>
          <h2>{availableCount}</h2>
          <p>Available Listings</p>
        </article>

        <article className="donor-stat-card">
          <span>🤝</span>
          <h2>{acceptedCount}</h2>
          <p>Accepted Listings</p>
        </article>
      </section>

      <section className="donor-form-card">
        <div className="donor-section-heading">
          <span>🥗</span>
          <div>
            <h2>Share a Food Donation</h2>
            <p>Enter the details of your surplus food.</p>
          </div>
        </div>

        <form className="donor-form" onSubmit={handleSubmit}>
          <div className="donor-form-grid">
            <label>
              Food name
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Example: Fresh rice and curry"
                required
              />
            </label>

            <label>
              Quantity
              <input
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Example: 10 plates"
                required
              />
            </label>

            <label>
              Food type
              <select
                value={foodType}
                onChange={(e) => setFoodType(e.target.value)}
              >
                <option>Vegetarian</option>
                <option>Non-Vegetarian</option>
                <option>Other</option>
              </select>
            </label>

            <label>
              Safe hours
              <input
                type="number"
                min="1"
                value={safeHours}
                onChange={(e) => setSafeHours(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="donor-location-box">
            <h3>📍 Donation Location</h3>

            <label>
              Enter your address or area
              <input
                value={coordinates ? "Live location captured" : location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setCoordinates(null);
                }}
                placeholder="Enter area, city or full address"
                required
              />
            </label>

            <button
              className="donor-location-button"
              type="button"
              onClick={getLiveLocation}
            >
              <span>📍</span> Use My Live Location
            </button>

            {coordinates && (
              <p className="donor-location-success">
                ✓ Live location captured successfully!
              </p>
            )}
          </div>

          <button
            className="donor-submit-button"
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Submitting Donation..." : "♡ Submit Food Donation"}
          </button>

          {message && (
            <p className="donor-message" role="status">
              {message}
            </p>
          )}
        </form>
      </section>

      <section className="donor-listings-section">
        <div className="donor-section-heading">
          <span>📦</span>
          <div>
            <h2>Food Donation Listings</h2>
            <p>Food listings currently returned by the server.</p>
          </div>
        </div>

        <button
          className="donor-refresh-button"
          type="button"
          onClick={() => loadListings()}
        >
          ↻ Refresh Listings
        </button>

        {loading ? (
          <p className="donor-empty-message">Loading donations...</p>
        ) : listings.length === 0 ? (
          <div className="donor-empty-message">
            <span>🍃</span>
            <h3>No food listings yet</h3>
            <p>Your food donations will appear here after submission.</p>
          </div>
        ) : (
          <div className="donor-listings-grid">
            {listings.map((food) => (
              <article className="donor-food-card" key={food.id}>
                <div className="donor-food-card-top">
                  <span className="donor-food-icon">🍱</span>
                  <span
                    className={`donor-status ${
                      food.status?.toLowerCase() === "available"
                        ? "status-available"
                        : "status-other"
                    }`}
                  >
                    {food.status || "Unknown"}
                  </span>
                </div>

                <h3>{food.title}</h3>
                <p>Quantity: {food.quantity}</p>
                <p>Food type: {food.food_type}</p>
                <p>Safe hours: {food.safe_hours}</p>
                <p className="donor-food-id">Donation ID: #{food.id}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
