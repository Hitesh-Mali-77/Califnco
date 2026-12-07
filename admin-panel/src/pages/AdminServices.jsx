import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../services/firebase/firebaseConfig";

export default function AdminServices() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const q = query(
        collection(db, "serviceBookings"),
        orderBy("createdAt", "desc"),
      );

      const snapshot = await getDocs(q);

      setBookings(
        snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })),
      );
    } catch (error) {
      console.log("Fetch services error:", error);
      alert("Failed to load service bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await updateDoc(doc(db, "serviceBookings", id), { status });

      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === id ? { ...booking, status } : booking,
        ),
      );

      alert("Service status updated!");
    } catch (error) {
      console.log("Update status error:", error);
      alert("Failed to update status");
    }
  };

  if (loading) return <p>Loading service bookings...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Service Desk</h2>

      {bookings.length === 0 ? (
        <p>No service bookings found.</p>
      ) : (
        bookings.map((booking) => (
          <div
            key={booking.id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "8px",
              padding: "15px",
              marginBottom: "15px",
            }}
          >
            <h3>{booking.serviceType}</h3>
            <p>
              <b>Customer:</b> {booking.customerName}
            </p>
            <p>
              <b>Phone:</b> {booking.phone}
            </p>
            <p>
              <b>Address:</b> {booking.address}
            </p>
            <p>
              <b>Description:</b> {booking.description || "N/A"}
            </p>
            <p>
              <b>Status:</b> {booking.status}
            </p>

            <select
              value={booking.status}
              onChange={(e) => updateStatus(booking.id, e.target.value)}
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        ))
      )}
    </div>
  );
}
