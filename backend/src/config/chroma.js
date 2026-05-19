import { CloudClient } from "chromadb";

let chromaClient;

export const getChromaClient = () => {
    if (!chromaClient) {
        chromaClient = new CloudClient({
            apiKey: process.env.CHROMA_API_KEY,
            tenant: process.env.CHROMA_TENANT,
            database: process.env.CHROMA_DATABASE,
        });

        console.log("ChromaDB connected");
    }

    return chromaClient;
};