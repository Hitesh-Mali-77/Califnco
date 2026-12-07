import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Pressable,
  Alert,
} from "react-native";

import { useCart } from "../../context/CartContext";

export default function ProductDetailsScreen({ route, navigation }) {
  const { addToCart, increaseQuantity } = useCart();

  const product = route?.params?.product || {};

  const images = [
    ...new Set(
      [
        product.imageUrl,
        ...(Array.isArray(product.images) ? product.images : []),
      ].filter((image) => typeof image === "string" && image.trim()),
    ),
  ];

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const stock = Number(product.stock) || 0;
  const currentImage = images[selectedImage];

  const handleAddToCart = () => {
    if (stock <= 0) {
      Alert.alert("Out of Stock", "This product is currently unavailable.");
      return;
    }

    addToCart(product);

    for (let i = 1; i < quantity; i++) {
      increaseQuantity(product.id);
    }

    Alert.alert("Success", `${quantity} item(s) added to your cart!`, [
      { text: "Continue Shopping", style: "cancel" },
      {
        text: "Go to Cart",
        onPress: () => navigation.navigate("CustomerCart"),
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Product Image Gallery */}
      <View style={styles.gallery}>
        <View style={styles.mainImageBox}>
          {currentImage ? (
            <Image
              source={{ uri: currentImage }}
              style={styles.mainImage}
              resizeMode="contain"
            />
          ) : (
            <Text style={styles.placeholder}>💧</Text>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.thumbnailList}
        >
          {images.map((image, index) => (
            <Pressable
              key={`${image}-${index}`}
              onPress={() => setSelectedImage(index)}
              style={[
                styles.thumbnailBox,
                selectedImage === index && styles.selectedThumbnail,
              ]}
            >
              <Image
                source={{ uri: image }}
                style={styles.thumbnail}
                resizeMode="contain"
              />
            </Pressable>
          ))}
        </ScrollView>

        <Text style={styles.imageCount}>
          {images.length > 0
            ? `${selectedImage + 1} / ${images.length} images`
            : "No product images available"}
        </Text>
      </View>

      {/* Product Information */}
      <View style={styles.details}>
        <Text style={styles.category}>{product.category}</Text>

        <Text style={styles.name}>{product.name}</Text>

        <Text style={styles.price}>₹{product.customerPrice}</Text>

        <Text style={[styles.stock, stock <= 0 && styles.outOfStock]}>
          {stock > 0 ? `✓ In Stock (${stock} available)` : "Out of Stock"}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>About This Product</Text>

        <Text style={styles.description}>
          {product.description || "Product description is not available."}
        </Text>

        {Array.isArray(product.features) && product.features.length > 0 && (
          <>
            <View style={styles.divider} />
            <Text style={styles.sectionTitle}>Key Features</Text>

            {product.features.map((feature, index) => (
              <Text key={index} style={styles.feature}>
                ✓ {feature}
              </Text>
            ))}
          </>
        )}

        {product.specifications &&
          Object.keys(product.specifications).length > 0 && (
            <>
              <View style={styles.divider} />
              <Text style={styles.sectionTitle}>Specifications</Text>

              {Object.entries(product.specifications).map(([key, value]) => (
                <View key={key} style={styles.specRow}>
                  <Text style={styles.specKey}>{key}</Text>
                  <Text style={styles.specValue}>{String(value)}</Text>
                </View>
              ))}
            </>
          )}

        <View style={styles.divider} />

        {/* Quantity Selector */}
        <Text style={styles.sectionTitle}>Quantity</Text>

        <View style={styles.quantityContainer}>
          <Pressable
            style={styles.quantityButton}
            onPress={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            <Text style={styles.quantityButtonText}>−</Text>
          </Pressable>

          <Text style={styles.quantity}>{quantity}</Text>

          <Pressable
            style={styles.quantityButton}
            onPress={() => setQuantity((q) => Math.min(stock, q + 1))}
            disabled={quantity >= stock}
          >
            <Text style={styles.quantityButtonText}>+</Text>
          </Pressable>
        </View>

        <Text style={styles.total}>
          Total: ₹{(Number(product.customerPrice) || 0) * quantity}
        </Text>

        <Pressable
          style={[styles.addButton, stock <= 0 && styles.disabledButton]}
          onPress={handleAddToCart}
          disabled={stock <= 0}
        >
          <Text style={styles.addButtonText}>
            {stock > 0 ? "🛒 Add to Cart" : "Out of Stock"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F8FC",
  },
  gallery: {
    backgroundColor: "#FFFFFF",
    padding: 15,
  },
  mainImageBox: {
    height: 280,
    backgroundColor: "#F8FBFD",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  mainImage: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    fontSize: 80,
  },
  thumbnailList: {
    paddingVertical: 15,
    gap: 10,
  },
  thumbnailBox: {
    width: 70,
    height: 70,
    borderWidth: 1,
    borderColor: "#D6E1EA",
    borderRadius: 8,
    padding: 5,
  },
  selectedThumbnail: {
    borderColor: "#087EBD",
    borderWidth: 2,
  },
  thumbnail: {
    width: "100%",
    height: "100%",
  },
  imageCount: {
    textAlign: "center",
    color: "#718096",
    fontSize: 12,
  },
  details: {
    backgroundColor: "#FFFFFF",
    marginTop: 10,
    padding: 18,
  },
  category: {
    color: "#087EBD",
    fontSize: 13,
    fontWeight: "600",
  },
  name: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#123B59",
    marginTop: 8,
  },
  price: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#123B59",
    marginTop: 12,
  },
  stock: {
    color: "#16834A",
    fontWeight: "600",
    marginTop: 8,
  },
  outOfStock: {
    color: "#D32F2F",
  },
  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 18,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#123B59",
    marginBottom: 10,
  },
  description: {
    color: "#526477",
    fontSize: 14,
    lineHeight: 23,
  },
  feature: {
    color: "#526477",
    fontSize: 14,
    marginBottom: 9,
  },
  specRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF1F5",
  },
  specKey: {
    color: "#64748B",
    flex: 1,
  },
  specValue: {
    color: "#123B59",
    fontWeight: "600",
    flex: 1,
    textAlign: "right",
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  quantityButton: {
    width: 38,
    height: 38,
    backgroundColor: "#E8F5FC",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  quantityButtonText: {
    fontSize: 23,
    color: "#087EBD",
    fontWeight: "bold",
  },
  quantity: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#123B59",
  },
  total: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#123B59",
    marginTop: 20,
  },
  addButton: {
    backgroundColor: "#087EBD",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 18,
  },
  disabledButton: {
    backgroundColor: "#9CA3AF",
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
