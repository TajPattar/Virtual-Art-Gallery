# Team AWA(Y) (Team 3)
## Members
Amanda Tian, William Ho, Alex Zhang, Sean Xu, Taj Pattar, Kevin Huang

## Description
Virtual Art Gallery is a platform for users to upload their images and display them in gallery maps. The placement of images in the galleries can be clustered using machine learning, or determined by the users themselves, with options to scale, rotate, and add filters to images. 

## Milestone 1 - Front end release
In this milestone, we set up the front end of our web app. 

The following pages have been created:
- user login/register: for users to login/register
- user profile page: displays all of a user's images, galleries, liked images, liked galleries, profile. Also where a user can manage their images and galleries, and edit their profile.
- image details page: displays details (uploader, title, name, description, tags, comments, likes) of an image. Also where the uploader of the image can edit image title and description.
- gallery details page: displays details (uploader, title, name, description, comments, likes) of a gallery. Also where the creator of the gallery can edit galery title and description.
- image upload: where users can upload images from their device
- gallery map page: the map interface of a gallery. Currently only supports repositioning of images for editing.

Redux has also been set up to interact with the above pages.

## Installation

- Start service with hot reload
```sh
docker compose up
docker compose up --build # when dependencies change
```

- Start service without hot reload
```sh
cd frontend
docker build -t frontend .
docker run -p 3000:3000 frontend
```

- Clean up
```sh
docker compose down --volumes
```
