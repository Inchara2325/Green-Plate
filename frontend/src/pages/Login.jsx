import { useState } from "react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("donor");

  function handleSubmit(event) {
    event.preventDefault();
    localStorage.setItem("userEmail", email);
    localStorage.setItem("userRole", role);
    window.location.assign(`/${role}`);
  }

  return (
    <section className="page-card">
      <p className="eyebrow">Welcome back</p>
      <h1>Log in to GreenPlate</h1>
      <p>This demo sign-in stores your email and role in this browser only.</p>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        <label>
          Select role
          <select value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="donor">Donor</option>
            <option value="receiver">Receiver</option>
            <option value="volunteer">Volunteer</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <button className="button button-primary" type="submit">
          Log in
        </button>
      </form>
      <p>
        Don’t have an account? <a href="/register">Register</a>
      </p>
    </section>
  );
}
