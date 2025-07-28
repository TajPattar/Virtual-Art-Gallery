import mongoose from "mongoose";
const { model } = mongoose;
import mongoosePaginate from "mongoose-paginate-v2";
import aggregatePaginate from "mongoose-aggregate-paginate-v2";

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
  warnOnPlatformGallery: {
    type: Boolean,
    default: true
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
}, { timestamps: true })

userSchema.plugin(mongoosePaginate)
userSchema.plugin(aggregatePaginate)

export const User = model("User", userSchema);

const userPasswordSchema = new mongoose.Schema({
  user: { type: mongoose.Types.ObjectId, ref: "User", required: true },
  password: {
    type: String, required: true,
  }
})

export const UserPassword = model("UserPassword", userPasswordSchema);