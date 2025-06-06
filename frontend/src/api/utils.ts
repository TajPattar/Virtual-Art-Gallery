export interface Image {
  id: number;
  posterId: number;
  imageUrl: string;
  title: string;
  description: string;
  tags: string[];
  comments: Comment[]
  userLikes: number[]
};

export interface Comment {
  userId: number;
  comment: string;
};

export interface User {
  id: number;
  username: string;
  image: string;
  bio: string;
};

export interface Gallery {
    id: number;
    name: string
    image: string
    posterId: number
    description: string
    comments: Comment[]
    userLikes: number[]
}