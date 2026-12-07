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
  ActivityIndicator,
  Alert,
} from "react-native";

export default function DealerLoginScreen({ navigation }) {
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
      const profile = result.profile;

      if (profile.role !== "dealer") {
        Alert.alert(
          "Access Denied",
          "This account is not registered as a Dealer.",
        );
        return;
      }

      if (profile.dealerStatus === "pending") {
        Alert.alert(
          "Approval Pending",
          "Your dealer account is waiting for Admin approval.",
        );
        return;
      }

      if (profile.dealerStatus === "rejected") {
        Alert.alert(
          "Application Rejected",
          "Your dealer application has been rejected.",
        );
        return;
      }

      if (profile.dealerStatus !== "approved") {
        Alert.alert(
          "Invalid Status",
          "Dealer account status is invalid. Please contact Admin.",
        );
        return;
      }

      navigation.replace("DealerHome");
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

          <Text style={styles.title}>Dealer Portal</Text>

          <Text style={styles.subtitle}>
            Login to manage your wholesale orders
          </Text>
        </View>

        <Text style={styles.label}>Dealer Email</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter dealer email"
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
            placeholder="Enter password"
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
          style={[styles.button, loading && styles.disabledButton]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={styles.buttonText}> Logging in...</Text>
            </View>
          ) : (
            <Text style={styles.buttonText}>Dealer Login</Text>
          )}
        </Pressable>

        <Text style={styles.note}>
          Only approved dealers can access wholesale pricing.
        </Text>

        <Pressable
          onPress={() => navigation.navigate("Register")}
          disabled={loading}
        >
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
    color: "#123B59",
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

  button: {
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
