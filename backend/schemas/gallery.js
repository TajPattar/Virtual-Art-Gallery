import mongoose from "mongoose";
import { commentSchema } from "./comment.js";
const { model } = mongoose;
import mongoosePaginate from "mongoose-paginate-v2";
import aggregatePaginate from "mongoose-aggregate-paginate-v2";

const galleryImageSchema = new mongoose.Schema({
  imageId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Image'
  },
  rotation: { type: Number, required: true },
  positionX: { type: Number, required: true },
  positionY: { type: Number, required: true },
  positionZ: { type: Number, default: 0 },
  width: { type: Number, required: true, min: 0 },
  height: { type: Number, required: true, min: 0 },
  hue: { type: Number, min: 0, max: 1, default: 0 },
  brightness: { type: Number, min: 0, max: 1, default: 0.5 },
  contrast: { type: Number, min: 0, max: 1, default: 0.5 },
  saturation: { type: Number, min: 0, max: 1, default: 0.5 },
  cropping: {
    x: { type: Number, min: 0, max: 1, default: 0 },
    y: { type: Number, min: 0, max: 1, default: 0 },
    z: { type: Number, min: 0, max: 1, default: 1 },
    w: { type: Number, min: 0, max: 1, default: 1 },
  },
  shape: {type: String, default: "square"} // TODO: limit shape types
}, { _id: false });

const gallerySchema = new mongoose.Schema({
  imageUrl: { type: String, required: true },
  name: { type: String, required: true },
  posterId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  description: { type: String },
  comments: [commentSchema],
  userLikes: [{ type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' }], // TODO: store user ref? then have a likedGalleries array in user schema that references galleries (many-to-many)?
  images: [galleryImageSchema],
  backgroundEffects: {
    stars: { type: Boolean, default: false },
    effect2: { type: Boolean, default: false }
  },
  backgroundColor: { type: String, default: "#272730" },
  backgroundImage: { type: String, default: "" },
  backgroundImageCols: { type: Number, min: 1, default: 1 },
  backgroundImageRows: { type: Number, min: 1, default: 1 },
  lightingColor: { type: String, default: "#ffffff" },
  lightingIntensity: { type: Number, min: 0, default: 2.75 },
  visibility: { type: String, required: true, default: "Public" }
}, { timestamps: true });

gallerySchema.plugin(mongoosePaginate)
gallerySchema.plugin(aggregatePaginate)

export const Gallery = model("Gallery", gallerySchema);
