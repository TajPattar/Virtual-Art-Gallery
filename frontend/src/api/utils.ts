// TODO: many of these are outdated, remove later
// deprecated, use Image from features/userImages/imagesTypes.ts
export interface Image {
  _id: string;
  posterId: string;
  imageUrl: string;
  title: string;
  description: string;
  tags: string[];
  comments: Comment[];
  userLikes: string[];
  width: number;
  height: number;
  inPlatformGallery: boolean;
  visibility: string;
};

// Note: GalleryMap uses this
export interface Images {
  images: Image[];
};

// deprecated, use Comment from features/userImages/imagesTypes.ts
export interface Comment {
  _id: string;
  userId: string;
  comment: string;
};

export interface UserSettings {
  hasSeenProfilePageTour?: boolean;
  hasSeenGalleryEditTour?: boolean;
}

// Note: many components uses this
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

export interface GalleryImage {
  imageId: string,
  rotation: number,
  positionX: number,
  positionY: number,
  width: number,
  height: number
}

export interface GalleryEffects {
  stars: boolean
}

// deprecated, use Gallery from features/userImages/imagesTypes.ts
export interface Gallery {
  _id: string;
  name: string;
  imageUrl: string;
  posterId: string | User;
  description: string;
  comments: Comment[];
  userLikes: string[];
  images: GalleryImage[]
  backgroundColor: string;
  backgroundEffects: { stars: boolean }
  backgroundImage: string;
  backgroundImageRows: number;
  backgroundImageCols: number;
  lightingColor: string;
  lightingIntensity: number;
  visibility: string;
};