import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import { collection, query, where, onSnapshot } from "firebase/firestore";

import { auth, db } from "../../services/firebase/firebaseConfig";

const serviceSteps = [
  { key: "pending", label: "Pending", description: "Request received" },
  { key: "approved", label: "Approved", description: "Service approved" },
  { key: "completed", label: "Completed", description: "Service completed" },
];

function ServiceTracking({ status }) {
  if (status === "rejected") {
    return (
      <View style={styles.rejectedBox}>
        <Text style={styles.rejectedText}>✕ Service Request Rejected</Text>
      </View>
    );
  }

  const currentIndex = serviceSteps.findIndex((step) => step.key === status);

  return (
    <View style={styles.trackingContainer}>
      <Text style={styles.trackingTitle}>Service Progress</Text>

      {serviceSteps.map((step, index) => {
        const completed = currentIndex >= index;

        return (
          <View key={step.key} style={styles.stepRow}>
            <View style={styles.timeline}>
              <View
                style={[styles.circle, completed && styles.completedCircle]}
              >
                <Text style={styles.check}>{completed ? "✓" : ""}</Text>
              </View>

              {index !== serviceSteps.length - 1 && (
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

              <Text style={styles.description}>{step.description}</Text>
            </View>
          </View>
        );
      })}

      {currentIndex === -1 && (
        <Text style={styles.unknownStatus}>Status: {status || "Unknown"}</Text>
      )}
    </View>
  );
}

export default function CustomerServiceHistoryScreen() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;

    if (!user) {
      setLoading(false);
      return;
    }

    const bookingsQuery = query(
      collection(db, "serviceBookings"),
      where("userId", "==", user.uid),
    );

    const unsubscribe = onSnapshot(
      bookingsQuery,
      (snapshot) => {
        const bookingList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setBookings(bookingList);
        setLoading(false);
      },
      (error) => {
        console.log("SERVICE HISTORY ERROR:", error);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  const renderBooking = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.serviceType}>{item.serviceType}</Text>

      <Text style={styles.detail}>Name: {item.customerName}</Text>

      <Text style={styles.detail}>Phone: {item.phone}</Text>

      <Text style={styles.detail}>Address: {item.address}</Text>

      <Text style={styles.detail}>
        Description: {item.description || "Not provided"}
      </Text>

      <View style={styles.divider} />

      <ServiceTracking status={item.status || "pending"} />
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Service Requests 🛠️</Text>

      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        renderItem={renderBooking}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.empty}>No service requests found.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    padding: 15,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  heading: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 15,
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  serviceType: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2563eb",
    marginBottom: 10,
  },
  detail: {
    fontSize: 14,
    color: "#334155",
    marginBottom: 6,
  },
  divider: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginVertical: 12,
  },
  trackingContainer: {
    backgroundColor: "#f8fafc",
    padding: 12,
    borderRadius: 10,
  },
  trackingTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 14,
  },
  stepRow: {
    flexDirection: "row",
    minHeight: 52,
  },
  timeline: {
    width: 26,
    alignItems: "center",
  },
  circle: {
    width: 22,
    height: 22,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#cbd5e1",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  completedCircle: {
    backgroundColor: "#0f766e",
    borderColor: "#0f766e",
  },
  check: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "bold",
  },
  connector: {
    width: 2,
    height: 30,
    backgroundColor: "#cbd5e1",
  },
  completedConnector: {
    backgroundColor: "#0f766e",
  },
  stepInfo: {
    marginLeft: 10,
    paddingBottom: 12,
  },
  stepLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#94a3b8",
  },
  completedLabel: {
    color: "#0f766e",
  },
  description: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 3,
  },
  rejectedBox: {
    backgroundColor: "#fee2e2",
    padding: 13,
    borderRadius: 8,
  },
  rejectedText: {
    color: "#b91c1c",
    fontWeight: "bold",
    fontSize: 14,
  },
  unknownStatus: {
    color: "#d97706",
    fontSize: 12,
  },
  empty: {
    textAlign: "center",
    color: "#64748b",
    marginTop: 30,
  },
});
