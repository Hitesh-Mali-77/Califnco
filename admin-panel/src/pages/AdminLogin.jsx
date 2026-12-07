import { useState } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../services/firebase/firebaseConfig";
import AdminDashboard from "./AdminDashboard";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const result = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );

      const userDoc = await getDoc(doc(db, "users", result.user.uid));

      if (!userDoc.exists() || userDoc.data().role !== "admin") {
        await signOut(auth);
        alert("Access denied. Admin account required.");
        return;
      }

      setIsLoggedIn(true);
    } catch (error) {
      alert("Login failed: " + error.message);
    }
  };

  if (isLoggedIn) {
    return <AdminDashboard />;
  }
  return (
    <div style={{ maxWidth: "400px", margin: "100px auto" }}>
      <h2>Califnco Admin Login</h2>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <br />
        <br />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <br />
        <br />

        <button type="submit">Login</button>
      </form>
    </div>
  );
}

export default AdminLogin;
