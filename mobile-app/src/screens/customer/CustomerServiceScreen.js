import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Pressable,
  ScrollView,
  Alert,
} from "react-native";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

import { auth, db } from "../../services/firebase/firebaseConfig";

export default function CustomerServiceScreen() {
  const [serviceType, setServiceType] = useState("Installation");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");

  const services = [
    "Installation",
    "Repair",
    "Maintenance",
    "Filter Replacement",
  ];

  const handleBooking = async () => {
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      Alert.alert("Required Fields", "Please fill all required fields.");
      return;
    }

    if (!/^[0-9]{10}$/.test(phone.trim())) {
      Alert.alert("Invalid Phone", "Enter a valid 10-digit phone number.");
      return;
    }

    const user = auth.currentUser;

    if (!user) {
      Alert.alert("Login Required", "Please login first.");
      return;
    }

    try {
      const bookingData = {
        userId: user.uid,
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        serviceType,
        description: description.trim(),
        status: "pending",
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, "serviceBookings"), bookingData);

      Alert.alert(
        "Booking Successful!",
        "Your service request has been submitted.",
      );

      setCustomerName("");
      setPhone("");
      setAddress("");
      setDescription("");
      setServiceType("Installation");
    } catch (error) {
      console.log("SERVICE BOOKING ERROR:", error);
      Alert.alert("Booking Failed", error.message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Book a Service 🔧</Text>
        <Text style={styles.subtitle}>
          Get professional support for your water purifier
        </Text>

        <Text style={styles.heading}>Select Service</Text>

        {services.map((service) => (
          <Pressable
            key={service}
            style={[
              styles.serviceOption,
              serviceType === service && styles.selectedOption,
            ]}
            onPress={() => setServiceType(service)}
          >
            <Text
              style={[
                styles.serviceText,
                serviceType === service && styles.selectedText,
              ]}
            >
              {service}
            </Text>
          </Pressable>
        ))}

        <Text style={styles.heading}>Customer Details</Text>

        <TextInput
          style={styles.input}
          placeholder="Customer Name"
          value={customerName}
          onChangeText={setCustomerName}
        />

        <TextInput
          style={styles.input}
          placeholder="10-digit Mobile Number"
          keyboardType="phone-pad"
          maxLength={10}
          value={phone}
          onChangeText={setPhone}
        />

        <TextInput
          style={[styles.input, styles.addressInput]}
          placeholder="Full Address"
          multiline
          textAlignVertical="top"
          value={address}
          onChangeText={setAddress}
        />

        <TextInput
          style={[styles.input, styles.descriptionInput]}
          placeholder="Describe your issue (Optional)"
          multiline
          textAlignVertical="top"
          value={description}
          onChangeText={setDescription}
        />

        <Pressable style={styles.bookButton} onPress={handleBooking}>
          <Text style={styles.buttonText}>Book Service</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  container: {
    padding: 20,
    paddingTop: 25,
    paddingBottom: 35,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#172B4D",
  },
  subtitle: {
    fontSize: 14,
    color: "#777",
    marginTop: 7,
    marginBottom: 25,
  },
  heading: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#172B4D",
    marginBottom: 12,
    marginTop: 15,
  },
  serviceOption: {
    padding: 15,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#DDD",
    marginBottom: 10,
  },
  selectedOption: {
    borderColor: "#087EBD",
    backgroundColor: "#EAF6FC",
  },
  serviceText: {
    fontSize: 15,
    color: "#555",
  },
  selectedText: {
    color: "#087EBD",
    fontWeight: "bold",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 10,
    padding: 14,
    marginBottom: 13,
    fontSize: 15,
  },
  addressInput: {
    height: 95,
  },
  descriptionInput: {
    height: 85,
  },
  bookButton: {
    backgroundColor: "#087EBD",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 15,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },
});
