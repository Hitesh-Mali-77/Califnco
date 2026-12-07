import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import WelcomeScreen from "../screens/WelcomeScreen";
import CustomerLoginScreen from "../screens/CustomerLoginScreen";
import DealerLoginScreen from "../screens/DealerLoginScreen";
import RegisterScreen from "../screens/RegisterScreen";

import CustomerHomeScreen from "../screens/CustomerHomeScreen";
import DealerHomeScreen from "../screens/DealerHomeScreen";
import CustomerProductsScreen from "../screens/CustomerProductsScreen";
import CustomerCartScreen from "../screens/CustomerCartScreen";
import CustomerCheckoutScreen from "../screens/customer/CustomerCheckoutScreen";
import CustomerOrdersScreen from "../screens/customer/CustomerOrdersScreen";
import CustomerServiceScreen from "../screens/customer/CustomerServiceScreen";
import DealerProductsScreen from "../screens/dealer/DealerProductsScreen";
import DealerCartScreen from "../screens/dealer/DealerCartScreen";
import DealerCheckoutScreen from "../screens/dealer/DealerCheckoutScreen";
import DealerOrdersScreen from "../screens/dealer/DealerOrdersScreen";
import DealerProfileScreen from "../screens/dealer/DealerProfileScreen";
import CustomerProfileScreen from "../screens/customer/CustomerProfileScreen";
import CustomerServiceHistoryScreen from "../screens/customer/CustomerServiceHistoryScreen";
import ProductDetailsScreen from "../screens/customer/ProductDetailsScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Welcome"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} />

      <Stack.Screen name="CustomerLogin" component={CustomerLoginScreen} />

      <Stack.Screen name="DealerLogin" component={DealerLoginScreen} />

      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="CustomerHome" component={CustomerHomeScreen} />
      <Stack.Screen name="CustomerProfile" component={CustomerProfileScreen} />
      <Stack.Screen
        name="CustomerProducts"
        component={CustomerProductsScreen}
        options={{ title: "Our Products" }}
      />
      <Stack.Screen
        name="ProductDetails"
        component={ProductDetailsScreen}
        options={{
          headerShown: true,
          title: "Product Details",
        }}
      />
      <Stack.Screen
        name="CustomerCart"
        component={CustomerCartScreen}
        options={{ title: "My Cart" }}
      />
      <Stack.Screen
        name="CustomerCheckout"
        component={CustomerCheckoutScreen}
        options={{ title: "Checkout" }}
      />
      <Stack.Screen
        name="CustomerOrders"
        component={CustomerOrdersScreen}
        options={{ title: "My Orders" }}
      />
      <Stack.Screen
        name="CustomerService"
        component={CustomerServiceScreen}
        options={{ title: "Book a Service" }}
      />
      <Stack.Screen
        name="CustomerServiceHistory"
        component={CustomerServiceHistoryScreen}
      />

      <Stack.Screen name="DealerHome" component={DealerHomeScreen} />
      <Stack.Screen name="DealerProducts" component={DealerProductsScreen} />
      <Stack.Screen name="DealerCart" component={DealerCartScreen} />
      <Stack.Screen name="DealerCheckout" component={DealerCheckoutScreen} />
      <Stack.Screen name="DealerOrders" component={DealerOrdersScreen} />
      <Stack.Screen name="DealerProfile" component={DealerProfileScreen} />
    </Stack.Navigator>
  );
}
