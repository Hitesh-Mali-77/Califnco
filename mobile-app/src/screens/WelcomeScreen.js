// import React from "react";
// import { View, Text, StyleSheet } from "react-native";

// export default function WelcomeScreen() {
//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Califnco Welcome Screen</Text>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#F5FAFF",
//   },

//   title: {
//     fontSize: 24,
//     fontWeight: "bold",
//     color: "#087EBD",
//   },
// });

import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>💧 Califnco</Text>

      <Text style={styles.title}>Pure Water,{"\n"}Better Living.</Text>

      <Text style={styles.description}>
        Discover premium water purifiers and accessories for your home.
      </Text>

      <Pressable
        style={styles.customerButton}
        onPress={() => navigation.navigate("CustomerLogin")}
      >
        <Text style={styles.buttonText}>Continue as Customer</Text>
      </Pressable>

      <Pressable
        style={styles.dealerButton}
        onPress={() => navigation.navigate("DealerLogin")}
      >
        <Text style={styles.dealerText}>Continue as Dealer</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5FAFF",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },

  logo: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#087EBD",
    marginBottom: 40,
  },

  title: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#123B59",
    textAlign: "center",
  },

  description: {
    fontSize: 15,
    color: "#64748B",
    textAlign: "center",
    marginVertical: 25,
    lineHeight: 24,
  },

  customerButton: {
    backgroundColor: "#087EBD",
    width: "100%",
    padding: 17,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 15,
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },

  dealerButton: {
    borderWidth: 1.5,
    borderColor: "#087EBD",
    width: "100%",
    padding: 17,
    borderRadius: 10,
    alignItems: "center",
  },

  dealerText: {
    color: "#087EBD",
    fontWeight: "bold",
    fontSize: 16,
  },
});
