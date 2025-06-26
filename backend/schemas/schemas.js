import mongoose from "mongoose";
const {Schema, model } = mongoose;

const userSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true,
  },
  username: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  image: {
    type: String,

  },
  bio: {
    type: String,
    required: false,
    unqiue: false,
  }
});
export const User = model("User", userSchema);

const commentSchema = new Schema({
    userId: { type: Number, required: true },
    comment: { type: String, required: true }
  }, { _id: false });
  
  const imageSchema = new Schema({
    id: { type: Number, required: true, unique: true },
    posterId: { type: Number, required: true },
    imageUrl: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    tags: [String],
    comments: [commentSchema],
    userLikes: [Number],
    width: Number,
    height: Number,
    inPlatformGallery: Boolean
});

export const Image = model("Image", imageSchema);
  
const galleryImageSchema = new Schema({
    id: { type: Number, required: true },
    rotation: { type: Number, required: true },
    positionX: { type: Number, required: true },
    positionY: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true }
}, { _id: false });

const gallerySchema = new Schema({
    image: { type: String },
    name: { type: String, required: true },
    id: { type: Number, required: true, unique: true },
    posterId: { type: Number, required: true },
    description: { type: String },
    comments: [commentSchema],
    userLikes: [Number],
    images: [galleryImageSchema]
});
  
export const Gallery = model("Gallery", gallerySchema);