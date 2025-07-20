import mongoose from "mongoose";
import { commentSchema } from "./comment.js";
import mongoosePaginate from "mongoose-paginate-v2";
import aggregatePaginate from "mongoose-aggregate-paginate-v2";
const { model } = mongoose;

const imageSchema = new mongoose.Schema({
  posterId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  imageUrl: { type: String, required: true, default: "/default.jpg" },
  title: { type: String, required: true },
  description: { type: String },
  tags: [String], // TODO: tag schema?
  comments: [commentSchema],
  userLikes: [{ type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' }], // TODO: store user ref? then have a likedImages array in user schema that references images (many-to-many)?
  width: { type: Number, required: true, min: 0 },
  height: { type: Number, required: true, min: 0 },
  inPlatformGallery: { type: Boolean, default: false },
  visibility: { type: String, required: true, default: "Public" }
}, { timestamps: true });

imageSchema.plugin(mongoosePaginate)
imageSchema.plugin(aggregatePaginate)

export const Image = model("Image", imageSchema);
