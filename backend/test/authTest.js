import app from '../app.js';
import chai from 'chai';
import request from 'supertest';
import { makeSuite } from './setupTests.js';

const expect = chai.expect;

makeSuite('Test Auth', function () {

  // let id;
  // const invalidUserId = 'invalid-id';
  // const nonExistentUserId = '111111111111111111111111';
  // const newBio = 'changing bio';
  // const newImage = "/mockImage2.png"

  before(async () => {
    // // get id via getting all users for now
    // // TODO: use search to get id's
    // const res = await request(app).get(`/api/users/`);
    // expect(res.status).to.equal(200);

    // const foundUser = res.body.find(user => user.username === 'username1');
    // expect(foundUser).to.exist;
    
    // id = foundUser._id;
  });

  // Sean: test create a new account
  it("Create account with username user1000 and password user1000password", async function () {
    const response = await request(app).post(`/api/auth/register`).send({ username: "user1000", password: "user1000password" });
    expect(response.status).to.equal(201); // 201 - created
    expect(response.body).to.be.an('array').and.have.lengthOf(5); // TODO
  });

  it("Login to an account with correct password", async function () {
    const response = await request(app).post(`/api/auth/login`).send({ username: "user1000", password: "user1000password" }); // login should be POST - reference: https://www.reddit.com/r/webdev/comments/14g96dz/whats_the_usual_way_to_login_to_a_website_eg_post/
    expect(response.status).to.equal(200);
    expect(response.body).to.have.property('message').and.include(`Invalid user id: ${invalidUserId}`); // TODO
  });

  it('Login to an account with wrong password', async function () {
    const response = (await request(app).post(`/api/auth/login`)).send({ username: "user1000", password: "user1000password" }); // login should be POST - reference: https://www.reddit.com/r/webdev/comments/14g96dz/whats_the_usual_way_to_login_to_a_website_eg_post/
    expect(response.status).to.equal(401); // 401 = unauthorized
    expect(response.body).to.have.property('message').and.include(`Invalid user id: ${invalidUserId}`); // TODO
  });

  it('Create account with empty username should be rejected', async function () {
    const response = (await request(app).get(`/api/auth/login`)).send({ username: "", password: "pass"});
    expect(response.status).to.equal(400); // 400 = bad request
    expect(response.body).to.have.property('message').and.include(`Cannot find user with id: ${nonExistentUserId}`);
  });

  it('Create account with empty password should be rejected', async function () {
    const response = (await request(app).get(`/api/auth/login`)).send({ username: "user1001", password: ""});
    expect(response.status).to.equal(400); // 400 = bad request
    expect(response.body).to.have.property('message').and.include(`Cannot find user with id: ${nonExistentUserId}`);
  });

  it('Create account with repeat username should be rejected', async function () {
    const response = (await request(app).get(`/api/auth/login`)).send({ username: "user1001", password: "user10001pass"});
    expect(response.status).to.equal(201);
    expect(response.body).to.have.property('message').and.include(`Cannot find user with id: ${nonExistentUserId}`);
    const response2 = (await request(app).get(`/api/auth/login`)).send({ username: "user1001", password: "user10001pass2"});
    expect(response.status).to.equal(409); // 409 = Conflict - reference: https://stackoverflow.com/a/9270432
    expect(response.body).to.have.property('message').and.include(`Cannot find user with id: ${nonExistentUserId}`);
  });
});