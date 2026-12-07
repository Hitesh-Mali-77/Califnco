import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";

import { collection, query, where, onSnapshot } from "firebase/firestore";

import { auth, db } from "../../services/firebase/firebaseConfig";

const orderSteps = [
  { key: "placed", label: "Placed", description: "Order received" },
  { key: "confirmed", label: "Confirmed", description: "Order confirmed" },
  { key: "shipped", label: "Shipped", description: "Order dispatched" },
  { key: "delivered", label: "Delivered", description: "Order delivered" },
];

function OrderTracking({ status }) {
  const currentIndex = orderSteps.findIndex((step) => step.key === status);

  if (status === "cancelled") {
    return (
      <View style={styles.cancelledBox}>
        <Text style={styles.cancelledText}>✕ Order Cancelled</Text>
      </View>
    );
  }

  return (
    <View style={styles.trackingContainer}>
      <Text style={styles.trackingTitle}>Order Tracking</Text>

      {orderSteps.map((step, index) => {
        const completed = currentIndex >= index;

        return (
          <View key={step.key} style={styles.stepRow}>
            <View style={styles.timeline}>
              <View
                style={[styles.stepCircle, completed && styles.completedCircle]}
              >
                <Text style={styles.stepCheck}>{completed ? "✓" : ""}</Text>
              </View>

              {index !== orderSteps.length - 1 && (
                <View
                  style={[
                    styles.connector,
                    currentIndex > index && styles.completedConnector,
                  ]}
                />
              )}
            </View>

            <View style={styles.stepInfo}>
              <Text
                style={[styles.stepLabel, completed && styles.completedLabel]}
              >
                {step.label}
              </Text>

              <Text style={styles.stepDescription}>{step.description}</Text>
            </View>
          </View>
        );
      })}

      {currentIndex === -1 && (
        <Text style={styles.unknownStatus}>
          Current status: {status || "Unknown"}
        </Text>
      )}
    </View>
  );
}

export default function CustomerOrdersScreen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;

    if (!user) {
      setLoading(false);
      return;
    }

    const q = query(collection(db, "orders"), where("userId", "==", user.uid));

    // Listen for live order status updates
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const orderList = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));

        setOrders(orderList);
        setLoading(false);
      },
      (error) => {
        console.log("FETCH ORDERS ERROR:", error);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#087EBD" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>My Orders 📦</Text>

        {orders.length === 0 ? (
          <Text style={styles.emptyText}>No orders found.</Text>
        ) : (
          <FlatList
            data={orders}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.orderId}>
                  Order ID: {item.id.slice(0, 8)}
                </Text>

                <View style={styles.divider} />

                <Text style={styles.sectionTitle}>Products</Text>

                {item.items?.map((product, index) => (
                  <View key={index} style={styles.productRow}>
                    <Text style={styles.product}>
                      {product.name} × {product.quantity}
                    </Text>

                    <Text style={styles.productPrice}>
                      ₹{product.price * product.quantity}
                    </Text>
                  </View>
                ))}

                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Total Amount</Text>
                  <Text style={styles.amount}>₹{item.totalAmount}</Text>
                </View>

                <OrderTracking status={item.orderStatus} />

                <View style={styles.infoBox}>
                  <Text style={styles.infoText}>
                    Payment: {item.paymentStatus}
                  </Text>

                  <Text style={styles.infoText}>
                    Delivery Address: {item.address}
                  </Text>
                </View>
              </View>
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  container: {
    flex: 1,
    padding: 18,
    paddingTop: 25,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#172B4D",
    marginBottom: 20,
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 17,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 2,
  },
  orderId: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#172B4D",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 14,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#172B4D",
    marginBottom: 10,
  },
  productRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  product: {
    flex: 1,
    fontSize: 14,
    color: "#555",
    marginRight: 10,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: "600",
    color: "#555",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderColor: "#E5E7EB",
    paddingTop: 12,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#172B4D",
  },
  amount: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#087EBD",
  },
  trackingContainer: {
    backgroundColor: "#F8FAFC",
    padding: 15,
    borderRadius: 10,
    marginTop: 18,
  },
  trackingTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#172B4D",
    marginBottom: 15,
  },
  stepRow: {
    flexDirection: "row",
    minHeight: 55,
  },
  timeline: {
    width: 28,
    alignItems: "center",
  },
  stepCircle: {
    width: 23,
    height: 23,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#B8C2CC",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    zIndex: 1,
  },
  completedCircle: {
    backgroundColor: "#16834A",
    borderColor: "#16834A",
  },
  stepCheck: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold",
  },
  connector: {
    width: 2,
    height: 32,
    backgroundColor: "#D5DCE3",
  },
  completedConnector: {
    backgroundColor: "#16834A",
  },
  stepInfo: {
    marginLeft: 10,
    paddingBottom: 15,
  },
  stepLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#929BA5",
  },
  completedLabel: {
    color: "#16834A",
  },
  stepDescription: {
    fontSize: 12,
    color: "#888",
    marginTop: 3,
  },
  cancelledBox: {
    marginTop: 18,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#FDECEC",
  },
  cancelledText: {
    color: "#D32F2F",
    fontWeight: "bold",
    fontSize: 15,
  },
  unknownStatus: {
    color: "#D97706",
    fontSize: 12,
    marginTop: 8,
  },
  infoBox: {
    borderTopWidth: 1,
    borderColor: "#E5E7EB",
    marginTop: 12,
    paddingTop: 12,
  },
  infoText: {
    fontSize: 13,
    color: "#666",
    marginBottom: 7,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    color: "#777",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
