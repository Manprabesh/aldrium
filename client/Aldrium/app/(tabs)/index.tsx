
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import useBear from "@/store/user";
import { userData } from "@/store/user";
import { queryUser } from "../utils/api";

export default function HomeScreen() {
  const savedUser = useBear(s => s.savedUser);
  const userEmail = userData(s=>s.user.email)
  const [query, setQuery] = useState("");

  const router = useRouter();
  async function searchItem(title: string) {
    console.log("searching item", query)
    try {
      const response = await queryUser({ query: query,email:userEmail })

      if (!response?.success) {
        console.log("something went wrong");
        return;
      }
      else {

        console.log(response.results);
        response.results.map((i: any) => {
          console.log(i)
        })

        console.log("----");
        savedUser(response.results)
  
        router.push("/screen/user")
        if (title) {
          console.log("the title is", title);
        } else {
          console.log("searching user", query);
        }
      }

    } catch (error) {
      console.error("error while fetching user", error)
    }

  }

  async function fetchUser(prompt: string) {
    try {

    } catch (error) {

    }
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>What are you looking for?</Text>

        <TextInput
          value={query}
          onChangeText={(text) => {
            console.log("Typed:", text);
            setQuery(text);
          }}
          placeholder="Describe the type of person you'd like to meet..."
          style={styles.input}
          multiline
        />

        {/* Gradient Search Button */}
        <TouchableOpacity activeOpacity={0.8} onPress={() => { searchItem("") }}>
          <LinearGradient
            colors={["#3b82f6", "#9333ea"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.searchButton}
          >
            <Ionicons name="search" size={18} color="white" />
            <Text style={styles.searchText}>Search</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Grid */}
        <View style={styles.grid}>
          {categories.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.card, { backgroundColor: item.color }]}
              activeOpacity={0.8}
              onPress={() => searchItem(item.title)}
            >
              <Text style={styles.cardText}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const categories = [
  { title: "Exploring", color: "#f4b400" },
  { title: "Networking", color: "#3b82f6" },
  { title: "Tech & Innovation", color: "#ef4444" },
  { title: "Personal & relationships", color: "#22c55e" },
  { title: "Hobbies & Entertainment", color: "#a855f7" },
  { title: "Meaningful connections", color: "#6b7280" },
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#d8daff",
  },
  heading: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
    paddingTop: 30
  },
  input: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 15,
    minHeight: 80,
    textAlignVertical: "top",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  searchButton: {
    marginTop: 15,
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  searchText: {
    color: "white",
    fontWeight: "600",
    marginLeft: 8,
    fontSize: 16,
  },
  grid: {
    marginTop: 25,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    height: 120,
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    justifyContent: "flex-start",
  },
  cardText: {
    fontWeight: "600",
    fontSize: 14,
  },
});