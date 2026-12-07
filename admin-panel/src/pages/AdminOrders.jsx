import { useEffect, useState } from "react";
import { db } from "../services/firebase/firebaseConfig";
// import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
// import { collection, getDocs, doc, runTransaction } from "firebase/firestore";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  runTransaction,
} from "firebase/firestore";

async function sendOrderNotification(userId, newStatus, orderId) {
  try {
    // Get user's push token
    const tokenSnapshot = await getDoc(doc(db, "pushTokens", userId));

    if (!tokenSnapshot.exists()) {
      console.log("Push token not found for user:", userId);
      return;
    }

    const pushToken = tokenSnapshot.data().pushToken;
    console.log("Notification User ID:", userId);
    console.log("Push Token Available:", Boolean(pushToken));

    const messages = {
      confirmed: "Your order has been confirmed!",
      shipped: "Your order has been shipped!",
      delivered: "Your order has been delivered!",
      cancelled: "Your order has been cancelled.",
    };

    const response = await fetch(
      "https://califnco-notification-server.onrender.com/send-notification",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          to: pushToken,
          sound: "default",
          title: "Califnco Order Update",
          body: messages[newStatus] || "Your order status has changed.",
          data: {
            orderId,
            orderStatus: newStatus,
          },
        }),
      },
    );

    const result = await response.json();
    console.log("Notification Response:", result);
  } catch (error) {
    console.log("Notification Error:", error.message);
  }
}
function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        // Fetch all orders
        const orderSnapshot = await getDocs(collection(db, "orders"));

        // Fetch user profiles
        const userSnapshot = await getDocs(collection(db, "users"));

        const userMap = {};

        userSnapshot.docs.forEach((userDoc) => {
          userMap[userDoc.id] = userDoc.data();
        });

        const orderList = orderSnapshot.docs.map((item) => {
          const order = item.data();
          const user = userMap[order.userId] || {};

          return {
            id: item.id,
            ...order,
            userRole: user.role || "unknown",
            businessName: user.businessName || "",
          };
        });

        setOrders(orderList);
      } catch (error) {
        console.log("Orders Fetch Error:", error.message);
        alert("Unable to fetch orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const orderRef = doc(db, "orders", orderId);

      await runTransaction(db, async (transaction) => {
        const orderSnapshot = await transaction.get(orderRef);

        if (!orderSnapshot.exists()) {
          throw new Error("Order not found.");
        }

        const order = orderSnapshot.data();
        const currentStatus = order.orderStatus || "placed";

        const allowedTransitions = {
          placed: ["confirmed", "cancelled"],
          confirmed: ["shipped", "cancelled"],
          shipped: ["delivered"],
          delivered: [],
          cancelled: [],
        };

        if (!allowedTransitions[currentStatus]?.includes(newStatus)) {
          throw new Error(
            `Cannot change order from ${currentStatus} to ${newStatus}.`,
          );
        }

        // Confirm order: check and deduct stock
        if (currentStatus === "placed" && newStatus === "confirmed") {
          const quantities = {};

          order.items.forEach((item) => {
            if (
              !item.productId ||
              !Number.isInteger(item.quantity) ||
              item.quantity <= 0
            ) {
              throw new Error("Invalid product or quantity in order.");
            }

            quantities[item.productId] =
              (quantities[item.productId] || 0) + item.quantity;
          });

          const productEntries = Object.entries(quantities);

          // Read all products before writing
          const productSnapshots = [];

          for (const [productId, quantity] of productEntries) {
            const productRef = doc(db, "products", productId);
            const productSnapshot = await transaction.get(productRef);

            if (!productSnapshot.exists()) {
              throw new Error(`Product ${productId} not found.`);
            }

            const product = productSnapshot.data();
            const stock = Number(product.stock);

            if (product.isActive !== true) {
              throw new Error(`${product.name} is inactive.`);
            }

            if (!Number.isFinite(stock) || stock < quantity) {
              throw new Error(
                `Insufficient stock for ${product.name}. Available: ${product.stock}`,
              );
            }

            productSnapshots.push({
              ref: productRef,
              stock,
              quantity,
            });
          }

          // Deduct stock
          productSnapshots.forEach((product) => {
            transaction.update(product.ref, {
              stock: product.stock - product.quantity,
            });
          });

          transaction.update(orderRef, {
            orderStatus: "confirmed",
            stockDeducted: true,
          });
        } else if (
          currentStatus === "confirmed" &&
          newStatus === "cancelled" &&
          order.stockDeducted === true
        ) {
          // Restore stock when a confirmed order is cancelled
          const quantities = {};

          order.items.forEach((item) => {
            quantities[item.productId] =
              (quantities[item.productId] || 0) + item.quantity;
          });

          const productSnapshots = [];

          for (const [productId, quantity] of Object.entries(quantities)) {
            const productRef = doc(db, "products", productId);
            const productSnapshot = await transaction.get(productRef);

            if (!productSnapshot.exists()) {
              throw new Error(`Product ${productId} not found.`);
            }

            const product = productSnapshot.data();

            productSnapshots.push({
              ref: productRef,
              stock: Number(product.stock) || 0,
              quantity,
            });
          }

          productSnapshots.forEach((product) => {
            transaction.update(product.ref, {
              stock: product.stock + product.quantity,
            });
          });

          transaction.update(orderRef, {
            orderStatus: "cancelled",
            stockDeducted: false,
          });
        } else {
          transaction.update(orderRef, {
            orderStatus: newStatus,
          });
        }
      });
      // Send notification after successful order update
      const updatedOrderSnapshot = await getDoc(orderRef);

      if (updatedOrderSnapshot.exists()) {
        const updatedOrder = updatedOrderSnapshot.data();

        await sendOrderNotification(updatedOrder.userId, newStatus, orderId);
      }

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === orderId
            ? {
                ...order,
                orderStatus: newStatus,
                ...(newStatus === "confirmed" ? { stockDeducted: true } : {}),
                ...(newStatus === "cancelled" ? { stockDeducted: false } : {}),
              }
            : order,
        ),
      );

      alert("Order status and stock updated successfully!");
    } catch (error) {
      console.log("Update Error:", error);
      alert(error.message || "Unable to update order status.");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return date.toDate ? date.toDate().toLocaleString() : "Not available";
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Order Management</h2>

      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 ? (
        <p>No orders available yet.</p>
      ) : (
        orders.map((order) => (
          <div
            key={order.id}
            style={{
              border: "1px solid #ccc",
              padding: "20px",
              marginBottom: "20px",
              borderRadius: "10px",
              backgroundColor: "#fff",
            }}
          >
            <h3>Order ID: {order.id}</h3>

            <p>
              <strong>Order Type: </strong>
              <span
                style={{
                  color: order.userRole === "dealer" ? "#1565c0" : "#2e7d32",
                  fontWeight: "bold",
                }}
              >
                {order.userRole === "dealer"
                  ? "Dealer Order"
                  : order.userRole === "customer"
                    ? "Customer Order"
                    : "Unknown User"}
              </span>
            </p>

            <hr />

            <h4>Customer / Dealer Details</h4>

            <p>
              <strong>Name:</strong> {order.customerName || "N/A"}
            </p>

            {order.userRole === "dealer" && (
              <p>
                <strong>Business Name:</strong> {order.businessName || "N/A"}
              </p>
            )}

            <p>
              <strong>User ID:</strong> {order.userId}
            </p>
            <p>
              <strong>Delivery Address:</strong> {order.address}
            </p>

            <hr />

            <h4>Ordered Products</h4>

            {order.items?.length > 0 ? (
              order.items.map((product, index) => (
                <div
                  key={product.productId || index}
                  style={{
                    padding: "10px",
                    marginBottom: "10px",
                    backgroundColor: "#f5f5f5",
                    borderRadius: "6px",
                  }}
                >
                  <p>
                    <strong>Product:</strong>{" "}
                    {product.name || product.productName || product.productId}
                  </p>

                  <p>
                    <strong>Quantity:</strong> {product.quantity}
                  </p>

                  <p>
                    <strong>Price:</strong> ₹{product.price}
                  </p>

                  <p>
                    <strong>Subtotal:</strong> ₹
                    {(product.price || 0) * (product.quantity || 0)}
                  </p>
                </div>
              ))
            ) : (
              <p>No product details available.</p>
            )}

            <hr />

            <h4>Payment & Order Details</h4>

            <p>
              <strong>Total Amount:</strong> ₹{order.totalAmount}
            </p>

            <p>
              <strong>Payment Status:</strong> {order.paymentStatus}
            </p>

            <p>
              <strong>Order Date:</strong> {formatDate(order.createdAt)}
            </p>

            <p>
              <strong>Order Status:</strong> {order.orderStatus}
            </p>

            <label>
              <strong>Update Order Status:</strong>
            </label>
            <br />

            <select
              value={order.orderStatus || "placed"}
              onChange={(e) => updateOrderStatus(order.id, e.target.value)}
              style={{
                padding: "8px",
                marginTop: "8px",
                borderRadius: "5px",
              }}
            >
              <option value="placed">Placed</option>
              <option value="confirmed">Confirmed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        ))
      )}
    </div>
  );
}

export default AdminOrders;
