export interface Image {
  id: number;
  posterId: number;
  imageUrl: string;
  title: string;
  description: string;
  tags: string[];
  comments: Comment[]
};

export interface Comment {
  userId: number;
  comment: string;
};

export interface User {
  id: number;
  username: string;
  image: string;
};

export interface Images {
  images: Image[];
}
