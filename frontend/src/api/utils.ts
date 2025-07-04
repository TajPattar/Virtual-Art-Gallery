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
};

export interface Images {
  images: Image[];
};

export interface Comment {
  _id: string;
  userId: string;
  comment: string;
};

export interface User {
  _id: string;
  username: string;
  image: string;
  bio: string;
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

export interface Gallery {
  _id: string;
  name: string;
  imageUrl: string;
  posterId: string;
  description: string;
  comments: Comment[];
  userLikes: string[];
  images: GalleryImage[]
  bgColor: string;
  bgEffects: GalleryEffects
  bgImage: string;
  bgRepeatRows: number;
  bgRepeatColumns: number;
  lightingColor: string;
  lightingIntensity: number;
};