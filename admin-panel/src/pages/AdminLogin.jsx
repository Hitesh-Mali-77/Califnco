import { useState, useEffect } from "react";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../services/firebase/firebaseConfig";
import AdminDashboard from "./AdminDashboard";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check existing Firebase authentication
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));

          if (userDoc.exists() && userDoc.data().role === "admin") {
            localStorage.setItem("username", userDoc.data().email);
            setIsLoggedIn(true);
          } else {
            await signOut(auth);
            localStorage.removeItem("username");
            setIsLoggedIn(false);
          }
        } catch (error) {
          console.error("Auth verification error:", error);
          await signOut(auth);
          localStorage.removeItem("username");
          setIsLoggedIn(false);
        }
      } else {
        localStorage.removeItem("username");
        setIsLoggedIn(false);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Admin login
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

      localStorage.setItem("username", userDoc.data().email);

      setIsLoggedIn(true);
    } catch (error) {
      alert("Login failed: " + error.message);
    }
  };

  // Logout
  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem("username");
    setIsLoggedIn(false);
  };

  if (loading) {
    return <h3>Checking authentication...</h3>;
  }

  if (isLoggedIn) {
    return <AdminDashboard onLogout={handleLogout} />;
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
