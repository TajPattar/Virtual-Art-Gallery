import mongoose from "mongoose";
import { User } from "./schemas/user.js";
import { Gallery } from "./schemas/gallery.js";
import { Image } from "./schemas/image.js";
import { UserPassword } from "./schemas/user.js";
import db from "./data/mockdb.json" with { type: "json" };

const users = []
const galleries = []
const images = []
const userPasswords = []

export async function seed() {
    const usersPopulated = await User.exists()
    const galleriesPopulated = await Gallery.exists()
    const imagePopulated = await Image.exists()
    const userPasswordsPopulated = await UserPassword.exists()

    // populate db if it doesn't already exist; these should be populated all at once
    if (!usersPopulated && !imagePopulated && !galleriesPopulated && !userPasswordsPopulated) {
        await populateUsers();
        await populateImages();
        await populateGalleries();
        await populateUserPasswords();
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

async function populateUserPasswords() {
    console.log("populating userPasswords");
    await Promise.all(db.userPasswords.map(async (pwData, index) => {
        const user = users[pwData.id - 1];
        if (!user) {
            console.warn(`No user found for password entry at index ${index}`);
            return;
        }

        const userPassword = new UserPassword({
            user: user._id,
            password: pwData.password
        });

        await userPassword.save();
        userPasswords[index] = userPassword;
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

async function createUserPassword(index, userPasswordData) {
    const userPassword = new User(UserPasswordData);
    await userPassword.save();
    userPasswords[index] = userPassword;
}

async function createImage(index, imageData) {
    const imageDataCopy = { ...imageData }
    imageDataCopy.posterId = users[imageData.posterId - 1]
    imageDataCopy.comments = await populateComments(imageData.comments)
    imageDataCopy.userLikes = await populateLikes(imageData.userLikes)
    const image = new Image(imageDataCopy)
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
    const galleryDataCopy = { ...galleryData }
    galleryDataCopy.comments = await populateComments(galleryData.comments)
    galleryDataCopy.posterId = users[galleryData.posterId - 1]
    galleryDataCopy.images = await Promise.all(galleryData.images.map(async image => ({
        ...image, imageId: images[image.id - 1]
    })))

    galleryDataCopy.userLikes = await populateLikes(galleryData.userLikes)
    const gallery = new Gallery({ ...galleryDataCopy, imageUrl: galleryData.image }) // small naming inconsistency

    // special case: this is the platform gallery
    if (index === 0) {
        // TODO: there's probably a better way than hardcoding this
        gallery._id = new mongoose.mongo.ObjectId(process.env.PLATFORM_GALLERY_ID);
    }

    await gallery.save();
    galleries[index] = gallery
}