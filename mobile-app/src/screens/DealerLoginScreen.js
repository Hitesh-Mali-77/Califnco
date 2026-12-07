import React, { useState } from "react";

import { loginUser } from "../services/authService";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";

export default function DealerLoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // const handleLogin = () => {
  //   if (!email || !password) {
  //     alert("Please enter email and password");
  //     return;
  //   }

  //   alert("Dealer authentication coming soon!");
  // };

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      alert("Please enter email and password");
      return;
    }

    try {
      const result = await loginUser(email, password);
      const profile = result.profile;

      if (profile.role !== "dealer") {
        alert("This account is not registered as a Dealer.");
        return;
      }

      if (profile.dealerStatus === "pending") {
        alert("Your dealer account is waiting for Admin approval.");
        return;
      }

      if (profile.dealerStatus === "rejected") {
        alert("Your dealer application has been rejected.");
        return;
      }

      if (profile.dealerStatus !== "approved") {
        alert("Dealer account status is invalid. Please contact Admin.");
        return;
      }

      navigation.replace("DealerHome");
    } catch (error) {
      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password" ||
        error.code === "auth/user-not-found"
      ) {
        alert("Invalid email or password");
      } else {
        alert(error.message || "Login failed");
        console.log(error);
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </Pressable>

        <View style={styles.header}>
          <Text style={styles.logo}>💧 Califnco</Text>

          <Text style={styles.title}>Dealer Portal</Text>

          <Text style={styles.subtitle}>
            Login to manage your wholesale orders
          </Text>
        </View>

        <Text style={styles.label}>Dealer Email</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter dealer email"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Password</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Pressable style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Dealer Login</Text>
        </Pressable>

        <Text style={styles.note}>
          Only approved dealers can access wholesale pricing.
        </Text>

        <Pressable onPress={() => navigation.navigate("Register")}>
          <Text style={styles.register}>Apply for Dealer Account</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5FAFF",
  },

  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 25,
  },

  back: {
    color: "#087EBD",
    fontSize: 16,
    marginBottom: 35,
  },

  header: {
    alignItems: "center",
    marginBottom: 40,
  },

  logo: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#087EBD",
    marginBottom: 25,
  },

  title: {
    fontSize: 29,
    fontWeight: "bold",
    color: "#123B59",
  },

  subtitle: {
    color: "#64748B",
    marginTop: 10,
    textAlign: "center",
  },

  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#123B59",
    marginBottom: 9,
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE6EF",
    borderRadius: 10,
    padding: 15,
    marginBottom: 22,
    fontSize: 15,
  },

  button: {
    backgroundColor: "#087EBD",
    padding: 17,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  note: {
    textAlign: "center",
    color: "#64748B",
    fontSize: 12,
    marginTop: 20,
  },

  register: {
    textAlign: "center",
    color: "#087EBD",
    fontWeight: "bold",
    marginTop: 25,
  },
});
