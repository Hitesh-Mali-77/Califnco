import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "../../services/firebase/firebaseConfig";

export default function DealerProfileScreen() {
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;

        const snapshot = await getDoc(doc(db, "users", user.uid));

        if (snapshot.exists()) {
          const data = snapshot.data();
          setName(data.name || "");
          setBusinessName(data.businessName || "");
          setBusinessAddress(data.businessAddress || "");
          setPhone(data.phone || "");
          setEmail(data.email || user.email || "");
        }
      } catch (error) {
        console.log("Dealer Profile Error:", error);
        Alert.alert("Error", "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleUpdate = async () => {
    const user = auth.currentUser;

    if (!user) {
      Alert.alert("Login Required", "Please login again.");
      return;
    }

    if (
      !name.trim() ||
      !businessName.trim() ||
      !businessAddress.trim() ||
      !phone.trim()
    ) {
      Alert.alert("Required", "Please fill all fields.");
      return;
    }

    if (!/^\d{10}$/.test(phone.trim())) {
      Alert.alert("Invalid Phone", "Enter a valid 10-digit phone number.");
      return;
    }

    try {
      setSaving(true);

      await updateDoc(doc(db, "users", user.uid), {
        name: name.trim(),
        businessName: businessName.trim(),
        businessAddress: businessAddress.trim(),
        phone: phone.trim(),
      });

      Alert.alert("Success", "Business profile updated.");
    } catch (error) {
      console.log("Profile Update Error:", error);
      Alert.alert("Error", "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Business Profile</Text>

      <Text style={styles.label}>Owner Name</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Enter owner name"
      />

      <Text style={styles.label}>Business Name</Text>
      <TextInput
        style={styles.input}
        value={businessName}
        onChangeText={setBusinessName}
        placeholder="Enter business name"
      />

      <Text style={styles.label}>Business Address</Text>
      <TextInput
        style={styles.input}
        value={businessAddress}
        onChangeText={setBusinessAddress}
        placeholder="Enter business address"
        multiline
      />

      <Text style={styles.label}>Phone</Text>
      <TextInput
        style={styles.input}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        maxLength={10}
        placeholder="Enter phone number"
      />

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={[styles.input, styles.disabled]}
        value={email}
        editable={false}
      />

      <Pressable style={styles.button} onPress={handleUpdate} disabled={saving}>
        <Text style={styles.buttonText}>
          {saving ? "Saving..." : "Update Profile"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5FAFF",
    padding: 20,
  },
  heading: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#123B59",
    marginBottom: 20,
  },
  label: {
    fontWeight: "600",
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
  },
  disabled: {
    backgroundColor: "#eee",
  },
  button: {
    backgroundColor: "#087EBD",
    padding: 15,
    borderRadius: 8,
    marginTop: 25,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
  },
});
