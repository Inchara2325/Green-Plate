
import { useState } from "react";

export default function Register() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("donor");

  function handleSubmit(event) {
    event.preventDefault();

    localStorage.setItem("userName", name);
    localStorage.setItem("userPhone", phone);
    localStorage.setItem("userEmail", email);
    localStorage.setItem("userRole", role);

    window.location.assign(`/${role}`);
  }

  return (
    <section className="page-card">
      <p className="eyebrow">Be part of the change</p>

      <h1>Create a GreenPlate account</h1>

      <p>Register and help reduce food waste.</p>

      <form className="form" onSubmit={handleSubmit}>
        <label>
          Full name
          <input
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter your full name"
            required
          />
        </label>

        <label>
          Phone number
          <input
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Enter 10-digit mobile number"
            pattern="[6-9][0-9]{9}"
            title="Enter a valid 10-digit Indian mobile number"
            required
          />
        </label>

        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Create password"
            required
          />
        </label>

        <label>
          Register as
          <select
            value={role}
            onChange={(event) => setRole(event.target.value)}
          >
            <option value="donor">Donor</option>
            <option value="receiver">Receiver</option>
            <option value="volunteer">Volunteer</option>
          </select>
        </label>

        <button className="button button-primary" type="submit">
          Register
        </button>
      </form>

      <p>
        Already registered? <a href="/login">Log in</a>
      </p>
    </section>
  );
}
