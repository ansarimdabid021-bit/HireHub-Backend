
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    // Demo login credentials
    if (
      email === "admin@hirehub.com" &&
      password === "Admin@123"
    ) {
      localStorage.setItem("hirehubAdminLoggedIn", "true");
      setError("");
      navigate("/admin");
    } else {
      setError("Invalid email or password.");
    }
  };

  return (
    <div style={styles.page}>
      <form onSubmit={handleLogin} style={styles.card}>
        <h1>HireHub Admin</h1>
        <p>Login to manage job applications</p>

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter admin email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={styles.input}
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={styles.input}
        />

        {error && <p style={styles.error}>{error}</p>}

        <button type="submit" style={styles.button}>
          Login as Admin
        </button>

        <p style={{ marginTop: "20px" }}>
          <Link to="/">Back to Home</Link>
        </p>
      </form>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f1f5f9",
    fontFamily: "Arial, sans-serif",
    padding: "20px",
  },
  card: {
    background: "white",
    padding: "30px",
    borderRadius: "14px",
    width: "100%",
    maxWidth: "400px",
    boxShadow: "0 4px 20px #00000012",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    margin: "8px 0 18px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
  },
  button: {
    width: "100%",
    padding: "12px",
    background: "#1d4ed8",
    color: "white",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
  },
  error: {
    color: "red",
    fontSize: "14px",
  },
};

export default AdminLogin;
