import { useState } from "react";
import axios from "axios";

export default function CibaLogin() {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await axios.post(
        "http://localhost:4000/auth/ciba",
        { username },
        { withCredentials: true }
      );

      console.log(data);
    } catch (error) {
      console.error("Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleLogin}>
      <h2>CIBA Login</h2>

      <input
        type="text"
        placeholder="Enter username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
      />

      <button disabled={loading}>
        {loading ? "Waiting for approval..." : "Continue"}
      </button>
    </form>
  );
}