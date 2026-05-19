import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

export default function Signup() {
    const router = useRouter();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [OTP, setOTP] = useState("")
    const handleSignup = async () => {
        try {
            const response = await fetch("http://YOUR_IP:5000/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({  email, password }),
            });

            const data = await response.json();

            if (!response.ok) throw new Error(data.message);

            console.log("User created:", data);

            router.replace("/login");
        } catch (error: any) {
            console.log("Signup error:", error.message);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Sign Up</Text>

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

            <TextInput
                placeholder="Confirm Password"
                secureTextEntry
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
            />

             {/* <TextInput
                placeholder="Enter your OTP"
                style={styles.input}
                value={OTP}
                keyboardType="numeric" 
                onChangeText={setOTP}
            /> */}

            

            <TouchableOpacity style={styles.button} onPress={handleSignup}>
                <Text style={styles.buttonText}>Sign Up</Text>
            </TouchableOpacity>

            <Text onPress={() => router.push("/login")}>
                Already have an account? Login
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: "center", padding: 20 },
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