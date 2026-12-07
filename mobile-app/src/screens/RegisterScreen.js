import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
} from "react-native";

import { registerUser } from "../services/authService";

export default function RegisterScreen({ navigation }) {
  const [role, setRole] = useState("Customer");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !phone.trim() || !password.trim()) {
      alert("Please fill all required fields");
      return;
    }

    if (
      role === "Dealer" &&
      (!businessName.trim() || !businessAddress.trim())
    ) {
      alert("Please enter business details");
      return;
    }

    try {
      const userData = {
        name,
        email,
        phone,
        password,
        role,
        businessName,
        businessAddress,
      };

      await registerUser(userData);

      alert("Registration successful!");

      navigation.navigate("Welcome");
    } catch (error) {
      if (error.code === "auth/email-already-in-use") {
        alert("This email is already registered.");
      } else if (error.code === "auth/weak-password") {
        alert("Password should be at least 6 characters.");
      } else if (error.code === "auth/invalid-email") {
        alert("Please enter a valid email address.");
      } else {
        alert("Registration failed. Please try again.");
        console.log(error);
      }
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← Back</Text>
      </Pressable>

      <Text style={styles.logo}>💧 Califnco</Text>

      <Text style={styles.title}>Create Account</Text>

      <Text style={styles.subtitle}>
        Join Califnco for pure and healthy water.
      </Text>

      <Text style={styles.label}>Select Account Type</Text>

      <View style={styles.roleContainer}>
        <Pressable
          style={[styles.roleButton, role === "Customer" && styles.activeRole]}
          onPress={() => setRole("Customer")}
        >
          <Text
            style={[
              styles.roleText,
              role === "Customer" && styles.activeRoleText,
            ]}
          >
            Customer
          </Text>
        </Pressable>

        <Pressable
          style={[styles.roleButton, role === "Dealer" && styles.activeRole]}
          onPress={() => setRole("Dealer")}
        >
          <Text
            style={[
              styles.roleText,
              role === "Dealer" && styles.activeRoleText,
            ]}
          >
            Dealer
          </Text>
        </Pressable>
      </View>

      <Text style={styles.label}>Full Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your full name"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Email Address *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your email"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <Text style={styles.label}>Phone Number *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter phone number"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      {role === "Dealer" && (
        <>
          <Text style={styles.label}>Business Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter business name"
            value={businessName}
            onChangeText={setBusinessName}
          />

          <Text style={styles.label}>Business Address *</Text>
          <TextInput
            style={[styles.input, styles.addressInput]}
            placeholder="Enter business address"
            multiline
            value={businessAddress}
            onChangeText={setBusinessAddress}
          />
        </>
      )}

      <Text style={styles.label}>Password *</Text>
      <TextInput
        style={styles.input}
        placeholder="Create password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <Pressable style={styles.registerButton} onPress={handleRegister}>
        <Text style={styles.registerText}>Create {role} Account</Text>
      </Pressable>

      {role === "Dealer" && (
        <Text style={styles.note}>
          Your dealer account will remain pending until the admin approves your
          application.
        </Text>
      )}

      <Pressable onPress={() => navigation.goBack()}>
        <Text style={styles.loginLink}>Already have an account? Login</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5FAFF",
  },

  content: {
    padding: 25,
    paddingBottom: 40,
  },

  back: {
    color: "#087EBD",
    fontSize: 16,
    marginBottom: 25,
  },

  logo: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#087EBD",
    textAlign: "center",
    marginBottom: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#123B59",
    textAlign: "center",
  },

  subtitle: {
    textAlign: "center",
    color: "#64748B",
    marginTop: 8,
    marginBottom: 30,
  },

  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#123B59",
    marginBottom: 9,
  },

  roleContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 25,
  },

  roleButton: {
    flex: 1,
    padding: 14,
    borderWidth: 1,
    borderColor: "#087EBD",
    borderRadius: 10,
    alignItems: "center",
  },

  activeRole: {
    backgroundColor: "#087EBD",
  },

  roleText: {
    color: "#087EBD",
    fontWeight: "600",
  },

  activeRoleText: {
    color: "#FFFFFF",
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE6EF",
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    marginBottom: 20,
  },

  addressInput: {
    minHeight: 80,
    textAlignVertical: "top",
  },

  registerButton: {
    backgroundColor: "#087EBD",
    padding: 17,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 5,
  },

  registerText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  note: {
    textAlign: "center",
    color: "#64748B",
    fontSize: 12,
    marginTop: 15,
    lineHeight: 19,
  },

  loginLink: {
    textAlign: "center",
    color: "#087EBD",
    marginTop: 25,
    fontWeight: "600",
  },
});
