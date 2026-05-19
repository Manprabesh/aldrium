import { GoogleGenAI } from "@google/genai";

let ai;

const initAI = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY missing");
  }

  if (!ai) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });
  }

  return ai;
};

export const getVectorEmbedding = async (text) => {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Invalid input");
  }
  console.log("embedd data",text)
  const client = initAI();

  try {
    const response = await client.models.embedContent({
      model: "gemini-embedding-2",
      contents: text,
    });
    console.log("resposnes", response)

    const embedding = response?.embeddings?.[0]?.values;

    if (!embedding) {
      throw new Error("Embedding response malformed");
    }

    return embedding;

  } catch (error) {
    console.error("Embedding error:", error.message);
    throw new Error("EMBEDDING_FAILED");
  }
};