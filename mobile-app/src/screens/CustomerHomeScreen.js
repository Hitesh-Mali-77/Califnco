import React from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";

const categories = [
  { name: "Water Purifiers", icon: "💧" },
  { name: "Water Dispensers", icon: "🚰" },
  { name: "Water Pumps", icon: "⚙️" },
  { name: "Filters", icon: "🧰" },
  { name: "Spare Parts", icon: "🔩" },
];

export default function CustomerHomeScreen({ navigation }) {
  const actions = [
    {
      title: "My Cart",
      subtitle: "View your cart",
      icon: "🛒",
      screen: "CustomerCart",
    },
    {
      title: "My Orders",
      subtitle: "Track your orders",
      icon: "📦",
      screen: "CustomerOrders",
    },
    {
      title: "Book Service",
      subtitle: "Installation & repair",
      icon: "🔧",
      screen: "CustomerService",
    },
    {
      title: "My Profile",
      subtitle: "Manage your details",
      icon: "👤",
      screen: "CustomerProfile",
    },
    {
      title: "Service History",
      subtitle: "View service requests",
      icon: "📋",
      screen: "CustomerServiceHistory",
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.logo}>💧 Califnco</Text>
        <Text style={styles.greeting}>Hello, Customer! 👋</Text>
        <Text style={styles.subtitle}>Pure water, healthier living.</Text>

        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>
            Find Your Perfect Water Solution
          </Text>
          <Text style={styles.bannerSubtitle}>
            Explore quality products for your home.
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Shop by Category</Text>

        <View style={styles.categoryContainer}>
          {categories.map((category) => (
            <Pressable
              key={category.name}
              style={styles.categoryCard}
              onPress={() =>
                navigation.navigate("CustomerProducts", {
                  category: category.name,
                })
              }
            >
              <Text style={styles.categoryIcon}>{category.icon}</Text>
              <Text style={styles.categoryName}>{category.name}</Text>
              <Text style={styles.arrow}>›</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>

        <View style={styles.actions}>
          {actions.map((action) => (
            <Pressable
              key={action.screen}
              style={styles.actionCard}
              onPress={() => navigation.navigate(action.screen)}
            >
              <Text style={styles.actionIcon}>{action.icon}</Text>
              <Text style={styles.actionTitle}>{action.title}</Text>
              <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Text style={styles.footer}>Califnco • Pure Water, Better Living</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F8FC",
  },
  header: {
    backgroundColor: "#087EBD",
    padding: 22,
    paddingTop: 55,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  logo: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 25,
  },
  greeting: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: 14,
    color: "#EAF6FF",
    marginTop: 7,
  },
  banner: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    marginTop: 25,
  },
  bannerTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#123B59",
  },
  bannerSubtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 7,
  },
  section: {
    paddingHorizontal: 18,
    paddingTop: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#123B59",
    marginBottom: 15,
  },
  categoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  categoryCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    padding: 17,
    borderRadius: 15,
    marginBottom: 12,
    minHeight: 115,
    elevation: 2,
  },
  categoryIcon: {
    fontSize: 28,
    marginBottom: 10,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#123B59",
  },
  arrow: {
    position: "absolute",
    right: 14,
    bottom: 10,
    fontSize: 23,
    color: "#087EBD",
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  actionCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 15,
    marginBottom: 12,
    elevation: 2,
    minHeight: 125,
  },
  actionIcon: {
    fontSize: 27,
    marginBottom: 9,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#123B59",
  },
  actionSubtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 5,
  },
  footer: {
    textAlign: "center",
    color: "#64748B",
    fontSize: 12,
    padding: 22,
  },
});
