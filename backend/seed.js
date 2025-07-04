import { User } from "./schemas/user.js";
import { Gallery } from "./schemas/gallery.js";
import { Image } from "./schemas/image.js";
import db from "./data/mockdb.json" with { type: "json" };

const users = []
const galleries = []
const images = []

export async function seed() {
    const usersPopulated = await User.exists()
    const galleriesPopulated = await Gallery.exists()
    const imagePopulated = await Image.exists()

    // populate db if it doesn't already exist; these should be populated all at once
    if (!usersPopulated && !imagePopulated && !galleriesPopulated) {
        await populateUsers();
        await populateImages();
        await populateGalleries();
        console.log("Finished seeding.")
    } else {
        console.log("Tables already exist, no seeding needs to be done.")
    }
}

async function populateUsers() {
    console.log("populating users")
    await Promise.all(db.users.map(async (user, index) => {
        await createUser(index, user)
    })); 
}

async function populateImages() {
    console.log("populating images")
    await Promise.all(db.images.map(async (image, index) => {
        await createImage(index, image)
    })); 
}

async function populateGalleries() {
    console.log("populating galleries")
    await Promise.all(db.galleries.map(async (gallery, index) => {
        await createGallery(index, gallery)
    })); 
}

async function createUser(index, userData) {
    const user = new User(userData);
    await user.save();
    users[index] = user;
}

async function createImage(index, imageData) {
    imageData.posterId = users[imageData.posterId - 1]
    imageData.comments = await populateComments(imageData.comments)
    imageData.userLikes = await populateLikes(imageData.userLikes)
    const image = new Image(imageData)
    await image.save();
    images[index] = image
}

async function populateComments(comments) {
    return await Promise.all(comments.map(async comment => ({
        userId: users[comment.userId - 1],
        comment: comment.comment
    })))
}

async function populateLikes(likes) {
    return await Promise.all(likes.map(async user => (
        users[user - 1]
    )))
}

async function createGallery(index, galleryData) {
    galleryData.comments = await populateComments(galleryData.comments)
    galleryData.posterId = users[galleryData.posterId - 1]
    galleryData.images = await Promise.all(galleryData.images.map(async image => ({
        ...image, imageId: images[image.id - 1]
    })))
    galleryData.userLikes = await populateLikes(galleryData.userLikes)
    const gallery = new Gallery({...galleryData, imageUrl: galleryData.image}) // small naming inconsistency
    await gallery.save();
    galleries[index] = gallery
}