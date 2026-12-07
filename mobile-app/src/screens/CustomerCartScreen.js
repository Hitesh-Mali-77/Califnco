import React from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Pressable,
  Alert,
} from "react-native";
import { useCart } from "../context/CartContext";

export default function CustomerCartScreen({ navigation }) {
  const { cartItems, increaseQuantity, decreaseQuantity, removeFromCart } =
    useCart();

  const total = cartItems.reduce(
    (sum, item) => sum + item.customerPrice * item.quantity,
    0,
  );

  const isStockValid = cartItems.every(
    (item) => item.quantity <= (Number(item.stock) || 0),
  );

  const handleIncrease = (item) => {
    const stock = Number(item.stock) || 0;

    if (item.quantity >= stock) {
      Alert.alert("Stock Limit", `Only ${stock} units are available.`);
      return;
    }

    increaseQuantity(item.id);
  };

  const handleCheckout = () => {
    if (!isStockValid) {
      Alert.alert("Stock Error", "Please update product quantities.");
      return;
    }

    navigation.navigate("CustomerCheckout");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>My Cart 🛒</Text>
        <Text style={styles.subtitle}>
          {cartItems.length} items in your cart
        </Text>

        {cartItems.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Your cart is empty.</Text>
          </View>
        ) : (
          <>
            <FlatList
              data={cartItems}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => {
                const stock = Number(item.stock) || 0;

                return (
                  <View style={styles.card}>
                    <Text style={styles.name}>{item.name}</Text>

                    <Text style={styles.detail}>
                      Price: ₹{item.customerPrice}
                    </Text>

                    <Text style={styles.stock}>Available Stock: {stock}</Text>

                    <View style={styles.quantityRow}>
                      <Text style={styles.detail}>Quantity:</Text>

                      <Pressable
                        style={styles.quantityButton}
                        onPress={() => decreaseQuantity(item.id)}
                      >
                        <Text style={styles.buttonText}>−</Text>
                      </Pressable>

                      <Text style={styles.quantity}>{item.quantity}</Text>

                      <Pressable
                        style={[
                          styles.quantityButton,
                          item.quantity >= stock && styles.disabledButton,
                        ]}
                        onPress={() => handleIncrease(item)}
                        disabled={item.quantity >= stock}
                      >
                        <Text style={styles.buttonText}>+</Text>
                      </Pressable>
                    </View>

                    <Text style={styles.subtotal}>
                      Subtotal: ₹{item.customerPrice * item.quantity}
                    </Text>

                    <Pressable
                      style={styles.removeButton}
                      onPress={() => removeFromCart(item.id)}
                    >
                      <Text style={styles.removeText}>Remove</Text>
                    </Pressable>
                  </View>
                );
              }}
            />

            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>Grand Total</Text>

              <View style={styles.checkoutSection}>
                <Text style={styles.total}>₹{total}</Text>

                <Pressable
                  style={[
                    styles.checkoutButton,
                    !isStockValid && styles.disabledButton,
                  ]}
                  onPress={handleCheckout}
                  disabled={!isStockValid}
                >
                  <Text style={styles.checkoutButtonText}>
                    Proceed to Checkout →
                  </Text>
                </Pressable>
              </View>
            </View>
          </>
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
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#172B4D",
  },
  subtitle: {
    fontSize: 14,
    color: "#777",
    marginTop: 6,
    marginBottom: 18,
  },
  listContent: {
    paddingBottom: 15,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 14,
    marginBottom: 14,
    elevation: 2,
  },
  name: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#172B4D",
    marginBottom: 10,
  },
  detail: {
    fontSize: 14,
    color: "#555",
  },
  stock: {
    fontSize: 13,
    color: "#16834A",
    marginTop: 5,
  },
  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 12,
  },
  quantityButton: {
    backgroundColor: "#087EBD",
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  disabledButton: {
    backgroundColor: "#AAB4BE",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "bold",
  },
  quantity: {
    fontSize: 16,
    fontWeight: "bold",
  },
  subtotal: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#087EBD",
    marginTop: 12,
  },
  removeButton: {
    alignSelf: "flex-end",
    marginTop: 10,
    paddingVertical: 7,
    paddingHorizontal: 14,
    backgroundColor: "#FDECEC",
    borderRadius: 8,
  },
  removeText: {
    color: "#D32F2F",
    fontWeight: "bold",
  },
  totalContainer: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 14,
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 3,
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: "600",
    color: "#172B4D",
  },
  checkoutSection: {
    alignItems: "flex-end",
  },
  total: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#087EBD",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#777",
  },
  checkoutButton: {
    backgroundColor: "#087EBD",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 15,
  },
  checkoutButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
