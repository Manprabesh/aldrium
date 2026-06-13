import User from "../models/user.model.js";
import Follow from "../models/follow.model.js";

export const toggleFollow = async (req, res) => {
  try {
    let { followingId } = req.params;
    let { followerId } = req.body; // authenticated user
    console.log(req.body)
    followingId = await User.findOne({ email: followingId });
    followerId = await User.findOne({ email: followerId });

    console.log("followerid", followerId)
    console.log("followinfId", followingId)
    followingId = followingId._id
    followerId = followerId._id
    if (followerId === followingId) {
      return res.status(400).json({
        success: false,
        message: "You cannot follow yourself",
      });
    }

    const existingFollow = await Follow.findOne({
      follower: followerId,
      following: followingId,
    });

    if (existingFollow) {
      await Follow.deleteOne({
        _id: existingFollow._id,
      });

      return res.status(200).json({
        success: true,
        action: "unfollowed",
      });
    }

    await Follow.create({
      follower: followerId,
      following: followingId,
    });

    return res.status(201).json({
      success: true,
      action: "followed",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getFollowersAndFollowing = async (req, res) => {
  try {
    const { id } = req.params; // email or user id

    const user = await User.findOne({ email: id });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const [followers, following] = await Promise.all([
      Follow.find({ following: user._id })
        .populate("follower", "username email profilePhotoURL.URL"),

      Follow.find({ follower: user._id })
        .populate("following", "username email profilePhotoURL.URL"),
    ]);

    console.log("followers",followers);
    console.log("following",following);
    
    return res.status(200).json({
      success: true,
      followers,
      following,
      followersCount: followers.length,
      followingCount: following.length,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};