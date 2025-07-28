import app from '../app.js';
import chai from 'chai';
import request from 'supertest';
import { makeSuite } from './setupTests.js';
import { Image } from '../schemas/image.js';
import { User, UserPassword } from '../schemas/user.js';
import { Gallery } from '../schemas/gallery.js';
import mongoose from 'mongoose';
import { resetDatabase, resetDatabaseNoSeed } from './testUtils.js';

const expect = chai.expect;

makeSuite('Test Images', function () {
    describe("Upload", () => {
        let id;
        let user;
        let payload;
        let sentPayload;
        let agent

        beforeEach(async () => {
            await resetDatabase()

            agent = request.agent(app)

            const loginResponse = await agent
                .post('/api/auth/login')
                .send({ username: "username1", password: 'user1password' });
            user = loginResponse.body.user
            id = user._id
            expect(loginResponse.status).to.equal(200);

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
        it("Valid user upload", async () => {
            let response = await agent
                .post(`/api/images/upload`)
                .field('title', 'Test Image')
                .field('description', 'test description')
                .field('tags', 'test,upload')
                .field('width', '800')
                .field('height', '600')
                .field('visibility', 'Private')
                .attach('image', Buffer.from("image"), "image.jpg")
                .expect(200);

            const imageId = response.body._id
            payload = {
                _id: imageId,
                comments: [],
                description: "test description",
                imageUrl: "image.jpg",
                inPlatformGallery: false,
                tags: ["test", "upload"],
                title: "Test Image",
                userLikes: [],
                height: 600,
                width: 800,
                visibility: "Private",
                "__v": 0
            }
            expect(response.body).to.deep.include(payload);

            // check if uploaded image is in both image and user
            response = await agent.get(`/api/images/${imageId}`)
            expect(response.status).to.equal(200);
            expect(response.body).to.deep.include(payload);

            // check if image is added to all images page
            response = await agent.get(`/api/users/${user._id}/images`)
            expect(response.status).to.equal(200);
            expect(response.body).to.be.an('array').and.have.lengthOf(7);

            // check if newly generated image denies public access via setting to private
            await agent.post('/api/auth/logout')
            response = await agent.get(`/api/images/${imageId}`)
            expect(response.status).to.equal(404)
            expect(response.body).to.have.property('message').and.include(`Cannot view private unowned images`);
        });

        it("nonexistent user upload", async function () {
            await agent.post('/api/auth/logout')
            const response = await agent.post(`/api/images/upload`).send(payload);
            expect(response.status).to.equal(401);
            expect(response.body).to.have.property('message').and.include(`No token provided`);
        });

        it("invalid user id upload", async function () {
            await agent.post('/api/auth/logout')
            const response = await agent
                .post(`/api/images/upload`)
                .send(payload)
                .set("Cookie", "accessToken=Bearer 123456789012345678901234")

            expect(response.status).to.equal(401);
            expect(response.body).to.have.property('message').and.include(`Invalid or expired token`);
        });

        it("upload request missing image fields", async function () {
            sentPayload = {
                ...payload,
                tags: "test,upload",
                height: "800",
                width: "600"
            };
            const response = await agent.post(`/api/images/upload`).send(sentPayload)
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message').and.include('Missing required fields');
        });

        it("upload request with incorrect format for fields", async function () {
            const response = await agent.post(`/api/images/upload`).send(payload)
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.include(`"tags"`);
            expect(response.body.message).to.include(`"width"`);
            expect(response.body.message).to.include(`"height"`);
        });
    })

    describe("Get all images", () => {
        before(async () => {
            await resetDatabase()
        })

        it("should get all the public images", async () => {
            const response = await request(app).get("/api/images")
            expect(response.status).to.equal(200)
            expect(response.body).to.be.an("array").and.have.lengthOf(9);
        })
    })

    describe("Get image details", () => {
        let testUserId
        let testImageId
        let imagePayload
        let userPayload

        before(async () => {
            await resetDatabase()
            userPayload = {
                username: "test_user",
                image: "/default.jpg",
                bio: "just testing"
            }
            const user = await User.create(userPayload)
            testUserId = user._id

            imagePayload = {
                posterId: user._id,
                imageUrl: "/default.jpg",
                title: "test image",
                description: "just a test description",
                tags: ["tag1", "tag2"],
                comments: [],
                userLikes: [],
                width: 100,
                height: 100,
                inPlatformGallery: false
            }

            const image = await Image.create(imagePayload)
            testImageId = image._id
        })

        it("should get an image by id", async () => {
            const response = await request(app).get(`/api/images/${testImageId}`)
            expect(response.status).to.equal(200)
            expect(response.body).to.be.an("object")
            const { posterId, ...imagePayloadPartial } = imagePayload
            expect(response.body).to.deep.include(imagePayloadPartial)
            expect(response.body).to.have.property("posterId").and.be.an("object")
            expect(response.body.posterId).to.have.property("_id").and.include(posterId.toString())
            expect(response.body.posterId).to.deep.include({
                _id: testUserId.toString(),
                ...userPayload
            })
        })

        it("should reject invalid image id", async () => {
            const response = await request(app).get(`/api/images/invalidID`)
            expect(response.status).to.equal(404)
            expect(response.body.message).to.include(`Invalid image id: invalidID`)
        })

        it("should reject nonexistent image id", async () => {
            // https://stackoverflow.com/a/17899751
            const nonexistentImageId = new mongoose.Types.ObjectId()
            const response = await request(app).get(`/api/images/${nonexistentImageId}`)
            expect(response.status).to.equal(404)
            expect(response.body.message).to.include(`Cannot find image with id: ${nonexistentImageId}`)
        })
    })

    describe("Update image", () => {
        let testUserId
        let testImageId
        let imagePayload
        let userPayload
        let updatePayload = {
            title: "Updated Title",
            description: "Updated description",
            tags: ["updated"],
            toggleLike: true,
            togglePlatformGallery: true
        }
        let agent

        beforeEach(async () => {
            await resetDatabaseNoSeed()

            agent = request.agent(app)

            const registerResponse = await agent
                .post(`/api/auth/register`)
                .send({ username: "user1000", password: "user1password" });

            userPayload = registerResponse.body.user
            testUserId = userPayload._id

            const loginResponse = await agent
                .post('/api/auth/login')
                .send({ username: userPayload.username, password: 'user1password' });
            expect(loginResponse.status).to.equal(200);

            imagePayload = {
                posterId: userPayload._id,
                imageUrl: "/default.jpg",
                title: "test image",
                description: "just a test description",
                tags: ["tag1", "tag2"],
                comments: [],
                userLikes: [],
                width: 100,
                height: 100,
                inPlatformGallery: false
            }

            const image = await Image.create(imagePayload)
            testImageId = image._id
        })

        it("should update image details", async () => {
            const response = await agent.patch(`/api/images/${testImageId}`).send(updatePayload)
            expect(response.status).to.equal(200)
            expect(response.body).to.deep.include({ title: "Updated Title", description: "Updated description" })
            expect(response.body).to.have.property("tags").to.deep.equal(["updated"])
            expect(response.body).to.have.property("userLikes").to.include(testUserId.toString())
            expect(response.body).to.have.property("inPlatformGallery").to.be.true
        })

        it("should update image details", async () => {
            const response = await agent.patch(`/api/images/${testImageId}`).send(updatePayload)
            expect(response.status).to.equal(200)
            expect(response.body).to.deep.include({ title: "Updated Title", description: "Updated description" })
            expect(response.body).to.have.property("tags").to.deep.equal(["updated"])
            expect(response.body).to.have.property("userLikes").to.include(testUserId.toString())
            expect(response.body).to.have.property("inPlatformGallery").to.be.true
        })

        it("should toggle like", async () => {
            const likePayload = { toggleLike: true }
            const response = await agent.patch(`/api/images/${testImageId}`).send(likePayload)
            expect(response.body.userLikes).to.include(testUserId.toString())
            const response2 = await agent.patch(`/api/images/${testImageId}`).send(likePayload)
            expect(response2.body.userLikes).to.not.include(testUserId.toString())
        })

        it("should toggle in platform gallery", async () => {
            const platformPayload = { togglePlatformGallery: true }
            const response = await agent.patch(`/api/images/${testImageId}`).send(platformPayload)
            expect(response.body).to.have.property("inPlatformGallery").to.be.true
            const response2 = await agent.patch(`/api/images/${testImageId}`).send(platformPayload)
            expect(response2.body).to.have.property("inPlatformGallery").to.be.false
        })

        it("should reject invalid image id", async () => {
            const response = await agent.patch(`/api/images/invalidID`).send(updatePayload)
            expect(response.status).to.equal(404)
            expect(response.body.message).to.include(`Invalid id`)
        })

        it("should reject nonexistent image id", async () => {
            const nonexistentImageId = new mongoose.Types.ObjectId()
            const response = await agent.patch(`/api/images/${nonexistentImageId}`).send(updatePayload)
            expect(response.status).to.equal(404)
            expect(response.body.message).to.include(`Cannot find image with id: ${nonexistentImageId}`)
        })

        it("should reject non-owner update request", async () => {
            const otherUser = await User.create({
                username: "other_test_user",
                image: "/default.jpg",
                bio: "just testing"
            })
            const otherImage = await Image.create({
                posterId: otherUser._id,
                imageUrl: "/default.jpg",
                title: "test image",
                description: "just a test description",
                tags: ["tag1", "tag2"],
                comments: [],
                userLikes: [],
                width: 100,
                height: 100,
                inPlatformGallery: false
            })
            const response = await agent.patch(`/api/images/${otherImage._id}`).send(updatePayload)
            expect(response.status).to.equal(403)
            expect(response.body.message).to.include(`You cannot update image with id: ${otherImage._id} because you are not the owner of this image.`)
        })

        it("should accept non-owner like request", async () => {
            const otherUser = await User.create({
                username: "other_test_user",
                image: "/default.jpg",
                bio: "just testing"
            })
            const otherImage = await Image.create({
                posterId: otherUser._id,
                imageUrl: "/default.jpg",
                title: "test image",
                description: "just a test description",
                tags: ["tag1", "tag2"],
                comments: [],
                userLikes: [],
                width: 100,
                height: 100,
                inPlatformGallery: false
            })
            const response = await agent.patch(`/api/images/${otherImage._id}`).send({ toggleLike: true })
            expect(response.status).to.equal(200)
            expect(response.body.userLikes).to.include(testUserId.toString())
        })
    })

    describe("Delete image", () => {
        let testUserId
        let testImageId
        let imagePayload
        let userPayload
        let agent

        beforeEach(async () => {
            await resetDatabaseNoSeed()

            agent = request.agent(app)

            const registerResponse = await agent
                .post(`/api/auth/register`)
                .send({ username: "user1000", password: "user1password" });

            userPayload = registerResponse.body.user
            testUserId = userPayload._id

            const loginResponse = await agent
                .post('/api/auth/login')
                .send({ username: userPayload.username, password: 'user1password' });
            expect(loginResponse.status).to.equal(200);

            imagePayload = {
                posterId: userPayload._id,
                imageUrl: "/default.jpg",
                title: "test image",
                description: "just a test description",
                tags: ["tag1", "tag2"],
                comments: [],
                userLikes: [],
                width: 100,
                height: 100,
                inPlatformGallery: false
            }

            const image = await Image.create(imagePayload)
            testImageId = image._id
        })

        it("should delete an existing image", async () => {
            const response = await agent.delete(`/api/images/${testImageId}`)
            expect(response.status).to.equal(200)
            const deletedImage = await Image.findById(testImageId)
            expect(deletedImage).to.be.null
        })

        it("should delete images in galleries", async () => {
            const galleryPayload = {
                name: "My New Test Gallery",
                imageUrl: "/test.jpg",
                posterId: testUserId,
                images: [{
                    imageId: testImageId,
                    rotation: 100,
                    positionX: 100,
                    positionY: 100,
                    width: 100,
                    height: 100
                }]
            }
            const gallery1 = await Gallery.create(galleryPayload)
            const gallery2 = await Gallery.create(galleryPayload)
            const response = await agent.delete(`/api/images/${testImageId}`)
            expect(response.status).to.equal(200)
            const updatedGallery1 = await Gallery.findById(gallery1._id)
            const updatedGallery2 = await Gallery.findById(gallery2._id)
            expect(updatedGallery1.images).to.not.deep.include({ imageId: testImageId })
            expect(updatedGallery2.images).to.not.deep.include({ imageId: testImageId })
        })

        it("should not delete an invalid image", async () => {
            const response = await agent.delete(`/api/images/invalidId`)
            expect(response.status).to.equal(404)
            expect(response.body.message).to.include(`Invalid image id: invalidId`)
        })

        it("should not delete an nonexistent image", async () => {
            const nonexistentImageId = new mongoose.Types.ObjectId()
            const response = await agent.delete(`/api/images/${nonexistentImageId}`)
            expect(response.status).to.equal(404)
            expect(response.body.message).to.include(`Cannot find and delete image with id: ${nonexistentImageId}`)
        })

        it("should not delete an nonexistent image", async () => {
            const nonexistentImageId = new mongoose.Types.ObjectId()
            const response = await agent.delete(`/api/images/${nonexistentImageId}`)
            expect(response.status).to.equal(404)
            expect(response.body.message).to.include(`Cannot find and delete image with id: ${nonexistentImageId}`)
        })

        it("should reject non-owner delete request", async () => {
            const otherUser = await User.create({
                username: "other_test_user",
                image: "/default.jpg",
                bio: "just testing"
            })
            const otherImage = await Image.create({
                posterId: otherUser._id,
                imageUrl: "/default.jpg",
                title: "test image",
                description: "just a test description",
                tags: ["tag1", "tag2"],
                comments: [],
                userLikes: [],
                width: 100,
                height: 100,
                inPlatformGallery: false
            })
            const response = await agent.delete(`/api/images/${otherImage._id}`)
            expect(response.status).to.equal(403)
            expect(response.body.message).to.include(`You cannot delete image with id: ${otherImage._id} because you are not the owner of this image.`)
        })
    })

    describe("Comments", () => {
        let testUserId
        let testImageId
        let imagePayload
        let userPayload
        let commentPayload
        let testUserJwtToken
        let agent

        beforeEach(async () => {
            await resetDatabaseNoSeed()

            agent = request.agent(app)

            const registerResponse = await agent
                .post(`/api/auth/register`)
                .send({ username: "user1000", password: "user1password" });

            userPayload = registerResponse.body.user
            testUserId = userPayload._id

            const loginResponse = await agent
                .post('/api/auth/login')
                .send({ username: userPayload.username, password: 'user1password' });
            expect(loginResponse.status).to.equal(200);

            imagePayload = {
                posterId: userPayload._id,
                imageUrl: "/default.jpg",
                title: "test image",
                description: "just a test description",
                tags: ["tag1", "tag2"],
                comments: [],
                userLikes: [],
                width: 100,
                height: 100,
                inPlatformGallery: false
            }

            const image = await Image.create(imagePayload)
            testImageId = image._id

            commentPayload = {
                comment: "test comment"
            }
        })

        describe("Add comment", () => {
            it("should add a comment on an existing image", async () => {
                const response = await agent.post(`/api/images/${testImageId}/comments`).send(commentPayload)
                expect(response.status).to.equal(201)
                expect(response.body).to.have.property("_id")
                const { bio, ...restUserPayload } = userPayload

                expect(response.body).to.have.property("userId").to.include({
                    _id: testUserId.toString(),
                    username: restUserPayload.username,
                    image: restUserPayload.image,
                })
                expect(response.body).to.have.property("comment").to.equal(commentPayload.comment)
                const image = await Image.findById(testImageId)
                expect(image.comments).to.have.lengthOf(1)
                expect(image.comments[0].comment).to.equal(commentPayload.comment)
            })

            it("should add two comments on an existing image", async () => {
                await agent.post(`/api/images/${testImageId}/comments`).send(commentPayload)
                const response = await agent.post(`/api/images/${testImageId}/comments`).send(commentPayload)
                expect(response.status).to.equal(201)
                const image = await Image.findById(testImageId)
                expect(image.comments).to.have.lengthOf(2)
            })

            it("should reject empty comment", async () => {
                commentPayload.comment = ""
                const response = await agent.post(`/api/images/${testImageId}/comments`).send(commentPayload)
                expect(response.status).to.equal(400)
                expect(response.body).to.have.property('message').and.include("Comment should not be empty.");
            })

            it("should reject invalid image id", async () => {
                const response = await agent.post(`/api/images/invalidID/comments`).send(commentPayload)
                expect(response.status).to.equal(404)
                expect(response.body).to.have.property('message').and.include(`Invalid id`);
            })

            it("should reject nonexistent image id", async () => {
                const nonexistentImageId = new mongoose.Types.ObjectId()
                const response = await agent.post(`/api/images/${nonexistentImageId}/comments`).send(commentPayload)
                expect(response.status).to.equal(404)
                expect(response.body).to.have.property('message').and.include(`Cannot find image with id: ${nonexistentImageId}`);
            })
        })

        describe("Delete comment", () => {
            it("should delete a comment from an existing image", async () => {
                let response = await agent.post(`/api/images/${testImageId}/comments`).send(commentPayload)
                expect(response.status).to.equal(201)
                expect(response.body).to.have.property("_id")
                const commentId = response.body._id
                response = await agent.delete(`/api/images/${testImageId}/comments/${commentId}`)
                expect(response.status).to.equal(204)
                const image = await Image.findById(testImageId)
                expect(image.comments).to.have.lengthOf(0)
            })

            it("should reject invalid image id", async () => {
                const comment = await agent.post(`/api/images/${testImageId}/comments`).send(commentPayload)
                const commentId = comment.body._id
                const response = await agent.delete(`/api/images/invalidID/comments/${commentId}`)
                expect(response.status).to.equal(404)
                expect(response.body).to.have.property('message').and.include(`Invalid id`);
            })

            it("should reject nonexistent image id", async () => {
                const comment = await agent.post(`/api/images/${testImageId}/comments`).send(commentPayload)
                const commentId = comment.body._id
                const nonexistentImageId = new mongoose.Types.ObjectId()
                const response = await agent.delete(`/api/images/${nonexistentImageId}/comments/${commentId}`)
                expect(response.status).to.equal(404)
                expect(response.body).to.have.property('message').and.include(`Cannot find image with id: ${nonexistentImageId}`);
            })

            it("should reject nonexistent comment id", async () => {
                const nonexistentCommentId = new mongoose.Types.ObjectId()
                const response = await agent.delete(`/api/images/${testImageId}/comments/${nonexistentCommentId}`)
                expect(response.status).to.equal(404)
                const image = await Image.findById(testImageId)
                expect(image.comments).to.have.lengthOf(0)
            })

            it("should reject with invalid comment id", async () => {
                const response = await agent.delete(`/api/images/${testImageId}/comments/invalidCommentId`)
                expect(response.status).to.equal(404)
                expect(response.body).to.have.property('message').and.include(`Invalid id`);
            })

            it("should reject non-owner delete request", async () => {
                let response = await agent.post(`/api/images/${testImageId}/comments`).send(commentPayload)
                expect(response.status).to.equal(201)
                expect(response.body).to.have.property("_id")
                const commentId = response.body._id

                const nonOwnerAgent = request.agent(app)

                const registerResponse = await nonOwnerAgent
                    .post(`/api/auth/register`)
                    .send({ username: "other_test_user", password: "user1password" });

                const nonOwnerUser = registerResponse.body.user

                const loginResponse = await nonOwnerAgent
                    .post('/api/auth/login')
                    .send({ username: nonOwnerUser.username, password: 'user1password' });
                expect(loginResponse.status).to.equal(200);

                response = await nonOwnerAgent.delete(`/api/images/${testImageId}/comments/${commentId}`)
                expect(response.status).to.equal(403)
                expect(response.body.message).to.include(`You cannot delete comment with id: ${commentId} because you are not the owner of this comment.`)
            })
        })
    })
});
