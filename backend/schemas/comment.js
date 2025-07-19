import mongoose from "mongoose";

// TODO: decide if we want this as embeded or as it's own model (needs reference, also has it's own _id)
const commentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  comment: { type: String, required: true }
}, { timestamps: true });

export { commentSchema }