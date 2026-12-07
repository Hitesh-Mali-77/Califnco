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
  ActivityIndicator,
  Alert,
} from "react-native";

import { loginUser } from "../services/authService";

export default function CustomerLoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (loading) return;

    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing Details", "Please enter email and password");
      return;
    }

    try {
      setLoading(true);

      const result = await loginUser(email.trim(), password);

      if (result.profile.role !== "customer") {
        Alert.alert(
          "Access Denied",
          "This account is not registered as a Customer.",
        );
        return;
      }

      navigation.replace("CustomerHome");
    } catch (error) {
      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password" ||
        error.code === "auth/user-not-found"
      ) {
        Alert.alert("Login Failed", "Invalid email or password");
      } else {
        Alert.alert("Error", error.message || "Login failed");
        console.log(error);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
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
            placeholderTextColor="#94A3B8"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
            editable={!loading}
            returnKeyType="next"
          />

          <Text style={styles.label}>Password</Text>

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter your password"
              placeholderTextColor="#94A3B8"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              value={password}
              onChangeText={setPassword}
              editable={!loading}
              selectionColor="#087EBD"
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />

            <Pressable
              onPress={() => setShowPassword(!showPassword)}
              style={styles.showButton}
              disabled={loading}
            >
              <Text style={styles.showText}>
                {showPassword ? "Hide" : "Show"}
              </Text>
            </Pressable>
          </View>

          <Pressable
            style={[styles.loginButton, loading && styles.disabledButton]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator color="#FFFFFF" size="small" />
                <Text style={styles.loginText}> Logging in...</Text>
              </View>
            ) : (
              <Text style={styles.loginText}>Login</Text>
            )}
          </Pressable>

          <View style={styles.registerRow}>
            <Text style={styles.normalText}>Don't have an account?</Text>

            <Pressable
              onPress={() => navigation.navigate("Register")}
              disabled={loading}
            >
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
    color: "#123B59",
    marginBottom: 22,
  },

  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE6EF",
    borderRadius: 10,
    marginBottom: 22,
  },

  passwordInput: {
    flex: 1,
    padding: 15,
    fontSize: 15,
    color: "#123B59",
  },

  showButton: {
    paddingHorizontal: 15,
    paddingVertical: 12,
  },

  showText: {
    color: "#087EBD",
    fontWeight: "bold",
    fontSize: 14,
  },

  loginButton: {
    backgroundColor: "#087EBD",
    padding: 17,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
    minHeight: 55,
    justifyContent: "center",
  },

  disabledButton: {
    opacity: 0.7,
  },

  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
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
