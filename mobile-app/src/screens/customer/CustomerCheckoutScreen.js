import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";

import { useCart } from "../../context/CartContext";
import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  getDoc,
} from "firebase/firestore";

import { auth, db } from "../../services/firebase/firebaseConfig";

export default function CustomerCheckoutScreen({ navigation }) {
  const { cartItems, clearCart } = useCart();

  const [address, setAddress] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);

  const total = cartItems.reduce(
    (sum, item) => sum + item.customerPrice * item.quantity,
    0,
  );

  const handlePlaceOrder = async () => {
    if (!address.trim()) {
      Alert.alert("Address Required", "Please enter your delivery address.");
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert("Empty Cart", "Please add products to your cart.");
      return;
    }

    const user = auth.currentUser;

    if (!user) {
      Alert.alert("Login Required", "Please login first.");
      return;
    }

    if (placingOrder) return;

    try {
      setPlacingOrder(true);

      // Check latest product stock from Firestore
      for (const item of cartItems) {
        const productRef = doc(db, "products", item.id);
        const productSnapshot = await getDoc(productRef);

        if (!productSnapshot.exists()) {
          Alert.alert(
            "Product Unavailable",
            `${item.name} is no longer available.`,
          );
          return;
        }

        const latestProduct = productSnapshot.data();
        const availableStock = Number(latestProduct.stock) || 0;

        if (latestProduct.isActive !== true) {
          Alert.alert(
            "Product Unavailable",
            `${item.name} is currently unavailable.`,
          );
          return;
        }

        if (availableStock < item.quantity) {
          Alert.alert(
            "Insufficient Stock",
            `${item.name}: Only ${availableStock} units are currently available. Please update your cart.`,
          );
          return;
        }
      }

      // Save order after stock validation
      const orderData = {
        userId: user.uid,
        customerName: user.displayName || "Customer",
        items: cartItems.map((item) => ({
          productId: item.id,
          name: item.name,
          price: item.customerPrice,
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
        "Order Placed Successfully! 🎉",
        "Your order has been saved.",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("CustomerOrders"),
          },
        ],
      );
    } catch (error) {
      console.log("ORDER ERROR:", error);
      Alert.alert("Error", error.message);
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Checkout</Text>

        <Text style={styles.heading}>Delivery Address</Text>

        <TextInput
          style={styles.addressInput}
          placeholder="Enter your full delivery address"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          value={address}
          onChangeText={setAddress}
        />

        <Text style={styles.heading}>Order Summary</Text>

        {cartItems.map((item) => (
          <View key={item.id} style={styles.productRow}>
            <Text style={styles.productName}>
              {item.name} x {item.quantity}
            </Text>

            <Text style={styles.price}>
              ₹{item.customerPrice * item.quantity}
            </Text>
          </View>
        ))}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.total}>₹{total}</Text>
        </View>

        <Pressable
          style={[
            styles.placeOrderButton,
            placingOrder && styles.disabledButton,
          ]}
          onPress={handlePlaceOrder}
          disabled={placingOrder}
        >
          {placingOrder ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Place Order</Text>
          )}
        </Pressable>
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
    padding: 20,
    paddingTop: 25,
  },
  title: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#172B4D",
    marginBottom: 25,
  },
  heading: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#172B4D",
  },
  addressInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 10,
    padding: 14,
    height: 110,
    marginBottom: 25,
  },
  productRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  productName: {
    flex: 1,
    fontSize: 14,
    color: "#555",
    marginRight: 10,
  },
  price: {
    fontSize: 14,
    fontWeight: "600",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderColor: "#DDD",
    paddingTop: 18,
    marginTop: 10,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: "bold",
  },
  total: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#087EBD",
  },
  placeOrderButton: {
    backgroundColor: "#087EBD",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 30,
  },
  disabledButton: {
    backgroundColor: "#AAB4BE",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },
});
