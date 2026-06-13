const usersData = [
    {
        username: "manprabesh",
        email: "manprabesh@gmail.com",
        bio: "Building an AI startup and looking for ambitious people",
        interests: [
            "AI & Machine Learning",
            "Cofounder",
            "Startup ecosystem",
            "Books & Literature"
        ]
    },

    {
        username: "alex",
        email: "alex@gmail.com",
        bio: "Full stack developer building SaaS products",
        interests: [
            "Web Development",
            "Startup ecosystem",
            "Business brainstorming",
            "Open Source"
        ]
    },

    {
        username: "sarah",
        email: "sarah@gmail.com",
        bio: "Love psychology, books and deep conversations",
        interests: [
            "Philosophical talks",
            "Books & Literature",
            "Mindfulness",
            "Deep friendships"
        ]
    },

    {
        username: "john",
        email: "john@gmail.com",
        bio: "Cybersecurity researcher and low level programmer",
        interests: [
            "Cybersecurity",
            "Open Source",
            "Industry peers",
            "Collaborative projects"
        ]
    },

    {
        username: "emma",
        email: "emma@gmail.com",
        bio: "Designer interested in startups and creativity",
        interests: [
            "Product Design",
            "Art & Design",
            "Startups & VC",
            "Creative projects"
        ]
    },

    {
        username: "michael",
        email: "michael@gmail.com",
        bio: "Entrepreneur exploring Web3 and innovation",
        interests: [
            "Blockchain & Web3",
            "Startups & VC",
            "Business brainstorming",
            "Future of Work"
        ]
    },

    {
        username: "olivia",
        email: "olivia@gmail.com",
        bio: "Writer who enjoys meaningful conversations",
        interests: [
            "Writing & Poetry",
            "Philosophical talks",
            "Casual conversations",
            "Friendship first"
        ]
    },

    {
        username: "daniel",
        email: "daniel@gmail.com",
        bio: "Focused on discipline and personal growth",
        interests: [
            "Self-improvement",
            "Healthy habits",
            "Accountability partner",
            "Mindfulness"
        ]
    }
];
import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";

import Interest from "../src/models/interest.model.js";
import { getVectorEmbedding } from "../src/config/embedding.js";
import User from "../src/models/user.model.js";
import { getChromaClient } from "../src/config/chroma.js";

const seedUser = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    await User.deleteMany();
    console.log("usres")
    const client = await getChromaClient();
    const collection = await client.getOrCreateCollection({
        name: "interest",
    });
    // ---------- Dummy Data ----------
    const createdUsers = [];

    for (const userData of usersData) {
        const interestDocs = await Interest.find({
            label: { $in: userData.interests }
        });

        if (interestDocs.length !== userData.interests.length) {
            console.log(`Invalid interests for ${userData.username}`);
        }

        const interestIds = interestDocs.map(
            (interest) => interest._id
        );

        const embeddingText = interestDocs.map(
            (interest) => interest.embeddingText
        );


        const combinedText = `
        ${userData.bio}
        ${embeddingText.join(", ")}
      `;


        const embedding = await getVectorEmbedding(combinedText);


        const user = await User.create({
            username: userData.username,
            email: userData.email,
            bio: userData.bio,
            interests: interestIds,
            embeddingText,
            // profilePhotoURL: "
        });

        await collection.upsert({
            ids: [user._id.toString()],
            embeddings: [embedding],
            documents: [combinedText]
        });

        createdUsers.push(user);
    }

    console.log("created user -->", createdUsers)


}

seedUser()