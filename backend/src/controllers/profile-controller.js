import normalizedData from "../../data-normalization.js";
import { getVectorEmbedding } from "../config/embedding.js";
import { getChromaClient } from "../config/chroma.js";

export const embedVector = async (req, res) => {
  try {
    const interest = ["Casual conversations", "Dating"];

    // Filter matching labels
    const label = interest.flatMap(i =>
      normalizedData.filter(item => item.label === i)
    );

    const client = getChromaClient();

    const collection = await client.getOrCreateCollection({
      name: "interest",
    });

    // --- Generate embeddings in parallel ---
    const embeddings = await Promise.all(
      label.map(item => getVectorEmbedding("User interested in finding a startup cofounder or business partner. User interested in startups and entrepreneurship ecosystem. User interested in books literature and reading. User interested in artificial intelligence and machine learning within technology"))
    );

    // --- Prepare data for Chroma ---
    const ids = label.map((_, index) => `interest_${index}`);
    const documents = label.map(item => item.normalized);

    const data = await collection.upsert({
      ids,
      embeddings,     // already array of arrays
      documents,      // array of strings
    });
    console.log("data", data)

    return res.json({
      success: true,
      inserted: ids.length,
    });

  } catch (error) {
    console.error("error in vector embedding", error);

    return res.status(500).json({
      message: "Embedding failed",
    });
  }
};


// export const queryVector = async (req, res) => {
//   try {
//     // const query = "User interested in casual conversations and informal social interactions under exploring"
//     const query = "User interested in finding a startup cofounder or business partner User interested in startups and entrepreneurship ecosystem User interested in books literature and reading User interested in artificial intelligence and machine learning within technology"

//     // --- Validation ---
//     if (!query || typeof query !== "string") {
//       return res.status(400).json({
//         message: "Query must be a non-empty string",
//       });
//     }

//     const client = getChromaClient();

//     const collection = await client.getOrCreateCollection({
//       name: "interest",
//     });

//     // --- Convert query to embedding ---
//     const queryEmbedding = await getVectorEmbedding(query);
//     console.log("query embedding",queryEmbedding)
//     // --- Query Chroma ---
//     const results = await collection.query({
//       queryEmbeddings: [queryEmbedding],
//       nResults: 5, // top matches
//     });

//     console.log("all users", results)
//     // --- Format response ---
//     const formatted = results.ids[0].map((id, index) => ({
//       id,
//       document: results.documents[0][index],
//       distance: results.distances[0][index],
//     }));

//     return res.status(200).json({
//       success: true,
//       results: formatted,
//     });

//   } catch (error) {
//     console.error("Error in queryVector:", error);

//     return res.status(500).json({
//       message: "Query failed",
//     });
//   }
// };
import User from "../models/user.model.js";
import Interest from "../models/interest.model.js";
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

export const createUser = async (req, res) => {

  try {
    const client = getChromaClient();

    await User.deleteMany();
    // await client.deleteCollection({
    //   name: "interest"
    // });
    const collection = await client.getOrCreateCollection({
      name: "interest",
    });
    // ---------- Dummy Data ----------
    const createdUsers = [];

    for (const userData of usersData) {

      // -----------------------------------
      // Get Interest Documents
      // -----------------------------------
      const interestDocs = await Interest.find({
        label: { $in: userData.interests }
      });

      // -----------------------------------
      // Skip Invalid Interests
      // -----------------------------------
      if (
        interestDocs.length !== userData.interests.length
      ) {
        console.log(
          `Invalid interests for ${userData.username}`
        );

        continue;
      }

      // -----------------------------------
      // Interest IDs
      // -----------------------------------
      const interestIds = interestDocs.map(
        (interest) => interest._id
      );

      // -----------------------------------
      // Embedding Text
      // -----------------------------------
      const embeddingText = interestDocs.map(
        (interest) => interest.embeddingText
      );

      // -----------------------------------
      // Combined Text
      // -----------------------------------
      const combinedText = `
        ${userData.bio}

        ${embeddingText.join(", ")}
      `;

      // -----------------------------------
      // Generate Embedding
      // -----------------------------------
      const embedding =
        await getVectorEmbedding(combinedText);

      // -----------------------------------
      // Create User
      // -----------------------------------
      const user = await User.create({
        username: userData.username,
        email: userData.email,
        bio: userData.bio,
        interests: interestIds,
        embeddingText
      });

      // -----------------------------------
      // Store In ChromaDB
      // -----------------------------------
      await collection.upsert({
        ids: [user._id.toString()],
        embeddings: [embedding],
        documents: [combinedText]
      });

      createdUsers.push(user);
    }

    return res.status(201).json({
      success: true,
      count: createdUsers.length,
      users: createdUsers
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};



export const queryVector = async (req, res) => {

  try {


    // const {
    //   query
    // } = req.body;
    const query = "Looking for AI startup cofounder who loves book"

    if (!query || typeof query !== "string") {
      return res.status(400).json({
        success: false,
        message: "Query is required"

      });
    }

    const client = getChromaClient();

    const collection =
      await client.getOrCreateCollection({
        name: "interest"
      });

    const queryEmbedding =
      await getVectorEmbedding(query);

    // -----------------------------------
    // Query Chroma
    // -----------------------------------
    const results =
      await collection.query({

        queryEmbeddings: [
          queryEmbedding
        ],

        nResults: 10

      });

    // -----------------------------------
    // Candidate IDs
    // -----------------------------------
    const candidateIds =
      results.ids[0];

    if (!candidateIds.length) {

      return res.status(200).json({

        success: true,

        results: []

      });
    }

    const users = await User.find({ _id: { $in: candidateIds } }).populate("interests");

    // -----------------------------------
    // Ranking
    // -----------------------------------
    const rankedUsers =
      users.map((user) => {

        const index =
          candidateIds.indexOf(
            user._id.toString()
          );

        // -----------------------------
        // Vector Distance
        // -----------------------------
        const distance =
          results.distances[0][index];

        // -----------------------------
        // Semantic Score
        // -----------------------------
        let semanticScore =
          1 - distance;

        // -----------------------------
        // Clamp Between 0 and 1
        // -----------------------------
        semanticScore =
          Math.max(
            0,
            Math.min(semanticScore, 1)
          );

        // -----------------------------
        // Convert To Percentage
        // -----------------------------
        const matchPercentage =
          Number(
            (semanticScore * 100)
              .toFixed(2)
          );

        // -----------------------------
        // Response Object
        // -----------------------------
        return {

          id: user._id,

          name: user.username,

          bio: user.bio,

          interests: user.interests.map(i => i.label),

          semanticScore,

          matchPercentage

        };

      });

    // -----------------------------------
    // Sort By Match %
    // -----------------------------------
    rankedUsers.sort(

      (a, b) =>

        b.matchPercentage -
        a.matchPercentage

    );
    console.log("ranked users",rankedUsers)

    // -----------------------------------
    // Response
    // -----------------------------------
    return res.status(200).json({

      success: true,

      query,

      count: rankedUsers.length,

      results: rankedUsers

    });

  } catch (error) {

    console.error(
      "Query Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message: "Query failed"

    });
  }
};