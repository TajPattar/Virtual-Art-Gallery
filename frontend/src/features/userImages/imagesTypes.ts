// TODO: update or use utils.ts

export interface User {
  _id: number;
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
  _id: number;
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

