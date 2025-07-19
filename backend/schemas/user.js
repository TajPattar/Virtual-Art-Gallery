import mongoose from "mongoose";
const { model } = mongoose;

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  image: {
    type: String,
    default: "/default.jpg"
  },
  bio: {
    type: String,
    unique: false,
    default: ""
  },
  settings: {
    hasSeenProfilePageTour: {
      type: Boolean,
      default: false
    },
    hasSeenGalleryEditTour: {
      type: Boolean,
      default: false
    }
  }
  // profilePageTourSeen: {
  //   type: Boolean,
  //   default: false
  // }
})

export const User = model("User", userSchema);

const userPasswordSchema = new mongoose.Schema({
  user: {type: mongoose.Types.ObjectId, ref: "User", required: true},
  password: {
    type: String, required: true,
  }
})

export const UserPassword = model("UserPassword", userPasswordSchema);