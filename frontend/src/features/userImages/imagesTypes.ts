// TODO: update or use utils.ts

export interface UserSettings {
  hasSeenProfilePageTour?: boolean;
  hasSeenGalleryEditTour?: boolean;
}

export interface User {
  _id: string;
  username: string;
  image: string;
  bio: string;
  warnOnPlatformGallery: boolean;
  settings: UserSettings;
  createdAt: Date;
  updatedAt: Date;
};

export interface Comment {
  _id: string;
  userId: User | string;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Image {
  galleriesChanged: string[];
  _id: string;
  posterId: User | string;
  imageUrl: string;
  title: string;
  description: string;
  tags: string[];
  comments: Comment[];
  userLikes: string[]; // if not populated
  width: number;
  height: number;
  inPlatformGallery: boolean;
  createdAt: Date;
  updatedAt: Date;
  visibility: string;
}

export interface GalleryImage {
  imageId: Image // if not populated
  rotation: number;
  positionX: number;
  positionY: number;
  positionZ: number;
  width: number;
  height: number;
  hue: number;
  brightness: number;
  contrast: number;
  saturation: number;
  cropping: {
    x: number,
    y: number,
    z: number,
    w: number
  }
  shape: string
}

export interface Gallery {
  _id: string;
  imageUrl: string;
  name: string;
  posterId: User | string;
  description: string;
  comments: Comment[];
  userLikes: string[];
  images: GalleryImage[];
  backgroundEffects: {
    stars: boolean,
    effect2: boolean
  };
  backgroundColor: string;
  backgroundImage: string;
  backgroundImageCols: number;
  backgroundImageRows: number;
  lightingColor: string;
  lightingIntensity: number;
  createdAt: Date;
  updatedAt: Date;
  visibility: string;
}

export const isUser = (user: unknown): user is User => { // User to string
  if (typeof user !== "object" || user === null) return false
  if (!("_id" in user) || !("username" in user) || !("image" in user)) return false
  const candidateUser = user as User
  return (
    typeof candidateUser._id === "string" &&
    typeof candidateUser.username === "string" &&
    typeof candidateUser.image === "string"
  )
}

/*
result = {
  docs {Array} - Array of documents
  totalDocs {Number} - Total number of documents in collection that match a query
  limit {Number} - Limit that was used
  hasPrevPage {Bool} - Availability of prev page.
  hasNextPage {Bool} - Availability of next page.
  page {Number} - Current page number
  totalPages {Number} - Total number of pages.
  offset {Number} - Only if specified or default page/offset values were used
  prevPage {Number} - Previous page number if available or NULL
  nextPage {Number} - Next page number if available or NULL
  pagingCounter {Number} - The starting index/serial/chronological number of first document in current page. (Eg: if page=2 and limit=10, then pagingCounter will be 11)
  meta {Object} - Object of pagination meta data (Default false).
}
*/
export interface PaginatedResults<T> {
  docs: T[];
  totalDocs: number;
  limit: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  page: number;
  totalPages: number;
  offset: number;
  prevPage: number | null;
  nextPage: number | null;
  pagingCounter: number;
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

