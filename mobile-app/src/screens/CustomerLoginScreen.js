import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";

import { loginUser } from "../services/authService";

export default function CustomerLoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      alert("Please enter email and password");
      return;
    }

    try {
      const result = await loginUser(email, password);

      if (result.profile.role !== "customer") {
        alert("This account is not registered as a Customer.");
        return;
      }

      navigation.replace("CustomerHome");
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
          <Text style={styles.title}>Welcome Back!</Text>
          <Text style={styles.subtitle}>Login to your customer account</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <Pressable style={styles.loginButton} onPress={handleLogin}>
            <Text style={styles.loginText}>Login</Text>
          </Pressable>

          <View style={styles.registerRow}>
            <Text style={styles.normalText}>Don't have an account?</Text>

            <Pressable onPress={() => navigation.navigate("Register")}>
              <Text style={styles.registerText}> Register</Text>
            </Pressable>
          </View>
        </View>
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
    fontSize: 16,
    color: "#087EBD",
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
    fontSize: 14,
    color: "#64748B",
    marginTop: 8,
  },

  form: {
    width: "100%",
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
    fontSize: 15,
    marginBottom: 22,
  },

  loginButton: {
    backgroundColor: "#087EBD",
    padding: 17,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },

  loginText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  registerRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 25,
  },

  normalText: {
    color: "#64748B",
  },

  registerText: {
    color: "#087EBD",
    fontWeight: "bold",
  },
});
