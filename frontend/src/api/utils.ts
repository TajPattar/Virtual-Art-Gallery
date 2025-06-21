export interface Image {
  id: number;
  posterId: number;
  imageUrl: string;
  title: string;
  description: string;
  tags: string[];
  comments: Comment[];
  userLikes: number[];
  width: number;
  height: number;
  inPlatformGallery: boolean;
};

export interface Images {
  images: Image[];
};

export interface Comment {
  userId: number;
  comment: string;
};

// TODO: Need to double check types here
export interface User {
  id: number;
  username: string;
  image: string;
  bio: string;
  email: string;
};

export interface GalleryImage {
  id: number,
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
  id: number;
  name: string;
  image: string;
  posterId: number;
  description: string;
  comments: Comment[];
  userLikes: number[];
  images: GalleryImage[]
  bgColor: string;
  bgEffects: GalleryEffects
  bgImage: string;
  bgRepeatRows: number;
  bgRepeatColumns: number;
};