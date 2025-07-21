import app from '../app.js';
import chai from 'chai';
import request from 'supertest';
import { makeSuite } from './setupTests.js';
const expect = chai.expect;

makeSuite('Test Galleries', function () {
    let ownerId;
    let galleryId;
    let nonOwnerUserId;
    let ownerAgent;
    let nonOwnerAgent;

    before(async () => {
        // Create agents to maintain cookies across requests
        ownerAgent = request.agent(app);
        nonOwnerAgent = request.agent(app);

        const userRes = await request(app).get('/api/users/');
        const user1 = userRes.body.find(u => u.username === 'username1');
        ownerId = user1._id;

        const user2 = userRes.body.find(u => u.username === 'foobar');
        nonOwnerUserId = user2._id;

        // Login and store cookies in agents
        await ownerAgent
            .post('/api/auth/login')
            .send({ username: user1.username, password: 'user1password' })
            .expect(200);

        await nonOwnerAgent
            .post('/api/auth/login')
            .send({ username: user2.username, password: 'user1password' })
            .expect(200);

        const galleryRes = await request(app).get(`/api/users/${ownerId}/galleries`);
        console.log(galleryRes.body)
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
                "quick brown fox",
                "brown fox",
                "quick fox",
                "fox",
                "lazy dog",
                "dog",
                "jump",
                "tag1",
                "debug",
                "programming",
                "error"
            ]);
        });
    });

    describe('POST /api/galleries', () => {
        it('should create a new gallery', async function () {
            const newGalleryPayload = {
                name: "My New Test Gallery",
                description: "A gallery created by a test",
                imageUrl: "/test.jpg",
            };

            const res = await ownerAgent
                .post('/api/galleries')
                .send(newGalleryPayload);

            expect(res.status).to.equal(201);
            expect(res.body).to.have.property('name', newGalleryPayload.name);
            expect(res.body).to.have.property('posterId', ownerId);
        });

        it('should fail to create a gallery when not authenticated', async function () {
            const res = await request(app)
                .post('/api/galleries')
                .send({ name: 'Unauthorized' });
            expect(res.status).to.be.oneOf([401, 403]);
        });
    });

    describe('PATCH /api/galleries/:galleryId', () => {
        it('should allow the owner to update the gallery', async () => {
            const updatePayload = { name: 'Updated Gallery Name'};
            const res = await ownerAgent
                .patch(`/api/galleries/${galleryId}`)
                .send(updatePayload);

            expect(res.status).to.equal(200);
            expect(res.body.name).to.equal('Updated Gallery Name');
        });
        
        it('should allow the owner to update the gallery visibility', async () => {
            let updatePayload = { visibility: 'Private'};
            let res = await ownerAgent
                .patch(`/api/galleries/${galleryId}`)
                .send(updatePayload);

            expect(res.status).to.equal(200);
            expect(res.body.visibility).to.equal('Private');
            
            updatePayload = { visibility: 'Public'};
            res = await ownerAgent
                .patch(`/api/galleries/${galleryId}`)
                .send(updatePayload);

            expect(res.status).to.equal(200);
            expect(res.body.visibility).to.equal('Public');
        });
        
        it('should allow the owner to update the gallery thumbnail', async () => {
            const res = await ownerAgent
                .patch(`/api/galleries/${galleryId}`)
                .set('Content-Type', 'multipart/form-data')
                .attach('image', Buffer.from('image'), "image.jpg")
                .field("thumbnail", "thumbnail");

            expect(res.status).to.equal(200);
            expect(res.body.imageUrl).to.equal('image.jpg');
        });
        
        it('should allow the owner to update the gallery background', async () => {
            const res = await ownerAgent
                .patch(`/api/galleries/${galleryId}`)
                .set('Content-Type', 'multipart/form-data')
                .attach('image', Buffer.from('image'), "new_image.jpg")
                .field("thumbnail", "background");

            expect(res.status).to.equal(200);
            expect(res.body.backgroundImage).to.equal('new_image.jpg');
        });

        it('should prevent a non-owner from updating the gallery', async () => {
            const updatePayload = { name: 'Malicious Update'};
            const res = await nonOwnerAgent
                .patch(`/api/galleries/${galleryId}`)
                .send(updatePayload);

            expect(res.status).to.equal(403);
        });
    });

    describe('POST /api/galleries/:galleryId/comments', () => {
        it('should add a comment to a gallery', async () => {
            const commentPayload = { comment: 'This is a new test comment' };
            const res = await ownerAgent
                .post(`/api/galleries/${galleryId}/comments`)
                .send(commentPayload);
            
            expect(res.status).to.equal(201);
            expect(res.body).to.have.property('comment', 'This is a new test comment');
            expect(res.body.userId).to.equal(ownerId);
        });
    });

    describe('DELETE /api/galleries/:galleryId/comments/:commentId', () => {
        it('should allow a user to delete their own comment', async () => {
            // Create comment
            const commentRes = await ownerAgent
                .post(`/api/galleries/${galleryId}/comments`)
                .send({ comment: 'This comment will be deleted' });

            const commentId = commentRes.body._id;

            // Delete comment
            const deleteRes = await ownerAgent
                .delete(`/api/galleries/${galleryId}/comments/${commentId}`);

            expect(deleteRes.status).to.equal(204);
        });

        it('should prevent a user from deleting another user\'s comment', async () => {
            // Create comment as owner
            const commentRes = await ownerAgent
                .post(`/api/galleries/${galleryId}/comments`)
                .send({ comment: 'cannot delete me' });
            
            const commentId = commentRes.body._id;

            // Try to delete as non-owner
            const deleteRes = await nonOwnerAgent
                .delete(`/api/galleries/${galleryId}/comments/${commentId}`);

            expect(deleteRes.status).to.equal(403);
        });
    });

    describe('POST /api/galleries/:galleryId/like', () => {
        it('should allow a user to like and unlike a gallery', async () => {
            // Like the gallery
            const likeRes = await nonOwnerAgent
                .post(`/api/galleries/${galleryId}/like`);

            expect(likeRes.status).to.equal(200);

            const likedUserIds = likeRes.body.userLikes.map(user => user._id);
            expect(likedUserIds).to.include(nonOwnerUserId);

            // Unlike the gallery
            const unlikeRes = await nonOwnerAgent
                .post(`/api/galleries/${galleryId}/like`);

            expect(unlikeRes.status).to.equal(200);
            const unlikedUserIds = unlikeRes.body.userLikes.map(user => user._id);
            expect(unlikedUserIds).to.not.include(nonOwnerUserId);
        });
    });

    describe('DELETE /api/galleries/:galleryId', () => {
        it('should allow the owner to delete their gallery', async function () {
            const galleryToCreate = { name: "To Be Deleted", imageUrl: "/delete.jpg"};
            const createRes = await ownerAgent
                .post('/api/galleries')
                .send(galleryToCreate);
            
            const newGalleryId = createRes.body._id;

            const deleteRes = await ownerAgent
                .delete(`/api/galleries/${newGalleryId}`);

            expect(deleteRes.status).to.equal(204);
        });

        it('should NOT allow a non-owner to delete a gallery', async function () {
            const res = await nonOwnerAgent
                .delete(`/api/galleries/${galleryId}`);

            expect(res.status).to.equal(403);
            expect(res.body.message).to.include("Forbidden");
        });
    });
});