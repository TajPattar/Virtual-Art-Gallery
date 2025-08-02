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
## Milestone 5 - Final Release
### Demo:
#### Key features:

- Users can automatically compute image positions with machine learning to neatly display a collection of images in a gallery. The first positioning method positions images by similarity, and the second one uses a user-uploaded or drawn reference image to group gallery images into clusters and fill each different region of the reference image with each cluster.

![example3_spaced](https://github.students.cs.ubc.ca/CPSC455-2025S/team03/assets/27040/edbc1181-dccd-4bc4-994a-6cfba9d87e3c)
![image](https://github.students.cs.ubc.ca/CPSC455-2025S/team03/assets/12969/23b2e019-4cea-42ff-822e-987dbb41c04f)

- Users can modify images in the gallery with a variety of methods (image cropping (manually and/or with shapes), scaling, translation, rotation, filtering, and depth ordering)
![image](https://github.students.cs.ubc.ca/CPSC455-2025S/team03/assets/12969/8b05cf0d-af4c-43b4-81c0-79c439c59e84)

- Users can edit gallery background colour, image, lighting and effects
![Screenshot 2025-08-02 002116](https://github.students.cs.ubc.ca/CPSC455-2025S/team03/assets/27040/a658e3ea-5909-4dcf-bd4b-d29cbe0808c4)

- Users can filter images by tag and search term, including within a gallery.
![image](https://github.students.cs.ubc.ca/CPSC455-2025S/team03/assets/12969/6424e4b2-faf0-4d33-a599-bc783eb02dda)
![image](https://github.students.cs.ubc.ca/CPSC455-2025S/team03/assets/12969/58c117c7-b051-41bc-9e83-736469c03695)

- Users can upload images, and modify image metadata (title/description/tags/privacy options) manually or via machine learning 
![image](https://github.students.cs.ubc.ca/CPSC455-2025S/team03/assets/12969/7e385831-a6aa-4b3c-8ebb-62e351e4cceb)

- Users can share their images through the platform-wide gallery, which serves as a shared space for all users who wish to submit their images.
![platformgallery](https://github.students.cs.ubc.ca/CPSC455-2025S/team03/assets/12969/0510b720-5cd6-493b-a41f-c2b17bc5fb8d)

- Users can browse through any user’s owned public images/galleries and their likes
![image](https://github.students.cs.ubc.ca/CPSC455-2025S/team03/assets/12969/c449f3cb-cda2-4e01-b215-333d44773801)

- Users can go through any image/gallery and like or comment on the image/gallery
![image](https://github.students.cs.ubc.ca/CPSC455-2025S/team03/assets/12969/bcaf61e6-563b-4319-9f9e-83ff3107ad45)

- Users can also search for images, galleries, tags, and users (both global search, search within a user’s profile, and searching in the gallery edit page), add sort by new, old, number of likes.
![image](https://github.students.cs.ubc.ca/CPSC455-2025S/team03/assets/12969/29426db0-61eb-453b-a18e-e3bd404df60b)




### Goals List

##### Completed Minimum Goals:
- Users can upload photos and save them to the database
- Display all of a user’s photos on their profile page
- Users can create galleries and add images to each gallery
- Display all of a user’s galleries on their profile page
- Users can login/register
- Users can delete photos/galleries they uploaded
- Users can upload a profile picture and edit their bio
- Users are familiar with the purpose of the app through the about page.

##### Completed Standard Goals:
- Users can add or edit the title/description/tags to each image
- Users can edit the position/size/rotation of images within their personal gallery in addition to the gallery’s name/description
- Using machine learning to initialize the placement of images in the galleries into thematic groups
- Gallery interface map, which allows for panning and zooming in/out, functioning much like Google Maps’ map interface
- Users can take a screenshot (through an in-app button) of their gallery.
- Users can set their uploaded images/galleries private or public. Users should not be able to add private images to public galleries.
- Users can like images/galleries and view their liked images/galleries
- Platform-wide gallery view that displays works from each user (and each user can choose what images get displayed in the global gallery) in a gallery shared by all users on the platform
- Users can view statistics for galleries, such as number of images, number of unique tags, and a list of all images in the gallery
- Add background effects (stars, background image) to a gallery
- Mass add images to new or existing galleries by using SHIFT or Ctrl/Cmd+A

##### Completed Stretch Goals:
- Filter images/galleries by image tags/keywords. For images, this can be integrated with the gallery map so that filtering for X tag will display only images of X tag on the map.
- Have the option for image title/description/tags to be generated by a machine learning model.
- Collaborative galleries that contain works from multiple users
- Advanced multi-category, multi-word query Search Page with engagement based sorting/filtering (number of likes) and profile search integration for users to search their own collection of images and galleries (ie. in addition to the global search bar, there is also a search bar on your own user profile’s images tab and galleries tab as well as in the gallery editing page - when you upload images, there is a search bar on that page too).
- Comments and Likes for Images/Galleries. (We decided to implement this because it was customary for a social image-sharing platform)
- Tutorial explaining usage of application (We implemented this because we received lots of feedback that our application could be more explanatory)
- Gallery customization beyond positioning/scaling/rotating images via image cropping and depth ordering (We decided to implement this to give users more creative freedom over their galleries)
#### Dropped Stretch Goals:
- Implement an engagement-based algorithm for mapping images in galleries. This requires keeping track of stats like number of favourites, clicks, and so on. (This feature is already widely implemented across various image sharing platforms, and we instead wish to focus on features that make our app unique.)
- Users can report images/galleries they find offensive. (This feature is also very common in many platforms, and not a very novel idea to add)
- import images from other image sharing websites (may lead to legal trouble, hard to maintain across multiple websites, and doesn’t add any interesting use cases for our application)
- Lazy loading for gallery map interface for improved performance. (We wanted to focus on adding new features that could help improve the usability of our app and deemed it less important to build a custom object management system for our gallery map interface on top of the existing on-demand loading in react/three-fiber.
### Non-trivial elements:
- Custom image-positioning algorithms that use machine learning (by image similarity, image-mapped clustering). In order to seamlessly integrate machine learning into our gallery map, we built our own machine learning algorithm that is accessed via our Django backend using REST API. 
- Machine Learning model created and customized to automatically generate title/description/tags for images.
- Gallery map customization and custom image-transforming implemented with Three.js that allows for image cropping (manually or with shapes), scaling, translation, rotation, filtering, and depth ordering.
- Pagination options for querying images, galleries and users
- Filter images by tags and keywords, including within galleries.
- Search for images, galleries, tags, and users (both global and within user’s profile), sort by new, old, number of likes.

### M5 Highlights
Completed planned stretch goals from M4. This includes:
  - filtering images/galleries by image tags
  - collaborative galleries via allowing users to copy other users’s galleries and adding their own images
  - generating image title/description/tags automatically via a local machine learning model
Additional features we added in M5:
- added about page to further explain the features of our application
- allow ability to crop images (with shape (square, circle, star) options)
- Users can now see gallery stats (tags, number of images) along with images included within gallery on the gallery details page
- Added additional warnings and a way to not show the warning again in the edit profile page and on the warning confirmation.
  - Added a warning that tells the user that the image will be set to public and viewable by all visitors on the platform gallery page when they click on the “share to platform gallery” button
  - Added a warning to let the user know that if an image is set to private it will be removed from all public galleries
- add ability to mass select images by holding shift + click or select/deselect all images via ctrl/cmd + A
- add ability to create a private gallery during the initialization of a gallery
- users can now batch add images into a gallery on the user images page
- revamped lighting effects for individual images allowing users to change hue, saturation, brightness, and contrast
- add ability for users to inspect images closer by clicking images in the image details page/pane (supports zooming in, zooming out, and panning)
- add toast messages and spinners to show that the machine learning algorithm is running
- Add tooltips for many buttons
- Small additions and bug fixes to improve the usability of our app, such as to the back button, adding the filename of images when uploading images, and improved image transformation controls in the gallery
Dropped features: 
- Lazy loading for improved performance in the gallery map interface: as noted above, we wanted to focus on making our app more usable by introducing other features.


## Milestone 4 - Beta release
### Standard Goals
All the following minimum and standard goals have been completed:
- Users can upload photos and save them to the database
- Display all of a user’s photos on their profile page
- Users can create galleries and add images to each gallery
- Users can login/register
- Users can delete photos/galleries they uploaded
- Users can add or edit the title/description/tags to each image
- Users can edit the position/size/rotation of images within their personal gallery in addition to the gallery’s name/description
- Using machine learning to initialize the placement of images in the galleries into thematic groups
- Gallery interface map, which allows for panning and zooming in/out, functioning much like Google Maps’ map interface
- Users can set their uploaded images/galleries private or public. Users should not be able to add private images to public galleries.
- Users can like images/galleries and view their liked images/galleries
- Platform-wide gallery view that displays works from each user (and each user can choose what images get displayed in the global gallery) in a gallery shared by all users on the platform
### Stretch Goals
Stretch goals we originally planned for and have started (in-development):
- Filter images/galleries by image tags/keywords. For images, this can be integrated with the gallery map so that filtering for X tag will display only images of X tag on the map. (Currently in-development. We have the necessary API completed, and mostly require implementing this in the frontend.)
Stretch goals we originally planned for and have yet to start:
- Have the option for image title/description/tags to be generated by an LLM.
- Collaborative galleries that contain works from multiple users
- Lazy loading for gallery map interface for improved performance

Stretch goals that we had not originally planned for, and are completed:
- Advanced multi-category, multi-word query Search Page with engagement based sorting/filtering (number of likes) and profile search integration for users to search their own collection of images and galleries.
- Comments and Likes for Images/Galleries. (We decided to implement this because it was customary for a social image-sharing platform)
- Tutorial (We implemented this because we received lots of feedback that our application could be more explanatory)
- Gallery customization beyond positioning/scaling/rotating images (We decided to implement this to give users more creative freedom over their galleries)

Stretch goals that we plan to drop:
- Implement an engagement-based algorithm for mapping images in galleries. This requires keeping track of stats like number of favourites, clicks, and so on. (This feature is already widely implemented across various image sharing platforms, and we instead wish to focus on features that make our app unique.)
- Users can report images/galleries they find offensive. (This feature is also very common in many platforms, and not a very novel idea to add)
- import images from other image sharing websites (may lead to legal trouble, hard to maintain across multiple websites)

### Non-trivial Elements
- Custom image-positioning algorithms that use machine learning (by image similarity, image-mapped clustering) 
- Gallery map customization and custom image-transforming implemented with Three.js
- Pagination options for querying images, galleries and users
### XSS Security Assessment
An XSS attack (via inserting `<iframe src="javascript:alert(`xss`)">` and `document.createElement('div').innerHTML = "<img src onerror=alert()>`) was attempted on following input points:
- Searching
  - Via search page, all 4 profile page search bars
- Username and Password on Login + Register Page
- Image Title, Description, Tags, and Comments
  - Via the Gallery Map Editor Page, Image Upload Page, and Individual Image Editor Page
- Gallery Name, Description, and Comments via gallery editor page

Alerts were never created, showing that our inputs aren’t reflected.

Zod was also added to the backend to validate inputs for all calls to modify data for extra insurance

Previously, the user’s JWT token would be stored in localStorage, which, according to OWASP, is vulnerable to XSS attacks. We have updated our code to store the JWT token in an httpOnly cookie, which is not vulnerable to XSS attacks (Source: https://owasp.org/www-community/HttpOnly).

Additionally, we have created a refresh token, in addition to our old access token, which better aligns with what industry webapps use for security. This allowed us to decrease the validity time of our old access token to 15 minutes to increase security, while the refresh token is valid for 7 days to ensure that the user is not frequently logged out. The hashed refresh token (not the plain text version) is stored in our database, allowing it to be invalidated and removed when a user logs out.
Both the refresh token and access token are set as httpOnly cookies with “secure” set to “true” (tells browsers to not send cookie over http/unencrypted connections) and “sameSite” set to “strict” (mitigates CRSF attacks).
Sources: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
https://owasp.org/www-community/controls/SecureCookieAttribute

### M4 Highlights
- Privating Images/Galleries
- Gallery/Profile Tutorial: the first time a user visits their profile page/the edit gallery page, a skippable tutorial will be started, highlighting each part of the UI and what they do. Users can also manually start the tour again if they want to by clicking the question mark icon.
- Searching Images/Galleries on Profile Page and within Upload Pane during gallery map editing
- Updated Search: users can now search by tag(s) 
- Date/time added to images, galleries, and users, plus sorting by newest/oldest
- Pagination: pagination and infinite scroll (?) for querying images, galleries and users
- Export Gallery as PNG: users can click on the “take a screenshot” button when visiting a gallery map to download their current view of the gallery map as a PNG
- Updated Platform Gallery: now updates platform gallery images and their positions in the platform gallery every 10 minutes by running the similarity-grouping ML algorithm
- Image Effects: individual image effects, such as image lighting and z-index, can now be edited in the Image Effects pane in the gallery map
- Updated image scaling: added more options for scaling images within gallery maps, such as pressing and holding shift to keep image aspect ratio while scaling
- Authorization middleware for API routes
- Comments: users now have the ability to delete their own comments
- Authorization: added a refresh token, store both the refresh token and access token (JWT tokens) in httpOnly cookie to prevent XSS attacks

Our bug list can be found on GitHub Issues: https://github.students.cs.ubc.ca/CPSC455-2025S/team03/issues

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
- Option 2: can also open another terminal and run tests within the project folder:
```sh
cd backend
npm test
```
- To view test result, navigate to `http://localhost:5001/api/test/mochawesome.html`

Tests can be found at: https://github.students.cs.ubc.ca/CPSC455-2025S/team03/tree/Milestone3/backend/test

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


