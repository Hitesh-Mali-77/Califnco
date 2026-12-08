import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
} from "firebase/firestore";

import { db } from "../services/firebase/firebaseConfig";
import AdminOrders from "./AdminOrders";
import AdminProducts from "./AdminProducts";
import AdminServices from "./AdminServices";
import AdminBulkProducts from "./AdminBulkProducts";

function AdminDashboard({ onLogout }) {
  const [showBulkProducts, setShowBulkProducts] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [showProducts, setShowProducts] = useState(false);
  const [showServices, setShowServices] = useState(false);

  const [dealers, setDealers] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleDealerStatus = async (dealerId, status) => {
    try {
      await updateDoc(doc(db, "users", dealerId), {
        dealerStatus: status,
      });

      setDealers((prevDealers) =>
        prevDealers.filter((dealer) => dealer.id !== dealerId),
      );

      alert(`Dealer ${status} successfully!`);
    } catch (error) {
      console.log("Dealer Status Error:", error.message);
      alert("Unable to update dealer status.");
    }
  };

  useEffect(() => {
    const fetchDealers = async () => {
      try {
        const q = query(
          collection(db, "users"),
          where("role", "==", "dealer"),
          where("dealerStatus", "==", "pending"),
        );

        const snapshot = await getDocs(q);

        const dealerList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setDealers(dealerList);
      } catch (error) {
        console.log("Dealer Fetch Error:", error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDealers();
  }, []);

  if (showOrders) {
    return (
      <div>
        <button onClick={() => setShowOrders(false)}>Back to Dashboard</button>
        <AdminOrders />
      </div>
    );
  }

  if (showProducts) {
    return (
      <div>
        <button onClick={() => setShowProducts(false)}>
          Back to Dashboard
        </button>
        <AdminProducts />
      </div>
    );
  }

  if (showServices) {
    return (
      <div>
        <button onClick={() => setShowServices(false)}>
          Back to Dashboard
        </button>
        <AdminServices />
      </div>
    );
  }
  if (showBulkProducts) {
    return (
      <div>
        <button onClick={() => setShowBulkProducts(false)}>
          Back to Dashboard
        </button>
        <AdminBulkProducts />
      </div>
    );
  }

  return (
    <>
      <h2>Admin Dashboard</h2>
      <button onClick={onLogout}>Logout</button>

      <div style={{ padding: "30px" }}>
        <h1>Califnco Admin Dashboard</h1>

        <button onClick={() => setShowOrders(true)}>Manage Orders</button>

        <button onClick={() => setShowProducts(true)}>Manage Products</button>

        <button onClick={() => setShowServices(true)}>Manage Services</button>

        <button onClick={() => setShowBulkProducts(true)}>
          Bulk Product Upload
        </button>
        <h2>Pending Dealer Applications</h2>

        {loading ? (
          <p>Loading dealers...</p>
        ) : dealers.length === 0 ? (
          <p>No pending dealer applications.</p>
        ) : (
          dealers.map((dealer) => (
            <div
              key={dealer.id}
              style={{
                border: "1px solid #ccc",
                padding: "15px",
                marginBottom: "15px",
                borderRadius: "8px",
              }}
            >
              <h3>{dealer.businessName}</h3>
              <p>Name: {dealer.name}</p>
              <p>Email: {dealer.email}</p>
              <p>Phone: {dealer.phone}</p>
              <p>Address: {dealer.businessAddress}</p>
              <p>Status: {dealer.dealerStatus}</p>

              <button onClick={() => handleDealerStatus(dealer.id, "approved")}>
                Approve
              </button>

              <button onClick={() => handleDealerStatus(dealer.id, "rejected")}>
                Reject
              </button>
            </div>
          ))
        )}
      </div>
    </>
  );
}

export default AdminDashboard;
