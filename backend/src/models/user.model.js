import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    // lowercase: true
  },

  bio: {
    type: String,
    default: ""
  },

  profilePhotoURL: {
    fileName: {
      type: String,
    },
    URL: {
      type: String
    }
  },

  interests: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Interest"
    }
  ],

  embedding: {
    type: [Number],
    default: []
  },

  embeddingText: {
    type: [String],
    default: ""
  },

  isVerified: {
    type: Boolean,
    default: false,
  }

}, {
  timestamps: true
});

export default mongoose.model("UserProfile", userSchema);