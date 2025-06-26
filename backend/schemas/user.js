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
  },
  bio: {
    type: String,
    unqiue: false,
    default: ""
  }
});

export const User = model("User", userSchema);