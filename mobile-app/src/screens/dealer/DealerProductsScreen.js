import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Alert,
} from "react-native";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../services/firebase/firebaseConfig";
import { useCart } from "../../context/CartContext";

export default function DealerProductsScreen({ route }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  const selectedCategory = route?.params?.category;

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q = query(
          collection(db, "products"),
          where("isActive", "==", true),
        );

        const snapshot = await getDocs(q);

        let productList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        if (selectedCategory) {
          productList = productList.filter(
            (item) => item.category === selectedCategory,
          );
        }

        setProducts(productList);
      } catch (error) {
        console.log("Dealer Products Error:", error);
        Alert.alert("Error", "Unable to load products.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategory]);

  const renderProduct = ({ item }) => (
    <View style={styles.card}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.image} />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text>No Image</Text>
        </View>
      )}

      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.price}>Dealer Price: ₹{item.dealerPrice}</Text>
      <Text style={styles.stock}>Stock: {item.stock}</Text>

      <Pressable
        style={styles.button}
        onPress={() => {
          addToCart({ ...item, customerPrice: item.dealerPrice });
          Alert.alert("Added", "Product added to dealer cart.");
        }}
      >
        <Text style={styles.buttonText}>Add to Bulk Cart</Text>
      </Pressable>
    </View>
  );

  if (loading) {
    return <Text style={styles.message}>Loading products...</Text>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Wholesale Products</Text>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={renderProduct}
        numColumns={2}
        ListEmptyComponent={
          <Text style={styles.message}>No products found.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5FAFF",
    padding: 12,
  },
  heading: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#123B59",
  },
  card: {
    flex: 1,
    backgroundColor: "#fff",
    margin: 6,
    padding: 10,
    borderRadius: 10,
  },
  image: {
    width: "100%",
    height: 110,
    resizeMode: "contain",
  },
  imagePlaceholder: {
    height: 110,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#eee",
  },
  name: {
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 8,
  },
  price: {
    color: "#087EBD",
    fontWeight: "bold",
    marginTop: 5,
  },
  stock: {
    color: "green",
    marginTop: 4,
  },
  button: {
    backgroundColor: "#087EBD",
    padding: 10,
    borderRadius: 7,
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
  message: {
    textAlign: "center",
    marginTop: 30,
  },
});
