import app from '../app.js';
import chai from 'chai';
import request from 'supertest';
import { makeSuite } from './setupTests.js';
import { User, UserPassword } from '../schemas/user.js';

const expect = chai.expect;

makeSuite('Test Users', function () {

  let id;
  const invalidUserId = 'invalid-id';
  const nonExistentUserId = '111111111111111111111111';
  const newBio = 'changing bio';
  const newImage = "/mockImage.png"
  let newId;
  let agent
  let testAgent

  before(async () => {

    agent = request.agent(app)

    let response = await agent
      .post('/api/auth/login')
      .send({ username: "username1", password: 'user1password' });
    const user = response.body.user
    id = user._id

    testAgent = request.agent(app)

    response = await testAgent
      .post(`/api/auth/register`) // automatically logs in the user
      .send({ username: "test_user", password: "user1password" });
    const newUser = response.body.user
    newId = newUser._id
  });

  it("test invalid request location", async function () {
    const res = await request(app).get(`/api/nonexistent/`);
    console.log(res.body);

    expect(res.status).to.equal(404);
  });

  // test_user about page functions
  describe('GET api/:userId', () => {
    it("Valid user profile", async function () {
      const response = await request(app).get(`/api/users/${id}`)
      expect(response.status).to.equal(200);
      expect(response.body).to.deep.include({
        _id: id,
        username: 'username1',
        image: '/mockImage.png',
        bio: "The quick brown fox jumps over the lazy dog.",
        settings: {
          hasSeenProfilePageTour: false,
          hasSeenGalleryEditTour: false
        },
        "__v": 0
      });
    });

    it('invalid ID format error', async function () {
      const response = await request(app).get(`/api/users/${invalidUserId}`);
      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('message').and.include(`Invalid user id: ${invalidUserId}`);
    });

    it('Non-existent ID error', async function () {
      const response = await request(app).get(`/api/users/${nonExistentUserId}`);
      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('message').and.include(`Cannot find user with id: ${nonExistentUserId}`);
    });
  })

  // test_user images

  describe('GET /api/:userId/images', () => {
    it("Valid user images", async function () {
      const response = await request(app).get(`/api/users/${id}/images`)
      expect(response.status).to.equal(200);
      expect(response.body).to.be.an('array').and.have.lengthOf(5);
    });

    it("Valid user images with another user hiding private images", async function () {
      const response = await testAgent.get(`/api/users/${id}/images`)
      expect(response.status).to.equal(200);
      expect(response.body).to.be.an('array').and.have.lengthOf(5);
    });

    it("Valid user images with owner token showing private images", async function () {
      const response = await agent.get(`/api/users/${id}/images`)
      expect(response.status).to.equal(200);
      expect(response.body).to.be.an('array').and.have.lengthOf(6);
    });

    it('invalid ID format error for images', async function () {
      const response = await request(app).get(`/api/users/${invalidUserId}/images`);
      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('message').and.include(`Invalid user id: ${invalidUserId}`);
    });

    it('Non-existent ID error for images', async function () {
      const response = await request(app).get(`/api/users/${nonExistentUserId}/images`);
      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('message').and.include(`Cannot find user with id: ${nonExistentUserId}`);
    });
  })

  describe('GET /api/:userId/favorite-images', () => {
    it("Valid user favorite images", async function () {
      const response = await request(app).get(`/api/users/${id}/favorite-images`)
      expect(response.status).to.equal(200);
      expect(response.body).to.be.an('array').and.have.lengthOf(2);
    });

    it('invalid ID format error for favorite images', async function () {
      const response = await request(app).get(`/api/users/${invalidUserId}/favorite-images`);
      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('message').and.include(`Invalid user id: ${invalidUserId}`);
    });

    it('Non-existent ID error for favorite images', async function () {
      const response = await request(app).get(`/api/users/${nonExistentUserId}/favorite-images`);
      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('message').and.include(`Cannot find user with id: ${nonExistentUserId}`);
    });
  })

  describe('GET /api/:userId/platform-images', () => {
    it("Valid user platform gallery images", async function () {
      const response = await request(app).get(`/api/users/${id}/platform-images`)
      expect(response.status).to.equal(200);
      expect(response.body).to.be.an('array').and.have.lengthOf(2);
    });

    it('invalid ID format error for platform images', async function () {
      const response = await request(app).get(`/api/users/${invalidUserId}/platform-images`);
      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('message').and.include(`Invalid user id: ${invalidUserId}`);
    });

    it('Non-existent ID error for platform images', async function () {
      const response = await request(app).get(`/api/users/${nonExistentUserId}/platform-images`);
      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('message').and.include(`Cannot find user with id: ${nonExistentUserId}`);
    });
  })

  // test_user galleries
  describe('GET /api/:userId/galleries', () => {
    it("Valid user galleries", async function () {
      const response = await request(app).get(`/api/users/${id}/galleries`)
      expect(response.status).to.equal(200);
      expect(response.body).to.be.an('array').and.have.lengthOf(1);
    });

    it("Valid owner galleries with private galleries", async function () {
      const response = await agent.get(`/api/users/${id}/galleries`)
      expect(response.status).to.equal(200);
      expect(response.body).to.be.an('array').and.have.lengthOf(2);
    });

    it('invalid ID format error for galleries', async function () {
      const response = await request(app).get(`/api/users/${invalidUserId}/galleries`);
      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('message').and.include(`Invalid user id: ${invalidUserId}`);
    });

    it('Non-existent ID error for galleries', async function () {
      const response = await request(app).get(`/api/users/${nonExistentUserId}/galleries`);
      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('message').and.include(`Cannot find user with id: ${nonExistentUserId}`);
    });
  })

  describe('GET /api/:userId/favorite-galleries', () => {
    it("Valid user favorite galleries", async function () {
      const response = await request(app).get(`/api/users/${id}/favorite-galleries`)
      expect(response.status).to.equal(200);
      expect(response.body).to.be.an('array').and.have.lengthOf(1);
    });
    it('invalid ID format error for favorite galleries', async function () {
      const response = await request(app).get(`/api/users/${invalidUserId}/favorite-galleries`);
      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('message').and.include(`Invalid user id: ${invalidUserId}`);
    });

    it('Non-existent ID error for favorite galleries', async function () {
      const response = await request(app).get(`/api/users/${nonExistentUserId}/favorite-galleries`);
      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('message').and.include(`Cannot find user with id: ${nonExistentUserId}`);
    });
  })

  // test update bio
  describe('PATCH /api/:userId', () => {

    it('update profile bio test', async () => {
      const patchResponse = await testAgent.patch(`/api/users/${newId}`)
        .send({ bio: newBio, image: newImage })
      expect(patchResponse.status).to.equal(200);

      const response = await request(app).get(`/api/users/${newId}`)
      expect(response.status).to.equal(200);
      expect(response.body).to.deep.include({
        _id: newId,
        username: 'test_user',
        image: '/default.jpg',
        bio: newBio,
        settings: {
          hasSeenProfilePageTour: false,
          hasSeenGalleryEditTour: false
        },
        "__v": 0
      });
    });

    it('should update image successfully', async () => {
      const response = await testAgent
        .patch(`/api/users/${newId}`)
        .set('Content-Type', 'multipart/form-data')
        .attach('image', Buffer.from('image'), "image.jpg")
        .expect(200);
      expect(response.body).to.deep.include({
        _id: newId,
        username: 'test_user',
        image: "image.jpg",
        bio: newBio,
        settings: {
          hasSeenProfilePageTour: false,
          hasSeenGalleryEditTour: false
        },
        "__v": 0
      });
    })

    it('should update bio and image successfully', async () => {

      const newBio = 'Updated bio!';
      const response = await testAgent
        .patch(`/api/users/${newId}`)
        .set('Content-Type', 'multipart/form-data')
        .attach('image', Buffer.from('image'), "image.jpg")
        .field('bio', newBio)
        .expect(200);

      expect(response.body).to.deep.include({
        _id: newId,
        username: 'test_user',
        image: "image.jpg",
        bio: newBio,
        settings: {
          hasSeenProfilePageTour: false,
          hasSeenGalleryEditTour: false
        },
        "__v": 0
      });
    });


    it('invalid id update profile', async () => {
      const patchResponse = await testAgent.patch(`/api/users/${invalidUserId}`)
        .send({ bio: newBio, image: newImage })
      expect(patchResponse.status).to.equal(404);
      expect(patchResponse.body).to.have.property('message').and.include(`Invalid user id: ${invalidUserId}`);
    });

    it('non-existent id update profile', async () => {
      const patchResponse = await testAgent.patch(`/api/users/${nonExistentUserId}`)
        .send({ bio: newBio, image: newImage })
      expect(patchResponse.status).to.equal(404);
      expect(patchResponse.body).to.have.property('message').and.include(`Cannot find user with id: ${nonExistentUserId}`);
    });

    it('should fail to update profile when not logged in', async () => {
      const patchResponse = await request(app).patch(`/api/users/${newId}`)
        .send({ bio: newBio, image: newImage })
      expect(patchResponse.status).to.equal(401);
      expect(patchResponse.body).to.have.property('message').and.include(`No token provided`);
    });

    it('should fail to update profile when using an invalid token', async () => {
      const patchResponse = await request(app).patch(`/api/users/${newId}`)
        .send({ bio: newBio, image: newImage })
        .set("Cookie", `accessToken=Bearer ${null}`)

      expect(patchResponse.status).to.equal(401);
      expect(patchResponse.body).to.have.property('message').and.include(`Invalid or expired token`);
    });

    it('should fail to update profile when updating a different account from the one logged in from', async () => {
      const patchResponse = await testAgent.patch(`/api/users/${id}`)
        .send({ bio: newBio, image: newImage })
      expect(patchResponse.status).to.equal(403);
      expect(patchResponse.body).to.have.property('message').and.include(`You need to be the owner of this profile to make changes.`);
    });

  })
});
