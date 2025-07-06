# Team AWA(Y) (Team 3)
## Members
Amanda Tian, William Ho, Alex Zhang, Sean Xu, Taj Pattar, Kevin Huang

## Description
Virtual Art Gallery is a platform for users to upload their images and display them in gallery maps. The placement of images in the galleries can be clustered using machine learning, or determined by the users themselves, with options to scale, rotate, and add filters to images. 

## Installation
Run the following commands after having started Docker Desktop and while in the project root folder:
- Start service with hot reload
```sh
docker compose up
docker compose up --build # when dependencies change
```

- Clean up
```sh
docker compose down --volumes
```

- If there are any issues, which is unlikely
```sh
# remove node_modules & package-lock.json from frontend/backend
docker compose down --volumes
docker system prune -a
docker compose up --build
```

## Milestone 3 - Alpha release
In this milestone, we setup our Node and Express backend. We also created backend APIs and connected our frontend to our backend via RTK query. All data is now stored in MongoDB (which also involved creating schemas and setting up MongoDB). We also added tests (mocha/chai) for our backend APIs. The test results are converted into an html file using mochawesome. 
We additionally added a small API for calculating new image positions using machine learning.

### Application Requirements:

- We have used MongoDB to store our data
- Our Node and Express is connected to our React and Redux frontend using RTK query.
- Our Express API endpoints calls our DB, so the frontend does not directly call the DB.
- We have included inputs/form elements that sends data to database. These can be found in the api files in the features folder. Some examples, but not limited to:
  - Clicking the like button on a gallery/image details page
  - Clicking the star button on an image thumbnail
  - Clicking edit image details, then changing title, description, tags, then save changes
- We have been tracking bugs (classifying, adding notes, providing updates, resolving) on GitHub Issues.


### Changes From Previous Milestone
We have added APIs and tests to handle the following:
- Authentication
  - Authenticate login
  - Register account
- Images
  - Create/Upload an image
  - Get image info (imageUrl, id, title)
  - Get detailed info (id, posterId, imageUrl, title, description, tags, comments, userLikes)
  - Update image info (imageUrl, title, description, tags)
  - Delete an image (image id)
  - Create a comment on an image
  - Delete a comment on an image (have to be original comment poster)
  - Update number of likes
  - Get images by filter (title, description, tags)
  - Toggle image in platform wide gallery
- Galleries
  - Update gallery images
  - Update gallery background
  - Create gallery
  - Delete gallery
  - Get detailed info (id, posterId, imageUrl, title, description, comments, userLikes)
  - View Gallery
  - update gallery info (description, image thumbnail, name/title)
  - Get all tags of all images in gallery (for gallery image filtering)
  - Create a comment on a gallery
  - Delete comment on gallery (have to be original comment poster)
  - Update number of likes
  - Get Galleries by filter (title, description)
- Searching
  - Getting images/galleries/users based on their text fields defined in schemas
  - Filter by default or most likes
- Users
  - Get public user info (id, username, bio, image)
  - Change profile info and bio on profile page
  - Get all liked images/galleries
  - Get all posted images/galleries
  - Add/remove image to liked
  - Add/remove gallery to liked
  - Get Users by filter
- Positioning Images in Gallery via Machine Learning

We have also made these changes in response to feedback:
- More responsive search updating upon change in input
- Button to go back to top for platform gallery
- Hideable nav bar in gallery maps
- remove "search" text and keep only the button for clarity 

Gallery map editing additions:
- Can add new images (via drag and drop)
- Change lighting effects of gallery
- Position images using machine learning


### Bug tracking
We have been tracking bugs (classifying, adding notes, providing updates, resolving) on GitHub Issues. Our bugs are ranked by priority (p0 = critical, p3 = minor).

## Test suite
- Option 1: To run tests in the docker container, navigate to the "backend" docker container and run the following command in the "exec" tab:
```sh
npm test
```
- Option2: can also open another terminal and run tests within the project folder:
```sh
cd backend
npm test
```
- To view test results.
```sh
First, please run the tests (please see instructions above).
Go to the root folder of the project and run:
docker compose up
Then go to:
http://localhost:5001/api/test/mochawesome.html
```
Tests can be found at: https://github.students.cs.ubc.ca/CPSC455-2025S/team03/tree/main/backend/test

## Milestone 2 - Back end release
In this milestone, we added redux to our app and also focused on revising our frontend based on cross play feedback.

### Redux Features:
- Edits made to image details (image title, description, and tags) and gallery details (gallery title, thumbnail and description)
- Changes to a user's bio and profile picture
- Deleting images and galleries
- Uploading new images
- Adding comments and toggling likes
- Adding a new user by registering
- Logging in as user 1/logging out 
- Toggling whether an image is in the platform wide gallery
- Creating a new empty gallery, or with selected images
- Removing images from a gallery
- Changes made to gallery map background, such as background colour, effects, image and image repeat settings
- Changes made to image positions, rotation and scale within a gallery

### Project Requirements:
- We used our mock data json from M1 as the default state for our reducers. We used Redux's selector and dispatch functions to fetch and modify this state locally. These will later be stored in the database.
- All of our pages connect to the default data in some way. For example, our image details page fetches the image url, description, original poster, and tags then displays them. This also includes galleries and the position of images inside the gallery map.
- We have implemented numerous actions that manipulate our store such as `toggleGalleryLike`, `updateGalleryImages`, `removeFromGallery` from `frontend/src/features/userGalleries/galleriesSlice.ts`. Similarly, check `frontend/src/features/userImages/imagesslice.ts`, `frontend/src/features/users/usersslice.tsx`, and `frontend/src/features/auth/authslice.ts`.

### Changes From Previous Milestone / Crossplay Feedback:

- Changes to top navbar with better placement of buttons including logo and a profile dropdown
- Image thumbnails have distinct borders to prevent images with similar color as the background to blend in
- Added short description on the top of the platform gallery explaining what the gallery is showing
- Added star icons for adding images to/removing from the platform gallery, showing tooltips when hovered. Also added a "share to platform gallery" button on the image details page.
- Added a search feature for searching images, galleries, and users. Searching for images and description is based off of title, description, tags. Searching users is based on their username. Added a simple sort feature for most recent/likes.
- Image and gallery thumbnails now show the title and a more detailed overlay that additionally displays description/tags when hovering
- User profile tabs, various buttons and inputs have been stylized for better user experience (moving them off the corners of the screen), and made more consistent throughout the app
- Added hover indication and updated rotate indicator in the gallery map for better user experience
- Added minimum image dimensions when scaling in the gallery and captured image dimensions on upload
- Upload page now shows a tooltip to show that image details can be edited on this page by clicking the image
- Images/galleries/liked images/liked galleries are now correctly filtered and fetched per user
- Creating a new gallery now correctly creates a new gallery with the selected images and redirects you to the new gallery page
- Comments under gallery details page moved under to be consistent with image details page
- Back button now works when going back to all images/galleries page from details page
- Split view and edit mode for gallery map
- Added ability to remove image from gallery in the map
- Added image scaling and rotation in gallery map, ensured scaling works correctly on rotated images
- Added gallery background edit options for gallery map background, such as background colour, effects, image and image repeat settings
- Can now save changes made to gallery map while editing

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


