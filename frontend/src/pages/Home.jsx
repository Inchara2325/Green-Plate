export default function Home() {
  return (
    <div className="home-page">          
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">🌱 FOOD SHARING · HOPE GROWING</span>

          <h1>
            Good Food
            <br />
            Deserves a
            <br />
            <span>Better Tomorrow.</span>
          </h1>

          <p>
            Green Plate connects food donors with people who need it. Reduce
            food waste and build a happier, healthier community.
          </p>

          <div className="hero-buttons">
            <a href="/donor" className="btn-primary">
              ♡ Donate Food
            </a>
            <a href="/receiver" className="btn-secondary">
              Find Food →
            </a>
          </div>

          <div className="hero-note">
            🌍 Small actions. Big impact. A greener future.
          </div>
        </div>

        <div className="hero-visual">
          <img
            src="/food-donation.jpg"
            alt="People sharing donated food"
            className="hero-image"
          />
          <div className="floating-card">
            <strong>Share More 💚</strong>
            <p>Waste Less!</p>
          </div>
        </div>
      </section>

      <section className="impact-section">
        <h2>Small Actions. Big Impact.</h2>
        <p>Every meal shared creates a better tomorrow.</p>

        <div className="impact-grid">
          <div className="impact-card">
            <span aria-hidden="true">🍱</span>
            <h3>Food Donations</h3>
            <p>Share surplus food with those in need.</p>
          </div>
          <div className="impact-card">
            <span aria-hidden="true">🤝</span>
            <h3>People Helped</h3>
            <p>Support individuals and families in your community.</p>
          </div>
          <div className="impact-card">
            <span aria-hidden="true">🌿</span>
            <h3>Food Waste Prevented</h3>
            <p>Reduce the amount of food that ends up in landfills.</p>
          </div>
        </div>
        <p className="statistics-note">
          Sample figures for display; these are not live totals.
        </p>
      </section>

      <section className="how-section">
        <h2>How Green Plate Works</h2>
        <p>Three simple steps to turn extra food into extra hope.</p>

        <div className="steps-grid">
          <div className="step-card">
            <span aria-hidden="true">🍲</span>
            <h3>01. Donate Food</h3>
            <p>Restaurants and individuals list their surplus food.</p>
          </div>
          <div className="step-card">
            <span aria-hidden="true">🔗</span>
            <h3>02. We Connect</h3>
            <p>Our platform helps connect donors with receivers.</p>
          </div>
          <div className="step-card">
            <span aria-hidden="true">💚</span>
            <h3>03. Share Happiness</h3>
            <p>Food reaches people who need it instead of being wasted.</p>
          </div>
        </div>
      </section>

      <section className="green-cycle-section">
        <div className="green-cycle-content">
          <span className="eyebrow">♻️ GREEN CYCLE INITIATIVE</span>

          <h2>
            Not Fresh Enough to Eat?
            <br />
            <span>Give It a New Life!</span>
          </h2>

          <p>
            Food that is not suitable for eating can still help nature. Send
            suitable organic waste for composting and turn it into natural
            fertilizer for gardens and plantations.
          </p>

          <div className="green-cycle-options">
            <div>🍱 Fresh Food – Donate</div>
            <div>♻️ Organic Waste – Compost</div>
            <div>🌳 Compost – Grow Plants</div>
          </div>

          <a href="/compost" className="btn-primary">
            Explore Green Cycle →
          </a>
        </div>

        <div className="green-cycle-visual" aria-hidden="true">
          <div className="cycle-icon">♻️</div>
          <h3>Waste Less</h3>
          <p>Grow More Green</p>
          <span>🌱 🌿 🌳</span>
        </div>
      </section>

      <section className="join-section">
        <h2>Be Someone&apos;s Reason to Smile.</h2>
        <p>Join Green Plate and make a difference in your community.</p>
        <a href="/register" className="btn-primary">
          Join Green Plate →
        </a>
      </section>
    </div>
  );
}