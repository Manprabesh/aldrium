import normalizedData from "../../data-normalization.js";
import { getVectorEmbedding } from "../config/embedding.js";
import { getChromaClient } from "../config/chroma.js";
import aws_config from "../config/awsS3.js";
import User from "../models/user.model.js";
import Interest from "../models/interest.model.js";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// -----Sample data ------
const usersData = {
  username: "manprabesh",
  email: "manprabesh@gmail.com",
  bio: "Building an AI startup and looking for ambitious people",
  interests: [
    "AI & Machine Learning",
    "Cofounder",
    "Startup ecosystem",
    "Books & Literature"
  ]
}

export const createUser = async (req, res) => {

  try {

    const {username, email, bio, interests} = req.body;

    console.log("username", username)
    console.log("email", email)
    console.log("interests", interests);
    if(!username || !email || !interests){
      console.log(req.body)
      return res.status(500).json({message:"Missing credentials", success:false});
    }

    const client = getChromaClient();

    const collection = await client.getOrCreateCollection({
      name: "interest",
    });

    const createdUsers = [];

    const interestDocs = await Interest.find({
      label: { $in: interests }
    });

    if (
      interestDocs.length !== interests.length
    ) {
      console.log(
        `Invalid interests for ${username}`
      );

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
        ${bio}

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
      username: username,
      email: email,
      bio: bio,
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

//query user
export const queryUser = async (req, res) => {

  try {


    // const {
    //   query
    // } = req.body;
    // const query = "User interested in philosophical discussions and deep thinking under exploring"
    const query = req.query.query;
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

    const queryEmbedding = await getVectorEmbedding(query);

    // -----------------------------------
    // Query Chroma
    // -----------------------------------
    const results = await collection.query({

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
        const distance = results.distances[0][index];

        // -----------------------------
        // Semantic Score
        // -----------------------------
        let semanticScore = 1 - distance;

        // -----------------------------
        // Clamp Between 0 and 1
        // -----------------------------
        semanticScore = Math.max(
          0,
          Math.min(semanticScore, 1)
        );

        // -----------------------------
        // Convert To Percentage
        // -----------------------------
        const matchPercentage = Number(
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
    console.log("ranked users", rankedUsers)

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

//GET PUT URL 
export const uploadProfileImg = async (req, res) => {
  try {
    /**
     * key = userId+fileName
     */
    const { email } = req.body;
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(404).json({ message: "No user found", sucess: false })
    }

    const key = req.body.fileName;
    const { contentType } = req.body;

    if (!key || !contentType) {
      return res.status(400).json({ message: "Missing credentials", status: false })
    }

    let file = key + user._id;
    async function uploadImg(key, contentType) {
      file = key + user._id;

      const command = new PutObjectCommand({
        Bucket: 'aldriums',
        Key: `profile_pictures/${file}`,
        ContentType: `${contentType}`
      })
      const url = await getSignedUrl(await aws_config(), command);
      console.log("the url", url);
      return url
    }

    console.log(" the user", user)
    user.profilePhotoURL.fileName = file;
    await user.save();

    const url = await uploadImg(file, contentType);
    console.log("url", url)

    return res.status(200).json({ message: "URL created", success: true, url })
  } catch (error) {
    console.error("Error while creating Put Command", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}


//save avatar to Db
export const saveImgToDB = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "No user found", sucess: false })
    }
    console.log("file name", user.profilePhotoURL.fileName)

    const command = new GetObjectCommand({
      Bucket: "aldriums",
      Key: `profile_pictures/${user.profilePhotoURL.fileName}`,
    });
    const url = await getSignedUrl(await aws_config(), command);

    console.log("file url --> ", url)
    // Validation
    if (!url || !userId) {
      return res.status(400).json({
        success: false,
        message: "Image URL and userId are required"
      });
    }


    // Update profile image
    user.profilePhotoURL.URL = url;
    // Save changes
    await user.save();

    // Response
    return res.status(200).json({
      success: true,
      message: "Profile image updated successfully",
      data: {
        url: url
      }
    });

  } catch (error) {
    console.error("Save image error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

//GET avatar URL from db
export const getProfileImage = async (req, res) => {
  try {
    const { userId } = req.params;

    // Validate userId
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required"
      });
    }

    // Find user
    const user = await User.findById(userId).select("profilePhotoURL");
    console.log("the user", user);
    // Check user exists
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Return image URL
    return res.status(200).json({
      success: true,
      avatarURL: user.profilePhotoURL.URL
    });

  } catch (error) {
    console.error("Get profile image error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};