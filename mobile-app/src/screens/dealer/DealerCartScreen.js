import React from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Alert,
} from "react-native";
import { useCart } from "../../context/CartContext";

export default function DealerCartScreen({ navigation }) {
  const { cartItems, increaseQuantity, decreaseQuantity, removeFromCart } =
    useCart();

  const total = cartItems.reduce(
    (sum, item) => sum + item.dealerPrice * item.quantity,
    0,
  );

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.price}>Dealer Price: ₹{item.dealerPrice}</Text>

      <View style={styles.row}>
        <Pressable
          style={styles.qtyButton}
          onPress={() => decreaseQuantity(item.id)}
        >
          <Text style={styles.qtyText}>-</Text>
        </Pressable>

        <Text style={styles.quantity}>{item.quantity}</Text>

        <Pressable
          style={styles.qtyButton}
          onPress={() => increaseQuantity(item.id)}
        >
          <Text style={styles.qtyText}>+</Text>
        </Pressable>

        <Pressable
          style={styles.removeButton}
          onPress={() => removeFromCart(item.id)}
        >
          <Text style={styles.removeText}>Remove</Text>
        </Pressable>
      </View>

      <Text style={styles.subtotal}>
        Subtotal: ₹{item.dealerPrice * item.quantity}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Dealer Bulk Cart</Text>

      {cartItems.length === 0 ? (
        <Text style={styles.empty}>Your cart is empty.</Text>
      ) : (
        <>
          <FlatList
            data={cartItems}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
          />

          <View style={styles.footer}>
            <Text style={styles.total}>Total: ₹{total}</Text>

            <Pressable
              style={styles.checkoutButton}
              onPress={() => navigation.navigate("DealerCheckout")}
            >
              <Text style={styles.checkoutText}>Proceed to Checkout</Text>
            </Pressable>
          </View>
        </>
      )}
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
  name: {
    fontSize: 16,
    fontWeight: "bold",
  },
  price: {
    color: "#087EBD",
    marginTop: 5,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  qtyButton: {
    backgroundColor: "#087EBD",
    paddingHorizontal: 13,
    paddingVertical: 5,
    borderRadius: 5,
  },
  qtyText: {
    color: "#fff",
    fontSize: 18,
  },
  quantity: {
    marginHorizontal: 15,
    fontWeight: "bold",
  },
  removeButton: {
    marginLeft: "auto",
    backgroundColor: "#FFE5E5",
    padding: 8,
    borderRadius: 5,
  },
  removeText: {
    color: "red",
  },
  subtotal: {
    marginTop: 10,
    fontWeight: "bold",
  },
  footer: {
    paddingVertical: 15,
  },
  total: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
  },
  checkoutButton: {
    backgroundColor: "#087EBD",
    padding: 15,
    borderRadius: 8,
  },
  checkoutText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
  empty: {
    textAlign: "center",
    marginTop: 30,
  },
});
