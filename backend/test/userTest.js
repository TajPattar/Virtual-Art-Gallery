import app from '../app.js';
import chai from 'chai';
import request from 'supertest';
import { makeSuite } from './setupTests.js';
import sinon from 'sinon';

const expect = chai.expect;

makeSuite('Test Users', function () {

  let id;
  const invalidUserId = 'invalid-id';
  const nonExistentUserId = '111111111111111111111111';
  const newBio = 'changing bio';
  const newImage = "/mockImage.png"

  before(async () => {
    // get id via getting all users for now
    // TODO: use search (or login) to get id's
    const res = await request(app).get(`/api/users/`);
    expect(res.status).to.equal(200);

    const foundUser = res.body.find(user => user.username === 'username1');
    expect(foundUser).to.exist;

    id = foundUser._id;
  });

  it("test invalid request location", async function () {
    const res = await request(app).get(`/api/nonexistent/`);
    expect(res.status).to.equal(404);
  });

  // test user about page functions
  describe('GET api/:userId', () => {
    it("Valid user profile", async function () {
      const response = await request(app).get(`/api/users/${id}`)
      expect(response.status).to.equal(200);
      expect(response.body).to.deep.equal({
        _id: id,
        username: 'username1',
        image: '/mockImage.png',
        bio: "The quick brown fox jumps over the lazy dog.",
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

  // test user images

  describe('GET /api/:userId/images', () => {
    it("Valid user images", async function () {
      const response = await request(app).get(`/api/users/${id}/images`)
      expect(response.status).to.equal(200);
      expect(response.body).to.be.an('array').and.have.lengthOf(5);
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

  // test user galleries
  describe('GET /api/:userId/galleries', () => {
    it("Valid user galleries", async function () {
      const response = await request(app).get(`/api/users/${id}/galleries`)
      expect(response.status).to.equal(200);
      expect(response.body).to.be.an('array').and.have.lengthOf(1);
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
    it("Valid user favorite images", async function () {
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
      const patchResponse = await request(app).patch(`/api/users/${id}`).send({ bio: newBio, image: newImage });
      expect(patchResponse.status).to.equal(200);

      const response = await request(app).get(`/api/users/${id}`)
      expect(response.status).to.equal(200);
      expect(response.body).to.deep.equal({
        _id: id,
        username: 'username1',
        image: '/mockImage.png',
        bio: newBio,
        "__v": 0
      });
    });
    
    it('should update image successfully', async () => {
      sinon.stub().callsFake(async function () {
        this.image =  Buffer.from('image');
        this.bio = newBio;
        return this;
      });
      const response = await request(app)
        .patch(`/api/users/${id}`)
        .set('Content-Type', 'multipart/form-data')
        .attach('image', Buffer.from('image'))
        .expect(200);
      expect(response.body).to.deep.equal({
        _id: id,
        username: 'username1',
        image: response.body.image,
        bio: newBio,
        "__v": 0
      });
    })

    it('should update bio and image successfully', async () => {
      const newBio = 'Updated bio!';
      
      sinon.stub().callsFake(async function () {
        this.image =  Buffer.from('image');
        this.bio = newBio;
        return this;
      });
      const response = await request(app)
        .patch(`/api/users/${id}`)
        .set('Content-Type', 'multipart/form-data')
        .attach('image', Buffer.from('image'))
        .field('bio', newBio)
        .expect(200);
      expect(response.body).to.deep.equal({
        _id: id,
        username: 'username1',
        image: response.body.image,
        bio: newBio,
        "__v": 0
      });
    });


    it('invalid id update profile', async () => {
      const patchResponse = await request(app).patch(`/api/users/${invalidUserId}`).send({ bio: newBio, image: newImage });
      expect(patchResponse.status).to.equal(404);
      expect(patchResponse.body).to.have.property('message').and.include(`Invalid user id: ${invalidUserId}`);
    });

    it('non-existent id update profile', async () => {
      const patchResponse = await request(app).patch(`/api/users/${nonExistentUserId}`).send({ bio: newBio, image: newImage });
      expect(patchResponse.status).to.equal(404);
      expect(patchResponse.body).to.have.property('message').and.include(`Cannot find user with id: ${nonExistentUserId}`);
    });
  })

<<<<<<< HEAD
});
=======
});
>>>>>>> bugfix-auth-api
