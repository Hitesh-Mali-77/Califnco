import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { collection, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "../../services/firebase/firebaseConfig";

export default function DealerOrdersScreen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const user = auth.currentUser;

        if (!user) return;

        const q = query(
          collection(db, "orders"),
          where("userId", "==", user.uid),
        );

        const snapshot = await getDocs(q);

        const orderList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setOrders(orderList);
      } catch (error) {
        console.log("Dealer Orders Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const renderOrder = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.orderId}>Order ID: {item.id.slice(0, 10)}</Text>

      {item.items?.map((product, index) => (
        <View key={index} style={styles.product}>
          <Text style={styles.name}>{product.name}</Text>
          <Text>
            ₹{product.price} × {product.quantity}
          </Text>
        </View>
      ))}

      <Text style={styles.total}>Total: ₹{item.totalAmount}</Text>

      <Text style={styles.status}>Order Status: {item.orderStatus}</Text>

      <Text style={styles.payment}>Payment: {item.paymentStatus}</Text>

      <Text style={styles.address}>Delivery Address: {item.address}</Text>
    </View>
  );

  if (loading) {
    return <Text style={styles.message}>Loading orders...</Text>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Dealer Order History</Text>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrder}
        ListEmptyComponent={
          <Text style={styles.message}>No orders found.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5FAFF",
    padding: 15,
  },
  heading: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#123B59",
    marginBottom: 15,
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
  },
  orderId: {
    fontWeight: "bold",
    marginBottom: 10,
    color: "#087EBD",
  },
  product: {
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  name: {
    fontWeight: "bold",
  },
  total: {
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 10,
  },
  status: {
    color: "green",
    marginTop: 8,
    fontWeight: "bold",
  },
  payment: {
    marginTop: 5,
  },
  address: {
    marginTop: 5,
    color: "#555",
  },
  message: {
    textAlign: "center",
    marginTop: 30,
  },
});
