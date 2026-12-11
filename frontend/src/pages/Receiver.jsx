import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000";

export default function Receiver() {
  const [foods, setFoods] = useState([]);
  const [message, setMessage] = useState("");
  const [acceptingId, setAcceptingId] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadFoods() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/listings`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load food donations.");
      }

      setFoods(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(
        error instanceof TypeError
          ? "Cannot connect to backend. Please start it."
          : error instanceof Error
            ? error.message
            : "Unable to load food donations.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function acceptFood(foodId) {
    setAcceptingId(foodId);
    setMessage("");

    try {
      const response = await fetch(`${API}/listings/${foodId}/accept`, {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to accept food.");
      }

      setFoods((previousFoods) =>
        previousFoods.filter((food) => food.id !== foodId),
      );

      setMessage(`${data.title || "Food donation"} accepted successfully!`);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setAcceptingId(null);
    }
  }

  useEffect(() => {
    loadFoods();
  }, []);

  const totalFoods = foods.length;
  const vegetarianFoods = foods.filter(
    (food) => food.food_type?.toLowerCase() === "vegetarian",
  ).length;
  const otherFoods = totalFoods - vegetarianFoods;

  return (
    <section className="receiver-dashboard">
      <div className="receiver-welcome">
        <div>
          <p className="eyebrow">For community organizations</p>
          <h1>Welcome, Food Receiver!</h1>
          <p>
            Discover available food donations and connect with donors in your
            community.
          </p>
        </div>

        <div className="receiver-welcome-icon">🤝</div>
      </div>

      <div className="receiver-stats">
        <article className="receiver-stat-card">
          <span className="receiver-stat-icon">🍱</span>
          <div>
            <h2>{totalFoods}</h2>
            <p>Available Donations</p>
          </div>
        </article>

        <article className="receiver-stat-card">
          <span className="receiver-stat-icon">🥗</span>
          <div>
            <h2>{vegetarianFoods}</h2>
            <p>Vegetarian Donations</p>
          </div>
        </article>

        <article className="receiver-stat-card">
          <span className="receiver-stat-icon">🍽️</span>
          <div>
            <h2>{otherFoods}</h2>
            <p>Other Food Donations</p>
          </div>
        </article>
      </div>

      <div className="receiver-list-section">
        <div className="receiver-section-heading">
          <div>
            <p className="eyebrow">Community food sharing</p>
            <h2>Available Food Donations</h2>
            <p>Choose a donation and contact the donor when needed.</p>
          </div>

          <button
            className="button button-primary receiver-refresh"
            onClick={loadFoods}
            disabled={loading}
          >
            {loading ? "Loading..." : "↻ Refresh"}
          </button>
        </div>

        {message && (
          <p className="receiver-message" role="status">
            {message}
          </p>
        )}

        {loading ? (
          <p className="receiver-empty">Loading food donations...</p>
        ) : foods.length === 0 ? (
          <div className="receiver-empty">
            <span>🌱</span>
            <h3>No food donations available</h3>
            <p>Please check again later for new donations.</p>
          </div>
        ) : (
          <div className="receiver-food-grid">
            {foods.map((food) => {
              const hasLocation =
                food.latitude != null &&
                food.longitude != null &&
                Number.isFinite(Number(food.latitude)) &&
                Number.isFinite(Number(food.longitude));

              return (
                <article className="receiver-food-card" key={food.id}>
                  <div className="receiver-food-top">
                    <span className="receiver-food-icon">🍱</span>
                    <span className="receiver-status">
                      {food.status || "Available"}
                    </span>
                  </div>

                  <h3>{food.title}</h3>

                  <div className="receiver-food-details">
                    <p>
                      <strong>Quantity:</strong> {food.quantity}
                    </p>
                    <p>
                      <strong>Food type:</strong> {food.food_type}
                    </p>
                    <p>
                      <strong>Safe hours:</strong> {food.safe_hours}
                    </p>
                  </div>

                  <div className="receiver-donor-box">
                    <h4>Donor Contact Details</h4>
                    <p>
                      <strong>Name:</strong>{" "}
                      {food.donor_name || "Name not available"}
                    </p>
                    <p>
                      <strong>Phone:</strong>{" "}
                      {food.donor_phone || "Phone not available"}
                    </p>

                    {food.donor_phone && (
                      <a
                        href={`tel:${food.donor_phone}`}
                        className="receiver-call-button"
                      >
                        📞 Call Donor
                      </a>
                    )}
                  </div>

                  <div className="receiver-location-box">
                    <h4>📍 Donor Location</h4>

                    {hasLocation ? (
                      <>
                        <iframe
                          title={`Donor location for ${food.title}`}
                          width="100%"
                          height="190"
                          style={{
                            border: 0,
                            borderRadius: "12px",
                          }}
                          loading="lazy"
                          src={`https://www.google.com/maps?q=${food.latitude},${food.longitude}&output=embed`}
                        />

                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${food.latitude},${food.longitude}`}
                          target="_blank"
                          rel="noreferrer"
                          className="receiver-directions"
                        >
                          Get directions to donor →
                        </a>
                      </>
                    ) : (
                      <p>Donor location is not available.</p>
                    )}
                  </div>

                  <button
                    className="receiver-accept-button"
                    onClick={() => acceptFood(food.id)}
                    disabled={acceptingId !== null}
                  >
                    {acceptingId === food.id
                      ? "Accepting..."
                      : "✓ Accept Food"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
