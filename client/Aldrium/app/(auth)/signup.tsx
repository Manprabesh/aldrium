import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ToastAndroid, Platform, Alert } from "react-native";
import { useRouter } from "expo-router";
import { register, sendOTP } from "../utils/api";
import * as SecureStore from "expo-secure-store";

//-----------Zustand-------------
import { setProfile, userData } from "@/store/user";
export default function Signup() {
    const router = useRouter();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [otp, setOTP] = useState("")
    const [showOTP, setShowOTP] = useState(false);
    const [error, setError] = useState("")
    const [status, setStatus] = useState("") //loading, success, 
    const setUserEmail = userData((s) => s.setUser);

    const showToast = (message: string) => {
        if (Platform.OS === "android") {
            ToastAndroid.showWithGravity(
                message,
                ToastAndroid.SHORT,
                ToastAndroid.BOTTOM
            );
        } else {
            // iOS has no Toast — use Alert instead
            Alert.alert("Error", message);
        }
    };


    const updateProfile = setProfile((s) => s.saveProfile);
    const readProfile = setProfile((s) => s.profile);
    const handleSignup = async () => {
        try {
            if (!email || !password) return;
            if (password != confirmPassword) return;
            // router.replace("/screen/interest");
            setStatus("loading");
            const credentails = { email, password }
            console.log("handling signup", credentails)
            const response = await register(credentails);
            if (!response?.success) {
                setError("Something went wrong");
            }
            else {
                setStatus("success");
                setShowOTP(true);
            }

            // router.replace("/login");
        } catch (error: any) {
            setStatus("");

            console.log("Signup error:", error.message);
        }
    };

    const handleOTP = async () => {
        try {
            setStatus("loading");

            const credentails = { email, otp }
            console.log("handle otp", credentails)
            const response = await sendOTP(credentails);
            console.log("response in signup ---->", response);
            setUserEmail({ email: email });

            if (!response?.success) {
                setError(response?.message ?? "Something went wrong");
            }
            else {
                setStatus("success");

                console.log("response ---->", response)
                const token = await SecureStore.getItemAsync("accessToken");
                console.log("the token ->", token);
                updateProfile({ email: email })
                router.replace("/screen/interest");
            }

        } catch (error) {
            setStatus("");

            console.log(error)
        }
    }

    useEffect(() => {
        if (error) {
            showToast(error);
        }
    }, [error]);


    return (
        <View style={styles.container}>
            <Text style={styles.title}>Sign Up</Text>

            {
                !showOTP &&
                <TextInput
                    placeholder="Email"
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                />
            }

            {
                !showOTP &&

                <TextInput
                    placeholder="Password"
                    secureTextEntry
                    style={styles.input}
                    value={password}
                    onChangeText={setPassword}
                />
            }

            {
                !showOTP &&
                <TextInput
                    placeholder="Confirm Password"
                    secureTextEntry
                    style={styles.input}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                />
            }


            {
                showOTP &&
                <TextInput
                    placeholder="Enter your OTP"
                    style={styles.input}
                    value={otp}
                    keyboardType="numeric"
                    onChangeText={setOTP}
                />

            }




            <TouchableOpacity
                style={styles.button}
                onPress={showOTP ? handleOTP : handleSignup}
                disabled={status == "loading"}
            >
                <Text style={styles.buttonText}>
                    {showOTP ? "Submit OTP" : "Sign Up"}
                </Text>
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