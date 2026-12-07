import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../services/firebase/firebaseConfig";
import { useCart } from "../../context/CartContext";

export default function DealerCheckoutScreen({ navigation }) {
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { cartItems, clearCart } = useCart();

  const total = cartItems.reduce(
    (sum, item) => sum + item.dealerPrice * item.quantity,
    0,
  );

  const handlePlaceOrder = async () => {
    const user = auth.currentUser;

    if (!user) {
      Alert.alert("Login Required", "Please login again.");
      return;
    }

    if (!address.trim()) {
      Alert.alert("Address Required", "Please enter delivery address.");
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert("Empty Cart", "Please add products first.");
      return;
    }

    try {
      setSubmitting(true);

      const orderData = {
        userId: user.uid,
        customerName: user.displayName || "Dealer",
        // role: "dealer",
        items: cartItems.map((item) => ({
          productId: item.id,
          name: item.name,
          price: item.dealerPrice,
          quantity: item.quantity,
        })),
        totalAmount: total,
        address: address.trim(),
        paymentStatus: "pending",
        orderStatus: "placed",
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, "orders"), orderData);

      clearCart();

      Alert.alert(
        "Bulk Order Placed!",
        "Your dealer order has been submitted successfully.",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("DealerHome"),
          },
        ],
      );
    } catch (error) {
      console.log("Dealer Order Error:", error);
      Alert.alert("Error", "Unable to place bulk order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Dealer Checkout</Text>

      <Text style={styles.label}>Delivery Address</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter business delivery address"
        value={address}
        onChangeText={setAddress}
        multiline
      />

      <Text style={styles.label}>Bulk Order Summary</Text>

      {cartItems.map((item) => (
        <View key={item.id} style={styles.item}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text>
            ₹{item.dealerPrice} × {item.quantity}
          </Text>
        </View>
      ))}

      <Text style={styles.total}>Total: ₹{total}</Text>

      <Pressable
        style={[styles.button, submitting && { opacity: 0.6 }]}
        onPress={handlePlaceOrder}
        disabled={submitting}
      >
        <Text style={styles.buttonText}>
          {submitting ? "Submitting..." : "Place Bulk Order"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5FAFF",
    padding: 20,
  },
  heading: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#123B59",
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    minHeight: 65,
    textAlignVertical: "top",
  },
  item: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  itemName: {
    fontWeight: "bold",
    marginBottom: 5,
  },
  total: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#087EBD",
    padding: 15,
    borderRadius: 8,
    marginBottom: 30,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
});
