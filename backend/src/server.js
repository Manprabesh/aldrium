import dotenv from "dotenv";
import path, { dirname } from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log(import.meta.url)
console.log("filename",__filename);
console.log("dirname",__dirname);

dotenv.config({file:`${__dirname}/.env`});
import app from "./app.js";
const PORT = process.env.PORT || 5000;

import connectDB from "./config/db.js";
import aws_config from "./config/awsS3.js";
import { getChromaClient } from "./config/chroma.js";





const startServer = async () => {
  try {
    // --- Initialize infrastructure here ---
    await connectDB();
    await aws_config();
    await getChromaClient()

    app.listen(PORT, () => {
      console.log(process.env.PORT)
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();