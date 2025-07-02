// TODO: update or use utils.ts

export interface User {
  _id: string;
  username: string;
  image: string;
  bio: string
}

export interface Comment {
  _id: string;
  userId: User | string;
  comment: string;
}

export interface Image {
  _id: string;
  posterId: User | string;
  imageUrl: string;
  title: string;
  description: string;
  tags: string[];
  comments: Comment[];
  userLikes: Array<User | string>; // if not populated
  width: number;
  height: number;
  inPlatformGallery: boolean
}

export const isUser = (user: unknown): user is User => {
  if (typeof user !== "object" || user === null) return false
  if (!("_id" in user) || !("username" in user) || !("image" in user) || !("bio" in user)) return false
  const candidateUser = user as User
  return (
    typeof candidateUser._id === "string" && 
    typeof candidateUser.username === "string" && 
    typeof candidateUser.image === "string" && 
    typeof candidateUser.bio === "string" 
  )
}

/*
const imageSchema = new mongoose.Schema({
  posterId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  imageUrl: { type: String, required: true, default: "/default.jpg" },
  title: { type: String, required: true },
  description: { type: String, required: true },
  tags: [String], // TODO: tag schema?
  comments: [commentSchema],
  userLikes: [{ type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' }], // TODO: store user ref? then have a likedImages array in user schema that references images (many-to-many)?
  width: { type: Number, required: true, min: 0 },
  height: { type: Number, required: true, min: 0 },
  inPlatformGallery: { type: Boolean, default: false }
});

const commentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  comment: { type: String, required: true }
});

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
});
*/

