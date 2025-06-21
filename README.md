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

### Redux Features:
- edits made to image and gallery details
- changes to a user's bio and profile picture
- deleting images and galleries
- uploading new images
- comments and likes
- logging in as user 1/logging out
- toggling whether an image is in platform wide gallery
- removing images from a gallery

### Project Requirements:
- We used our mock data json from M1 as the default state for our reducers. We used Redux's selector and dispatch functions to fetch and modify this state locally. These will later be stored in the database.
- All of our pages connect to the default data in some way. For example, our image details page fetches the image url, description, original poster, and tags then displays them. This also includes galleries and the position of images inside the gallery map.
- We have implemented numerous actions that manipulate our store such as `toggleGalleryLike`, `updateGalleryImages`, `removeFromGallery` from `frontend/src/features/userGalleries/galleriesSlice.ts`. Similarly, check `frontend/src/features/userImages/imagesslice.ts`, `frontend/src/features/users/usersslice.tsx`, and `frontend/src/features/auth/authslice.ts`.

### Changes From Previous Milestone / Crossplay Feedback:

- Changes to top navbar with better placement of buttons including logo and a profile dropdown
- Image thumbnails have distinct borders to prevent images with similar color as the background to blend in
- Added tooltips when hovering over a star (add to platform gallery)
- Added a search feature for searching images, galleries, and users. Searching for images and description is based off of title, description, tags. Searching users is based on their username. Added a simple sort feature for most recent/likes.
- Image and gallery thumbnails now show the title and a more detailed overlay when hovering
- User profile tabs and various buttons, inputs have been stylized for better user experience (moving them off the corners of the screen), and made more consistent throughout the app
- Added hover indication and updated rotate indicator in the gallery map for better user experience
- Added minimum image dimensions for scaling and captured image dimensions on upload
- Images/galleries/likes are now filtered and fetched per user
- Added star indicators to add images to platform wide gallery
- Added button to save selected images
- Comments under gallery details page moved under to be consistent with image details page
- Back button now works when going back to all images/galleries page from details page
- Added ability to remove image from gallery in the map
- Fixed scaling for rotated image to be less clunky
- Split view and edit mode for gallery map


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


