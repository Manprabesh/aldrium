import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { login, checkProfile } from "../utils/api";
import * as SecureStore from "expo-secure-store";

//-----------Zustand-------------
import { setProfile, userData } from "@/store/user";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const updateProfile = setProfile((s) => s.saveProfile);
  const setUserEmail = userData((s) => s.setUser);

  const handleLogin = async () => {
    try {
      // router.replace("/(tabs)/profile");

      if (!email || !password) {
        return;
      }
      else {
        const accessToken = await SecureStore.getItemAsync("accessToken");
        const refreshToken = await SecureStore.getItemAsync("refreshToken");
        console.log("accesstoken",accessToken)
        console.log("refreshToken",refreshToken)
        const token: string | null = null;
        if (!token) {
          console.log("token", token)
          const credentails = { email, password }
          const response = await login(credentails);
          console.log("response", response)
          if (!response?.success) {
            return;
          }
          else {
            //Account has not setup yet
            setUserEmail({ email: email })

            // router.replace("/(tabs)/profile");
            // router.replace("/screen/user");
            const isVerified = await verifyProfile();
            if (isVerified) {
              router.replace("/(tabs)/profile");

            } else {

              updateProfile({ email: email })
              router.replace("/screen/interest");
            }

            /**
             * Call an api to check -> if (user profile exist)
             * if(!)=>route to /screen/interest
             * else = /screen/user
             *  */
          }
        } else {
          router.replace("/(tabs)/profile");
        }
      }

      async function verifyProfile() {
        console.log("verify ..........")
        const response = await checkProfile({ email });
        console.log("-------> verify profile", response)
        if (!response?.success) {
          console.log("something is wrong", response)
          return
        }

        return response?.success;

      }
      console.log("the email", email);
      console.log("the password", password);


      // router.replace("/(tabs)"); // redirect after login
    } catch (error: any) {
      console.log("Login error:", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <TextInput
        placeholder="Email"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        style={styles.input}
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>

      <Text onPress={() => router.push("/signup" as any)}>
        Don't have an account? Sign up
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, },
  title: { fontSize: 24, fontWeight: "600", marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#3b82f6",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 15,
  },
  buttonText: { color: "white", fontWeight: "600" },
});