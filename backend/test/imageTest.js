import app from '../app.js';
import chai from 'chai';
import request from 'supertest';
import { makeSuite } from './setupTests.js';

const expect = chai.expect;

makeSuite('Test Users', function () {

    let user;
    let payload;

    before(async () => {
        // get id via getting all users for now
        // TODO: use search to get id's
        const res = await request(app).get(`/api/users/`);
        expect(res.status).to.equal(200);

        user = res.body.find(user => user.username === 'username1');
        expect(user).to.exist;

        payload = {
            posterId: user,
            imageUrl: '/mockImage2',
            title: 'Test Image',
            description: 'test description',
            tags: ['test', 'upload'],
            width: 800,
            height: 600
        };
    });

    // test uploading images
    it("Valid user upload", async function () {
        const uploadResponse = await request(app).post(`/api/images/upload`).send(payload);
        expect(uploadResponse.status).to.equal(200);
        const imageId = uploadResponse.body._id
        payload = {
            _id: imageId,
            comments: [],
            description: "test description",
            imageUrl: "/mockImage2",
            inPlatformGallery: false,
            posterId: user,
            tags: ["test", "upload"],
            title: "Test Image",
            userLikes: [],
            height: 600,
            width: 800,
            "__v": 0
        }
        expect(uploadResponse.body).to.deep.equal(payload);

        // TODO: check if image is uploaded to database
        // const response = await request(app).get(`/api/images/${id}`)
        // expect(response.status).to.equal(200);
        // expect(response.body).to.deep.equal(payload);

        const response = await request(app).get(`/api/users/${user._id}/images`)
        expect(response.status).to.equal(200);
        expect(response.body).to.be.an('array').and.have.lengthOf(6);
    });

    it("nonexistent user upload", async function () {
        payload.posterId = "123456789012345678901234";
        const response = await request(app).post(`/api/images/upload`).send(payload);
        expect(response.status).to.equal(404);
        expect(response.body).to.have.property('message').and.include(`User not found.`);
    });

    it("invalid user id upload", async function () {
        payload.posterId = "who";
        const response = await request(app).post(`/api/images/upload`).send(payload);
        expect(response.status).to.equal(404);
        expect(response.body).to.have.property('message').and.include(`Invalid user id`);
    });

    it("upload request missing fields", async function () {
        payload.posterId = null;
        const response = await request(app).post(`/api/images/upload`).send(payload);
        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('message').and.include('Missing required fields');
    });

});