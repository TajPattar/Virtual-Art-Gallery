import app from '../app.js';
import chai from 'chai';
import request from 'supertest';
import { makeSuite } from './setupTests.js';
import sinon from 'sinon';
const expect = chai.expect;

makeSuite('Test Galleries', function () {
    let userId;
    let galleryId;
    let nonOwnerUserId;

    before(async () => {
        const userRes = await request(app).get('/api/users/');
        const user1 = userRes.body.find(u => u.username === 'username1');
        userId = user1._id;

        const user2 = userRes.body.find(u => u.username === 'foobar');
        nonOwnerUserId = user2._id;

        const galleryRes = await request(app).get(`/api/users/${userId}/galleries`);
        galleryId = galleryRes.body[0]._id;
    });


    describe('GET /api/galleries', () => {
        it('should retrieve all galleries', async function () {
            const res = await request(app).get('/api/galleries');
            expect(res.status).to.equal(200);
            expect(res.body).to.be.an('array');
            expect(res.body.length).to.be.at.least(2);
        });

        it('should retrieve a single gallery by its ID', async function () {
            const res = await request(app).get(`/api/galleries/${galleryId}`);
            expect(res.status).to.equal(200);
            expect(res.body).to.have.property('_id').and.equal(galleryId);
            expect(res.body).to.have.property('name');
        });

        it('should get all unique tags from a gallery', async function () {
            const res = await request(app).get(`/api/galleries/${galleryId}/tags`);
            expect(res.status).to.equal(200);
            expect(res.body).to.be.an('array');
            expect(res.body).to.have.members([
                "mock",
                "image",
                "quick brown fox",
                "brown fox",
                "quick fox",
                "fox",
                "lazy dog",
                "dog",
                "jump",
                "tag1",
                "tag2"
            ]);
        });
    });

    describe('POST /api/galleries', () => {
        it('should create a new gallery', async function () {
            const newGalleryPayload = {
                name: "My New Test Gallery",
                description: "A gallery created by a test",
                imageUrl: "/test.jpg",
                posterId: userId,
            };

            const res = await request(app)
                .post('/api/galleries')
                .send(newGalleryPayload);

            expect(res.status).to.equal(201);
            expect(res.body).to.have.property('name', newGalleryPayload.name);
            expect(res.body).to.have.property('posterId', userId);
        });
    });

    describe('PATCH /api/galleries/:galleryId', () => {
        it('should allow the owner to update the gallery', async () => {
            const updatePayload = { name: 'Updated Gallery Name', userId: userId };
            const res = await request(app)
                .patch(`/api/galleries/${galleryId}`)
                .send(updatePayload);

            expect(res.status).to.equal(200);
            expect(res.body.name).to.equal('Updated Gallery Name');
        });

        
        it('should allow the owner to update the gallery thumbnail', async () => {
            
            sinon.stub().callsFake(async function () {
                this.image =  Buffer.from('image');
                return this;
            });
            const res = await request(app)
                .patch(`/api/galleries/${galleryId}`)
                .set('Content-Type', 'multipart/form-data')
                .attach('image', Buffer.from('image'), "image.jpg")
                .field("thumbnail", "thumbnail")
                .field("userId", userId.toString())
                .expect(200);

            expect(res.body.imageUrl).to.not.equal('/UBCLOGO.jpg')

        });
        
        
        it('should allow the owner to update the gallery background', async () => {
            
            sinon.stub().callsFake(async function () {
                this.image =  Buffer.from('image');
                return this;
            });
            const res = await request(app)
                .patch(`/api/galleries/${galleryId}`)
                .set('Content-Type', 'multipart/form-data')
                .attach('image', Buffer.from('image'), "image.jpg")
                .field("thumbnail", "background")
                .field("userId", userId.toString())
                .expect(200);

            expect(res.body.backgroundImage).to.not.equal('')

        });

        it('should prevent a non-owner from updating the gallery', async () => {
            const updatePayload = { name: 'Malicious Update', userId: nonOwnerUserId };
            const res = await request(app)
                .patch(`/api/galleries/${galleryId}`)
                .send(updatePayload);

            expect(res.status).to.equal(403);
        });
    });

    describe('POST /api/galleries/:galleryId/comments', () => {
        it('should add a comment to a gallery', async () => {
            const commentPayload = { userId: userId, comment: 'This is a new test comment' };
            const res = await request(app)
                .post(`/api/galleries/${galleryId}/comments`)
                .send(commentPayload);

            expect(res.status).to.equal(201);
            expect(res.body).to.have.property('comment', 'This is a new test comment');
            expect(res.body.userId).to.equal(userId);
        })
    });

    describe('DELETE /api/galleries/:galleryId/comments/:commentId', () => {
        it('should allow a user to delete their own comment', async () => {
            // making comment
            const commentRes = await request(app).post(`/api/galleries/${galleryId}/comments`).send({ userId: userId, comment: 'I will be deleted' });
            const commentId = commentRes.body._id;

            // deleting it
            const deleteRes = await request(app)
                .delete(`/api/galleries/${galleryId}/comments/${commentId}`)
                .send({ userId: userId });

            expect(deleteRes.status).to.equal(204);
        });

        it('should prevent a user from deleting another user\'s comment', async () => {
            const commentRes = await request(app).post(`/api/galleries/${galleryId}/comments`).send({ userId: userId, comment: 'Cannot delete me' });
            const commentId = commentRes.body._id;


            const deleteRes = await request(app)
                .delete(`/api/galleries/${galleryId}/comments/${commentId}`)
                .send({ userId: nonOwnerUserId });

            expect(deleteRes.status).to.equal(403);
        });
    });

    describe('POST /api/galleries/:galleryId/like', () => {
        it('should allow a user to like and unlike a gallery', async () => {

            const likeRes = await request(app)
                .post(`/api/galleries/${galleryId}/like`)
                .send({ userId: nonOwnerUserId }); // user2 likes user1's gallery

            expect(likeRes.status).to.equal(200);
            const likedUsers = likeRes.body.userLikes.map(user => user._id);
            expect(likedUsers).to.include(nonOwnerUserId);

            // unliking
            const unlikeRes = await request(app)
                .post(`/api/galleries/${galleryId}/like`)
                .send({ userId: nonOwnerUserId });

            expect(unlikeRes.status).to.equal(200);
            const unlikedUsers = unlikeRes.body.userLikes.map(user => user._id);
            expect(unlikedUsers).to.not.include(nonOwnerUserId);
        });
    });

    describe('DELETE /api/galleries/:galleryId', () => {
        it('should allow the owner to delete their gallery', async function () {
            const galleryToCreate = { name: "To Be Deleted", imageUrl: "/delete.jpg", posterId: userId };
            const createRes = await request(app).post('/api/galleries').send(galleryToCreate);
            const newGalleryId = createRes.body._id;

            const deleteRes = await request(app)
                .delete(`/api/galleries/${newGalleryId}`)
                .send({ userId: userId });

            expect(deleteRes.status).to.equal(204);
        });

        it('should NOT allow a non-owner to delete a gallery', async function () {
            const res = await request(app)
                .delete(`/api/galleries/${galleryId}`)
                .send({ userId: nonOwnerUserId });

            expect(res.status).to.equal(403);
            expect(res.body.message).to.include("Forbidden");
        });
    });
});