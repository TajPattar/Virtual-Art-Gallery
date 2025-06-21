# Team AWA(Y) (Team 3)
## Members
Amanda Tian, William Ho, Alex Zhang, Sean Xu, Taj Pattar, Kevin Huang

## Description
Virtual Art Gallery is a platform for users to upload their images and display them in gallery maps. The placement of images in the galleries can be clustered using machine learning, or determined by the users themselves, with options to scale, rotate, and add filters to images. 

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

## Milestone 2 - Back end release
In this milestone, we added redux to our app and also focused on revising our frontend based on cross play feedback.

Currently, our redux app supports the following:
- edits made to image and gallery details
- changes to a user's bio and profile picture
- deleting images and galleries
- uploading new images
- comments and likes
- logging in as user 1/logging out


## Milestone 1 - Front end release
In this milestone, we set up the front end of our web app. 

The following pages have been created:
- user login/register: for users to login/register
- user profile page: displays all of a user's images, galleries, liked images, liked galleries, profile. Also where a user can delete images/galleries, create new galleries, navigate to image upload, and edit their profile.
- image details page: displays details (uploader, title, name, description, tags, comments, likes) of an image. Also where the uploader of the image can edit image title and description, or delete the image.
- gallery details page: displays details (uploader, title, name, description, comments, likes) of a gallery. Users can enter the gallery map page from here. Also where the creator of the gallery can edit galery title and description, or delete the gallery.
- image upload: where users can batch upload images from their device. Users can add image title, description, and tags here while uploading.
- gallery map page: the map interface of a gallery. Currently only supports repositioning of images for editing.

We also started setting up Redux with the above pages so that the following changes made persist in the store until page refresh:
- logging in as user 1/logging out
- edits made to image and gallery details
- changes to a user's bio and profile picture
- deleting images and galleries
- uploading new images
- comments and likes


