import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithEmailAndPassword,
} from "firebase/auth";

import { doc, setDoc, serverTimestamp, getDoc } from "firebase/firestore";

import { auth, db } from "./firebase/firebaseConfig";
import { registerForPushNotifications } from "./notificationService";

export const registerUser = async (userData) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      userData.email.trim(),
      userData.password,
    );

    const user = userCredential.user;

    await updateProfile(user, {
      displayName: userData.name.trim(),
    });

    const userProfile = {
      uid: user.uid,
      name: userData.name.trim(),
      email: userData.email.trim(),
      phone: userData.phone.trim(),
      role: userData.role.toLowerCase(),
      createdAt: serverTimestamp(),
    };

    if (userData.role.toLowerCase() === "dealer") {
      userProfile.businessName = userData.businessName.trim();
      userProfile.businessAddress = userData.businessAddress.trim();
      userProfile.dealerStatus = "pending";
    }

    await setDoc(doc(db, "users", user.uid), userProfile);

    return user;
  } catch (error) {
    console.log("Registration Error:", error.message);
    throw error;
  }
};

export const loginUser = async (email, password) => {
  try {
    // Step 1: Firebase Authentication
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password,
    );

    const user = userCredential.user;

    // Step 2: Fetch user profile
    const userDoc = await getDoc(doc(db, "users", user.uid));

    if (!userDoc.exists()) {
      throw new Error("User profile not found");
    }

    const profile = userDoc.data();

    // Step 3: Register push notification in background
    (async () => {
      try {
        const pushToken = await registerForPushNotifications();

        if (pushToken) {
          await setDoc(
            doc(db, "pushTokens", user.uid),
            {
              userId: user.uid,
              pushToken,
              role: profile.role,
              updatedAt: serverTimestamp(),
            },
            { merge: true },
          );
        }
      } catch (notificationError) {
        console.log(
          "Notification Registration Error:",
          notificationError.message,
        );
      }
    })();

    // Return immediately without waiting for notification setup
    return {
      user,
      profile,
    };
  } catch (error) {
    console.log("Login Error:", error.message);
    throw error;
  }
};
