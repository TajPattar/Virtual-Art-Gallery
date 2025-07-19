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
  }
})

export const User = model("User", userSchema);

const userPasswordSchema = new mongoose.Schema({
  user: {type: mongoose.Types.ObjectId, ref: "User", required: true},
  password: {
    type: String, required: true,
  }
})

export const UserPassword = model("UserPassword", userPasswordSchema);

const refreshTokenSchema = new mongoose.Schema({
  user: {
    type: mongoose.Types.ObjectId, 
    ref: "User", 
    required: true
  },
  tokenHash: {
    type: String,
    required: true,
    unique: true
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expireAfterSeconds: 0 } // MongoDB TTL index for automatic cleanup
  },
  // Track device/browser info
  // userAgent: String,
  // ipAddress: String,
  isRevoked: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
})

// Index for efficient queries
refreshTokenSchema.index({ user: 1, tokenHash: 1 });
refreshTokenSchema.index({ expiresAt: 1 });

export const RefreshToken = model("RefreshToken", refreshTokenSchema);