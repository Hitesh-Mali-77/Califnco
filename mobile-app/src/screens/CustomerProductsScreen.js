import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../services/firebase/firebaseConfig";
import { useCart } from "../context/CartContext";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Image,
  Pressable,
} from "react-native";

function CustomerProductsScreen({ route, navigation }) {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const selectedCategory = route?.params?.category;

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q = query(
          collection(db, "products"),
          where("isActive", "==", true),
        );

        const snapshot = await getDocs(q);

        const productList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setProducts(productList);
        console.log("FETCHED PRODUCTS:", productList);
        console.log("SELECTED CATEGORY:", selectedCategory);
      } catch (error) {
        console.log("Products Fetch Error:", error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = selectedCategory
    ? products.filter(
        (p) =>
          p.category?.trim().toLowerCase() ===
          selectedCategory.trim().toLowerCase(),
      )
    : products;

  const renderProduct = ({ item }) => (
    <Pressable
      style={styles.card}
      onPress={() =>
        navigation.navigate("ProductDetails", {
          product: item,
        })
      }
    >
      <View style={styles.imageBox}>
        {item.imageUrl ? (
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.productImage}
            resizeMode="contain"
          />
        ) : (
          <Text style={styles.productIcon}>💧</Text>
        )}
      </View>

      <Text style={styles.category}>{item.category}</Text>

      <Text style={styles.name} numberOfLines={2}>
        {item.name}
      </Text>

      <Text style={styles.price}>₹{item.customerPrice}</Text>

      <Text style={styles.stock}>
        {item.stock > 0 ? "✓ In Stock" : "Out of Stock"}
      </Text>
      <Pressable
        style={styles.addButton}
        onPress={(event) => {
          event.stopPropagation();
          addToCart(item);
          alert("Product added to cart!");
        }}
      >
        <Text style={styles.addButtonText}>Add to Cart</Text>
      </Pressable>
    </Pressable>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#087EBD" />
        <Text style={styles.loadingText}>Loading products...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Discover Products</Text>
        <Text style={styles.headerSubtitle}>
          Find the perfect water solution for your home.
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.heading}>{selectedCategory || "All Products"}</Text>

        <Text style={styles.count}>
          {filteredProducts.length} products available
        </Text>

        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id}
          renderItem={renderProduct}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No products available in this category.
            </Text>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F8FC",
  },
  header: {
    backgroundColor: "#087EBD",
    padding: 24,
    paddingTop: 30,
    paddingBottom: 35,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "bold",
  },
  headerSubtitle: {
    color: "#EAF6FF",
    fontSize: 13,
    marginTop: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  heading: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#123B59",
  },
  count: {
    color: "#718096",
    marginTop: 5,
    marginBottom: 18,
    fontSize: 13,
  },
  list: {
    paddingBottom: 25,
  },
  row: {
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 12,
    marginBottom: 15,
    elevation: 3,
  },
  imageBox: {
    height: 115,
    backgroundColor: "#E8F5FC",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  productIcon: {
    fontSize: 55,
  },
  category: {
    color: "#087EBD",
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 5,
  },
  name: {
    color: "#123B59",
    fontSize: 15,
    fontWeight: "bold",
    minHeight: 38,
  },
  price: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#123B59",
    marginTop: 8,
  },
  stock: {
    color: "#16834A",
    fontSize: 12,
    marginTop: 6,
    fontWeight: "600",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#123B59",
  },
  empty: {
    textAlign: "center",
    color: "#718096",
    marginTop: 30,
  },
  productImage: {
    width: "100%",
    height: 100,
  },
  addButton: {
    backgroundColor: "#087EBD",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});

export default CustomerProductsScreen;
