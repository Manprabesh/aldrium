import mongoose from "mongoose";
import dotenv from "dotenv";

import Interest from "../src/models/interest.model.js";
import normalizedData from "../data-normalization.js";

dotenv.config();

const seedInterests = async () => {
  try {
    
    // ---------- DB Connection ----------
    await mongoose.connect(process.env.MONGO_URI);
    await Interest.deleteMany()

    console.log("MongoDB connected");

    // ---------- Optional: Clear Existing ----------
    await Interest.deleteMany();

    console.log("Old interests deleted");

    // ---------- Insert Data ----------
    await Interest.insertMany(normalizedData);

    console.log("Interests uploaded successfully");

    process.exit(0);

  } catch (err) {

    console.error(err);

    process.exit(1);
  }
};

seedInterests();