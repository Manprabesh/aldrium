import mongoose from "mongoose";

const interestSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },

  mainGroup: {
    type: String,
    required: true
  },

  category: {
    type: String,
    required: true
  },

  subCategory: {
    type: String,
    required: true
  },

  label: {
    type: String,
    required: true
  },

  normalized: {
    type: String,
    required: true
  },

  embeddingText: {
    type: String,
    required: true
  },

  embedding: {
    type: [Number],
    default: []
  }

}, {
  timestamps: true
});

export default mongoose.model("Interest", interestSchema);