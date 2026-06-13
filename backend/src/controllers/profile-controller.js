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

    // const {username, email, bio, interests} = req.body;

    const username = req.body.userName;
    const email = req.body.email;
    const interests = req.body.interest;
    const bio = req.body.bio;

    console.log("username", username)
    console.log("email", email)
    console.log("interests", interests);
    console.log("--", req.body)
    if (!username || !email || !interests) {
      console.log(req.body)
      return res.status(500).json({ message: "Missing credentials", success: false });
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
      embeddingText,
      isVerified: true
    });

    // -----------------------------------
    // Store In ChromaDB
    // -----------------------------------
    await collection.upsert({
      ids: [user._id.toString()],
      embeddings: [embedding],
      documents: [combinedText]
    });

    // createdUsers.push(user);

    console.log("user creatded", user)

    return res.status(201).json({
      success: true,
      id: user._id,
      message: "user profile created"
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
    const userId = req.params.id;
    console.log("user id", userId)

    // const {
    //   query
    // } = req.body;
    // const query = "User interested in philosophical discussions and deep thinking under exploring"
    const query = req.query.query;
    console.log("quer user",query)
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

      console.log("collection ------->",collection)

    const queryEmbedding = await getVectorEmbedding(query);

    console.log("query embedding",queryEmbedding)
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
        console.log("userid", userId)

        const alreadyFollowing =
          user.followers.includes(
            userId
          );

        console.log("user", user.followers)
        // -----------------------------
        // Response Object
        // -----------------------------
        return {

          id: user._id,
          email: user.email,

          name: user.username,

          bio: user.bio,

          interests: user.interests.map(i => i.label),

          semanticScore,

          matchPercentage,

          following: alreadyFollowing,

          followersCount: user.followersCount,
          followingCount: user.followingCount,
          followers: user.followers,
          avatar: "https://aldriums.s3.ap-south-1.amazonaws.com/profile_pictures/6a1e1ce275c1fe8b74b1c05d37c2c691-3d65-4ae7-b4db-b1b1c63b98e2.jpeg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=AKIA5JMSUPVM5W3DUGYN%2F20260602%2Fap-south-1%2Fs3%2Faws4_request&X-Amz-Date=20260602T020648Z&X-Amz-Expires=900&X-Amz-Signature=24abf6d52730fd5e58cb6c132c0731ef7e3e6e37ab99b2384d249e8b6367c819&X-Amz-SignedHeaders=host&x-amz-checksum-mode=ENABLED&x-id=GetObject"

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
    console.log("body", req.body);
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

    let file = user._id + key;
    console.log("fff", file)

    async function uploadImg(key, contentType) {
      // file = user._id + key;
      console.log("fuck it", file)

      const command = new PutObjectCommand({
        Bucket: 'aldriums',
        Key: `profile_pictures/${key}`,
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
    const user = await User.findOne({ email: userId });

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

export const checkProfile = async (req, res) => {
  try {
    const { email } = req.body;
    console.log("incoming verifcation", email)
    const user = await User.findOne({ email });
    if (!user.isVerified) {
      return res.status(400).json({ message: "Profile not completed", success: false });
    }
    return res.status(200).json({ message: "Profile completed", success: true });
  } catch (error) {
    console.log("error in checking profile", error);
    return res.status(500).json({ message: "Internal server error", success: false });
  }
}

export const getUserProfile = async (req, res) => {

  try {

    const { userMail } = req.params;
    console.log("usueriidd", userMail)

    // -----------------------------
    // Validation
    // -----------------------------
    if (!userMail) {

      return res.status(400).json({
        success: false,
        message: "User ID is required"
      });
    }

    // -----------------------------
    // Find User
    // -----------------------------
    const user = await User.findOne({ email: userMail })
      .populate("interests");
    console.log(user.followersCount)
    console.log(user.followingCount)

    // const isFollowing = user.
    // -----------------------------
    // User Not Found
    // -----------------------------
    if (!user) {

      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // -----------------------------
    // Response
    // -----------------------------
    return res.status(200).json({

      success: true,

      profile: {

        id: user._id,

        userName: user.username,

        email: user.email,

        bio: user.bio,

        interests: user.interests.map(
          (interest) => interest.label
        ),

        profilePhotoURL:
          user.profilePhotoURL?.URL || null,

        isVerified:
          user.isVerified,

        createdAt: user.createdAt,
      }
    });

  } catch (error) {

    console.error(
      "Get User Profile Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Internal server error"
    });
  }
};