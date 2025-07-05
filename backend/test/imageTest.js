import app from '../app.js';
import chai from 'chai';
import request from 'supertest';
import { makeSuite } from './setupTests.js';
import { Image } from '../schemas/image.js';
import { User } from '../schemas/user.js';
import { Gallery } from '../schemas/gallery.js';
import { seed } from '../seed.js';
import mongoose from 'mongoose';
import sinon from 'sinon';

const expect = chai.expect;

makeSuite('Test Images', function () {
    describe("Upload", () => {
        let id; 
        let user;
        let payload;

        before(async () => {
            // get id via getting all users for now
            // TODO: use search to get id's
            const res = await request(app).get(`/api/users/`);
            expect(res.status).to.equal(200);

            user = res.body.find(user => user.username === 'username1');
            expect(user).to.exist;
            id = user._id;
            console.log(id);
            payload = {
                posterId: id,
                title: 'Test Image',
                description: 'test description',
                tags: ['test', 'upload'],
                width: 800,
                height: 600
            };
        });

        // test uploading images
        it("Valid user upload", async function () {

            sinon.stub().callsFake(async function () {
                this.image = Buffer.from('image');
                this.posterId = id;
                this.title = 'Test Image';
                this.description = 'test description';
                this.tags = ['test', 'upload'];
                this.width = 800;
                this.height = 600;
                return this;
            });

            let response = await request(app)
                .post(`/api/images/upload`)
                .set('Content-Type', 'multipart/form-data')
                .attach('image', Buffer.from('image'))
                .field('posterId', id)
                .field('title', 'Test Image')
                .field('description', 'test description')
                .field('tags', ["test", "upload"])
                .field('width', 800)
                .field('height', 600)
                .expect(200);
            const imageId = response.body._id
            payload = {
                _id: imageId,
                comments: [],
                description: "test description",
                imageUrl: response.body.imageUrl,
                inPlatformGallery: false,
                posterId: user,
                tags: ["test", "upload"],
                title: "Test Image",
                userLikes: [],
                height: 600,
                width: 800,
                "__v": 0
            }
            expect(response.body).to.deep.equal(payload);

            // check if uploaded image is in both image and user
            response = await request(app).get(`/api/images/${imageId}`)
            expect(response.status).to.equal(200);
            expect(response.body).to.deep.equal(payload);

            response = await request(app).get(`/api/users/${user._id}/images`)
            expect(response.status).to.equal(200);
            expect(response.body).to.be.an('array').and.have.lengthOf(6);
        });

        // it("nonexistent user upload", async function () {
        //     payload.posterId = "123456789012345678901234";
        //     const response = await request(app).post(`/api/images/upload`).send(payload);
        //     expect(response.status).to.equal(404);
        //     expect(response.body).to.have.property('message').and.include(`User not found.`);
        // });

        // it("invalid user id upload", async function () {
        //     payload.posterId = "who";
        //     const response = await request(app).post(`/api/images/upload`).send(payload);
        //     expect(response.status).to.equal(404);
        //     expect(response.body).to.have.property('message').and.include(`Invalid user id`);
        // });

        // it("upload request missing fields", async function () {
        //     payload.posterId = null;
        //     const response = await request(app).post(`/api/images/upload`).send(payload);
        //     expect(response.status).to.equal(400);
        //     expect(response.body).to.have.property('message').and.include('Missing required fields');
        // });
    })

    // describe("Get all images", () => {
    //     before(async () => {
    //         await resetDatabase()
    //     })

    //     it("should get all the images", async () => {
    //         const response = await request(app).get("/api/images")
    //         expect(response.status).to.equal(200)
    //         expect(response.body).to.be.an("array").and.have.lengthOf(9);
    //     })
    // })

    // describe("Get image details", () => {
    //     let testUserId
    //     let testImageId
    //     let imagePayload
    //     let userPayload

    //     before(async () => {
    //         await resetDatabase()
    //         userPayload = {
    //             username: "test user",
    //             image: "/default.jpg",
    //             bio: "just testing"
    //         }
    //         const user = await User.create(userPayload)
    //         testUserId = user._id

    //         imagePayload = {
    //             posterId: user._id,
    //             imageUrl: "/default.jpg",
    //             title: "test image",
    //             description: "just a test description",
    //             tags: ["tag1", "tag2"],
    //             comments: [],
    //             userLikes: [],
    //             width: 100,
    //             height: 100,
    //             inPlatformGallery: false
    //         }

    //         const image = await Image.create(imagePayload)
    //         testImageId = image._id
    //     })

    //     it("should get an image by id", async () => {
    //         const response = await request(app).get(`/api/images/${testImageId}`)
    //         expect(response.status).to.equal(200)
    //         expect(response.body).to.be.an("object")
    //         const { posterId, ...imagePayloadPartial } = imagePayload
    //         expect(response.body).to.deep.include(imagePayloadPartial)
    //         expect(response.body).to.have.property("posterId").and.be.an("object")
    //         expect(response.body.posterId).to.have.property("_id").and.include(posterId.toString())
    //         expect(response.body.posterId).to.deep.include({
    //             _id: testUserId.toString(),
    //             ...userPayload
    //         })
    //     })

    //     it("should reject invalid image id", async () => {
    //         const response = await request(app).get(`/api/images/invalidID`)
    //         expect(response.status).to.equal(404)
    //         expect(response.body.message).to.include(`Invalid image id: invalidID`)
    //     })

    //     it("should reject nonexistent image id", async () => {
    //         // https://stackoverflow.com/a/17899751
    //         const nonexistentImageId = new mongoose.Types.ObjectId()
    //         const response = await request(app).get(`/api/images/${nonexistentImageId}`)
    //         expect(response.status).to.equal(404)
    //         expect(response.body.message).to.include(`Cannot find image with id: ${nonexistentImageId}`)
    //     })
    // })

    // describe("Update image", () => {
    //     let testUserId
    //     let testImageId
    //     let imagePayload
    //     let userPayload
    //     let updatePayload = {
    //         title: "Updated Title",
    //         description: "Updated description",
    //         tags: ["updated"],
    //         userId: null,
    //         toggleLike: true,
    //         togglePlatformGallery: true
    //     }

    //     beforeEach(async () => {
    //         await resetDatabaseNoSeed()
    //         userPayload = {
    //             username: "test user",
    //             image: "/default.jpg",
    //             bio: "just testing"
    //         }
    //         const user = await User.create(userPayload)
    //         testUserId = user._id

    //         imagePayload = {
    //             posterId: user._id,
    //             imageUrl: "/default.jpg",
    //             title: "test image",
    //             description: "just a test description",
    //             tags: ["tag1", "tag2"],
    //             comments: [],
    //             userLikes: [],
    //             width: 100,
    //             height: 100,
    //             inPlatformGallery: false
    //         }

    //         const image = await Image.create(imagePayload)
    //         testImageId = image._id
    //     })

    //     it("should update image details", async () => {
    //         updatePayload.userId = testUserId
    //         const response = await request(app).patch(`/api/images/${testImageId}`).send(updatePayload)
    //         expect(response.status).to.equal(200)
    //         expect(response.body).to.deep.include({ title: "Updated Title", description: "Updated description" })
    //         expect(response.body).to.have.property("tags").to.deep.equal(["updated"])
    //         expect(response.body).to.have.property("userLikes").to.include(testUserId.toString())
    //         expect(response.body).to.have.property("inPlatformGallery").to.be.true
    //     })

    //     it("should update image details", async () => {
    //         updatePayload.userId = testUserId
    //         const response = await request(app).patch(`/api/images/${testImageId}`).send(updatePayload)
    //         expect(response.status).to.equal(200)
    //         expect(response.body).to.deep.include({ title: "Updated Title", description: "Updated description" })
    //         expect(response.body).to.have.property("tags").to.deep.equal(["updated"])
    //         expect(response.body).to.have.property("userLikes").to.include(testUserId.toString())
    //         expect(response.body).to.have.property("inPlatformGallery").to.be.true
    //     })

    //     it("should toggle like", async () => {
    //         updatePayload.userId = testUserId
    //         const likePayload = { userId: testUserId, toggleLike: true }
    //         const response = await request(app).patch(`/api/images/${testImageId}`).send(likePayload)
    //         expect(response.body.userLikes).to.include(testUserId.toString())
    //         const response2 = await request(app).patch(`/api/images/${testImageId}`).send(likePayload)
    //         expect(response2.body.userLikes).to.not.include(testUserId.toString())
    //     })

    //     it("should toggle in platform gallery", async () => {
    //         updatePayload.userId = testUserId
    //         const platformPayload = { userId: testUserId, togglePlatformGallery: true }
    //         const response = await request(app).patch(`/api/images/${testImageId}`).send(platformPayload)
    //         expect(response.body).to.have.property("inPlatformGallery").to.be.true
    //         const response2 = await request(app).patch(`/api/images/${testImageId}`).send(platformPayload)
    //         expect(response2.body).to.have.property("inPlatformGallery").to.be.false
    //     })

    //     it("should reject invalid image id", async () => {
    //         updatePayload.userId = testUserId
    //         const response = await request(app).patch(`/api/images/invalidID`).send(updatePayload)
    //         expect(response.status).to.equal(404)
    //         expect(response.body.message).to.include(`Invalid id`)
    //     })

    //     it("should reject nonexistent image id", async () => {
    //         updatePayload.userId = testUserId
    //         const nonexistentImageId = new mongoose.Types.ObjectId()
    //         const response = await request(app).patch(`/api/images/${nonexistentImageId}`).send(updatePayload)
    //         expect(response.status).to.equal(404)
    //         expect(response.body.message).to.include(`Cannot find image with id: ${nonexistentImageId}`)
    //     })

    //     it("should reject invalid user id", async () => {
    //         updatePayload.userId = "invalid user id"
    //         const response = await request(app).patch(`/api/images/${testImageId}`).send(updatePayload)
    //         expect(response.status).to.equal(404)
    //         expect(response.body.message).to.include(`Invalid id`)
    //     })

    //     it("should reject nonexistent user id", async () => {
    //         updatePayload.userId = (new mongoose.Types.ObjectId()).toString()
    //         const response = await request(app).patch(`/api/images/${testImageId}`).send(updatePayload)
    //         expect(response.status).to.equal(404)
    //         expect(response.body.message).to.include(`Cannot find user with id: ${updatePayload.userId}`)
    //     })
    // })

    // describe("Delete image", () => {
    //     let testUserId
    //     let testImageId
    //     let imagePayload
    //     let userPayload

    //     beforeEach(async () => {
    //         await resetDatabaseNoSeed()
    //         userPayload = {
    //             username: "test user",
    //             image: "/default.jpg",
    //             bio: "just testing"
    //         }
    //         const user = await User.create(userPayload)
    //         testUserId = user._id

    //         imagePayload = {
    //             posterId: user._id,
    //             imageUrl: "/default.jpg",
    //             title: "test image",
    //             description: "just a test description",
    //             tags: ["tag1", "tag2"],
    //             comments: [],
    //             userLikes: [],
    //             width: 100,
    //             height: 100,
    //             inPlatformGallery: false
    //         }

    //         const image = await Image.create(imagePayload)
    //         testImageId = image._id
    //     })

    //     it("should delete an existing image", async () => {
    //         const response = await request(app).delete(`/api/images/${testImageId}`)
    //         expect(response.status).to.equal(204)
    //         const deletedImage = await Image.findById(testImageId)
    //         expect(deletedImage).to.be.null
    //     })

    //     it("should delete images in galleries", async () => {
    //         const galleryPayload = {
    //             name: "My New Test Gallery",
    //             imageUrl: "/test.jpg",
    //             posterId: testUserId,
    //             images: [{
    //                 imageId: testImageId,
    //                 rotation: 100,
    //                 positionX: 100,
    //                 positionY: 100,
    //                 width: 100,
    //                 height: 100
    //             }]
    //         }
    //         const gallery1 = await Gallery.create(galleryPayload)
    //         const gallery2 = await Gallery.create(galleryPayload)
    //         const response = await request(app).delete(`/api/images/${testImageId}`)
    //         expect(response.status).to.equal(204)
    //         expect(gallery1.images).to.not.deep.include({ imageId: testImageId })
    //         expect(gallery2.images).to.not.deep.include({ imageId: testImageId })
    //     })

    //     it("should not delete an invalid image", async () => {
    //         const response = await request(app).delete(`/api/images/invalidId`)
    //         expect(response.status).to.equal(404)
    //         expect(response.body.message).to.include(`Invalid image id: invalidId`)
    //     })

    //     it("should not delete an nonexistent image", async () => {
    //         const nonexistentImageId = new mongoose.Types.ObjectId()
    //         const response = await request(app).delete(`/api/images/${nonexistentImageId}`)
    //         expect(response.status).to.equal(404)
    //         expect(response.body.message).to.include(`Cannot find and delete image with id: ${nonexistentImageId}`)
    //     })

    //     it("should not delete an nonexistent image", async () => {
    //         const nonexistentImageId = new mongoose.Types.ObjectId()
    //         const response = await request(app).delete(`/api/images/${nonexistentImageId}`)
    //         expect(response.status).to.equal(404)
    //         expect(response.body.message).to.include(`Cannot find and delete image with id: ${nonexistentImageId}`)
    //     })
    // })

    // describe("Comments", () => {
    //     let testUserId
    //     let testImageId
    //     let imagePayload
    //     let userPayload
    //     let commentPayload

    //     beforeEach(async () => {
    //         await resetDatabaseNoSeed()
    //         userPayload = {
    //             username: "test user",
    //             image: "/default.jpg",
    //             bio: "just testing"
    //         }
    //         const user = await User.create(userPayload)
    //         testUserId = user._id

    //         imagePayload = {
    //             posterId: user._id,
    //             imageUrl: "/default.jpg",
    //             title: "test image",
    //             description: "just a test description",
    //             tags: ["tag1", "tag2"],
    //             comments: [],
    //             userLikes: [],
    //             width: 100,
    //             height: 100,
    //             inPlatformGallery: false
    //         }

    //         const image = await Image.create(imagePayload)
    //         testImageId = image._id

    //         commentPayload = {
    //             userId: testUserId.toString(),
    //             comment: "test comment"
    //         }
    //     })

    //     describe("Add comment", () => {
    //         it("should add a comment on an existing image", async () => {
    //             const response = await request(app).post(`/api/images/${testImageId}/comments`).send(commentPayload)
    //             expect(response.status).to.equal(201)
    //             expect(response.body).to.have.property("_id")
    //             const { bio, ...restUserPayload } = userPayload
    //             expect(response.body).to.have.property("userId").to.deep.equal({
    //                 _id: testUserId.toString(),
    //                 ...restUserPayload
    //             })
    //             expect(response.body).to.have.property("comment").to.equal(commentPayload.comment)
    //             const image = await Image.findById(testImageId)
    //             expect(image.comments).to.have.lengthOf(1)
    //             expect(image.comments[0].comment).to.equal(commentPayload.comment)
    //         })

    //         it("should add two comments on an existing image", async () => {
    //             await request(app).post(`/api/images/${testImageId}/comments`).send(commentPayload)
    //             const response = await request(app).post(`/api/images/${testImageId}/comments`).send(commentPayload)
    //             expect(response.status).to.equal(201)
    //             const image = await Image.findById(testImageId)
    //             expect(image.comments).to.have.lengthOf(2)
    //         })

    //         it("should reject empty comment", async () => {
    //             commentPayload.comment = ""
    //             const response = await request(app).post(`/api/images/${testImageId}/comments`).send(commentPayload)
    //             expect(response.status).to.equal(400)
    //             expect(response.body).to.have.property('message').and.include("userId and comment are all required.");
    //         })

    //         it("should reject invalid user id", async () => {
    //             commentPayload.userId = "invalid id"
    //             const response = await request(app).post(`/api/images/${testImageId}/comments`).send(commentPayload)
    //             expect(response.status).to.equal(404)
    //             expect(response.body).to.have.property('message').and.include("Invalid id");
    //         })

    //         it("should reject nonexistent user id", async () => {
    //             const nonexistentUserId = new mongoose.Types.ObjectId()
    //             commentPayload.userId = nonexistentUserId
    //             const response = await request(app).post(`/api/images/${testImageId}/comments`).send(commentPayload)
    //             expect(response.status).to.equal(404)
    //             expect(response.body).to.have.property('message').and.include(`Cannot find user with id: ${nonexistentUserId}`);
    //         })

    //         it("should reject invalid image id", async () => {
    //             const response = await request(app).post(`/api/images/invalidID/comments`).send(commentPayload)
    //             expect(response.status).to.equal(404)
    //             expect(response.body).to.have.property('message').and.include(`Invalid id`);
    //         })

    //         it("should reject nonexistent image id", async () => {
    //             const nonexistentImageId = new mongoose.Types.ObjectId()
    //             const response = await request(app).post(`/api/images/${nonexistentImageId}/comments`).send(commentPayload)
    //             expect(response.status).to.equal(404)
    //             expect(response.body).to.have.property('message').and.include(`Cannot find image with id: ${nonexistentImageId}`);
    //         })
    //     })

    //     describe("Delete comment", () => {
    //         // TODO: we should not include userId in the body of delete, this is placeholder for auth

    //         it("should delete a comment from an existing image", async () => {
    //             let response = await request(app).post(`/api/images/${testImageId}/comments`).send(commentPayload)
    //             expect(response.status).to.equal(201)
    //             expect(response.body).to.have.property("_id")
    //             const commentId = response.body._id
    //             response = await request(app).delete(`/api/images/${testImageId}/comments/${commentId}`).send({ userId: testUserId })
    //             expect(response.status).to.equal(204)
    //             const image = await Image.findById(testImageId)
    //             expect(image.comments).to.have.lengthOf(0)
    //         })

    //         it("should reject invalid image id", async () => {
    //             const comment = await request(app).post(`/api/images/${testImageId}/comments`).send(commentPayload)
    //             const commentId = comment.body._id
    //             const response = await request(app).delete(`/api/images/invalidID/comments/${commentId}`).send({ userId: testUserId })
    //             expect(response.status).to.equal(404)
    //             expect(response.body).to.have.property('message').and.include(`Invalid id`);
    //         })

    //         it("should reject nonexistent image id", async () => {
    //             const comment = await request(app).post(`/api/images/${testImageId}/comments`).send(commentPayload)
    //             const commentId = comment.body._id
    //             const nonexistentImageId = new mongoose.Types.ObjectId()
    //             const response = await request(app).delete(`/api/images/${nonexistentImageId}/comments/${commentId}`).send({ userId: testUserId })
    //             expect(response.status).to.equal(404)
    //             expect(response.body).to.have.property('message').and.include(`Cannot find image with id: ${nonexistentImageId}`);
    //         })

    //         it("should do nothing with nonexistent comment id", async () => {
    //             const nonexistentCommentId = new mongoose.Types.ObjectId()
    //             const response = await request(app).delete(`/api/images/${testImageId}/comments/${nonexistentCommentId}`).send({ userId: testUserId })
    //             expect(response.status).to.equal(204)
    //             const image = await Image.findById(testImageId)
    //             expect(image.comments).to.have.lengthOf(0)
    //         })

    //         it("should reject with invalid comment id", async () => {
    //             const response = await request(app).delete(`/api/images/${testImageId}/comments/invalidCommentId`).send({ userId: testUserId })
    //             expect(response.status).to.equal(404)
    //             expect(response.body).to.have.property('message').and.include(`Invalid id`);
    //         })
    //     })
    // })
});

const resetDatabaseNoSeed = async () => {
    await Promise.all([
        User.deleteMany({}),
        Image.deleteMany({}),
        Gallery.deleteMany({})
    ])
}

const resetDatabase = async () => {
    await resetDatabaseNoSeed()
    await seed()
}