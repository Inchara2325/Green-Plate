import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

const API = "http://127.0.0.1:8000";

export default function Admin() {
  const [foods, setFoods] = useState([]);
  const [compost, setCompost] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadData() {
    setLoading(true);
    setMessage("");

    try {
      const [foodResponse, compostResponse] = await Promise.all([
        fetch(`${API}/listings`),
        fetch(`${API}/compost`)
      ]);

      if (!foodResponse.ok || !compostResponse.ok) {
        throw new Error("Unable to load dashboard data.");
      }

      const foodData = await foodResponse.json();
      const compostData = await compostResponse.json();

      setFoods(Array.isArray(foodData) ? foodData : []);
      setCompost(Array.isArray(compostData) ? compostData : []);
    } catch (error) {
      setMessage(
        error.message || "Cannot connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  }

  async function deleteRecord(type, id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this record?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API}/${type}/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to delete record.");
      }

      setMessage("Record deleted successfully!");
      await loadData();
    } catch (error) {
      setMessage(error.message || "Delete failed.");
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const availableFoods = foods.filter(
    (food) => food.status === "available"
  ).length;

  const acceptedFoods = foods.filter(
    (food) => food.status === "accepted"
  ).length;

  const pendingCompost = compost.filter(
    (item) => item.status === "pending"
  ).length;

  const acceptedCompost = compost.filter(
    (item) => item.status === "accepted"
  ).length;

  const donationChartData = [
    { name: "Food Donations", total: foods.length },
    { name: "Compost Requests", total: compost.length }
  ];

  const foodChartData = [
    { name: "Available", value: availableFoods },
    { name: "Accepted", value: acceptedFoods }
  ];

  const compostChartData = [
    { name: "Pending", value: pendingCompost },
    { name: "Accepted", value: acceptedCompost }
  ];

  const chartColors = ["#26965b", "#e4a83b"];

  return (
    <section className="page-card">
      <p className="eyebrow">GREEN PLATE ADMIN</p>
      <h1>Admin Dashboard</h1>
      <p>Monitor food donations and compost requests.</p>

      <button
        className="button button-secondary"
        onClick={loadData}
        disabled={loading}
      >
        {loading ? "Refreshing..." : "Refresh Dashboard"}
      </button>

      {message && <p role="alert">{message}</p>}

      <h2>Platform Overview</h2>

      <div className="admin-stats">
        <article className="admin-stat">
          <h2>{foods.length}</h2>
          <p>Total Food Donations</p>
        </article>

        <article className="admin-stat">
          <h2>{availableFoods}</h2>
          <p>Available Food</p>
        </article>

        <article className="admin-stat">
          <h2>{acceptedFoods}</h2>
          <p>Accepted Food</p>
        </article>

        <article className="admin-stat">
          <h2>{compost.length}</h2>
          <p>Total Compost Requests</p>
        </article>

        <article className="admin-stat">
          <h2>{pendingCompost}</h2>
          <p>Pending Compost</p>
        </article>

        <article className="admin-stat">
          <h2>{acceptedCompost}</h2>
          <p>Accepted Compost</p>
        </article>
      </div>

      <hr />

      <h2>Platform Analytics</h2>
      <p>Visual overview of Green Plate activities.</p>

      <div className="admin-chart-grid">
        <article className="admin-chart-card">
          <h3>Food vs Compost</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={donationChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="total" fill="#26965b" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="admin-chart-card">
          <h3>Food Donation Status</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={foodChartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={85}
                label
              >
                {foodChartData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={chartColors[index % chartColors.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </article>

        <article className="admin-chart-card">
          <h3>Compost Request Status</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={compostChartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={85}
                label
              >
                {compostChartData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={chartColors[index % chartColors.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </article>
      </div>

      <hr />

      <h2>Food Donation Records</h2>

      {foods.length === 0 ? (
        <p>No food donations available.</p>
      ) : (
        foods.map((food) => (
          <article className="page-card" key={food.id}>
            <h3>{food.title}</h3>
            <p>Quantity: {food.quantity}</p>
            <p>Food Type: {food.food_type}</p>
            <p>Donor: {food.donor_name || "Not available"}</p>
            <p>Phone: {food.donor_phone || "Not available"}</p>
            <p>Status: {food.status}</p>
            <p>
              Added:{" "}
              {food.created_at
                ? new Date(food.created_at).toLocaleString()
                : "Not available"}
            </p>
            <button
              className="button button-secondary"
              onClick={() => deleteRecord("listings", food.id)}
            >
              Delete Food
            </button>
          </article>
        ))
      )}

      <hr />

      <h2>Compost Request Records</h2>

      {compost.length === 0 ? (
        <p>No compost requests available.</p>
      ) : (
        compost.map((item) => (
          <article className="page-card" key={item.id}>
            <h3>{item.waste_type}</h3>
            <p>Quantity: {item.quantity}</p>
            <p>Name: {item.name || "Not available"}</p>
            <p>Location: {item.location}</p>
            <p>Contact: {item.contact}</p>
            <p>Status: {item.status}</p>
            <p>
              Added:{" "}
              {item.created_at
                ? new Date(item.created_at).toLocaleString()
                : "Not available"}
            </p>
            <button
              className="button button-secondary"
              onClick={() => deleteRecord("compost", item.id)}
            >
              Delete Request
            </button>
          </article>
        ))
      )}
    </section>
  );
}