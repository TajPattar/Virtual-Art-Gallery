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

    // Check that cookies are set
    expect(response.headers['set-cookie']).to.be.an('array');
    
    // Find accessToken and refreshToken cookies
    const cookies = response.headers['set-cookie'];
    const accessTokenCookie = cookies.find(cookie => cookie.startsWith('accessToken='));
    const refreshTokenCookie = cookies.find(cookie => cookie.startsWith('refreshToken='));
    
    expect(accessTokenCookie).to.exist;
    expect(refreshTokenCookie).to.exist;
    
    // Verify cookie properties (httpOnly, secure, sameSite)
    expect(accessTokenCookie).to.include('HttpOnly');
    // expect(accessTokenCookie).to.include('Secure'); // secure turned off in development
    expect(accessTokenCookie).to.include('SameSite=Strict');
    
    expect(refreshTokenCookie).to.include('HttpOnly');
    // expect(refreshTokenCookie).to.include('Secure'); // secure turned off in development
    expect(refreshTokenCookie).to.include('SameSite=Strict');

    // validate response structure (no token in body anymore)
    expect(response.body).to.be.an('object');
    expect(response.body).to.not.have.property('token'); // token is now in cookie
    expect(response.body).to.have.property('user').that.is.an('object');

    // validate user structure
    const user = response.body.user;
    expect(user).to.have.property('_id').that.is.a('string');
    expect(user).to.have.property('username', 'user1000');
    expect(user).to.have.property('image').that.is.a('string');
    expect(user).to.have.property('bio');
});

it("Login to an account with correct password", async function () {
    const response = await request(app).post(`/api/auth/login`).send({ username: "user1000", password: "user1000password" });
    expect(response.status).to.equal(200);

    // Check that cookies are set
    expect(response.headers['set-cookie']).to.be.an('array');
    
    // Find accessToken and refreshToken cookies
    const cookies = response.headers['set-cookie'];
    const accessTokenCookie = cookies.find(cookie => cookie.startsWith('accessToken='));
    const refreshTokenCookie = cookies.find(cookie => cookie.startsWith('refreshToken='));
    
    expect(accessTokenCookie).to.exist;
    expect(refreshTokenCookie).to.exist;
    
    // Verify cookie properties
    expect(accessTokenCookie).to.include('HttpOnly');
    // expect(accessTokenCookie).to.include('Secure'); // secure turned off in development
    expect(accessTokenCookie).to.include('SameSite=Strict');
    
    expect(refreshTokenCookie).to.include('HttpOnly');
    // expect(refreshTokenCookie).to.include('Secure'); // secure turned off in development
    expect(refreshTokenCookie).to.include('SameSite=Strict');

    // validate response structure (no token in body anymore)
    expect(response.body).to.be.an('object');
    expect(response.body).to.not.have.property('token'); // token is now in cookie
    expect(response.body).to.have.property('user').that.is.an('object');

    // validate user structure
    const user = response.body.user;
    expect(user).to.have.property('_id').that.is.a('string');
    expect(user).to.have.property('username', 'user1000');
    expect(user).to.have.property('image').that.is.a('string');
    expect(user).to.have.property('bio');
});

// Additional test to verify the /verify endpoint works with cookies
it("Verify endpoint works with HTTP-only cookies", async function () {
    // First login to get cookies
    const loginResponse = await request(app)
        .post(`/api/auth/login`)
        .send({ username: "user1000", password: "user1000password" });
    
    expect(loginResponse.status).to.equal(200);
    
    // Extract cookies from login response
    const cookies = loginResponse.headers['set-cookie'];
    
    // Use the cookies in the verify request
    const verifyResponse = await request(app)
        .get(`/api/auth/verify`)
        .set('Cookie', cookies);
    
    expect(verifyResponse.status).to.equal(200);
    expect(verifyResponse.body).to.have.property('valid', true);
    expect(verifyResponse.body).to.have.property('user').that.is.an('object');
    expect(verifyResponse.body.user).to.have.property('username', 'user1000');
});

// Test for logout functionality
it("Logout clears cookies and invalidates tokens", async function () {
    // First login to get cookies
    const loginResponse = await request(app)
        .post(`/api/auth/login`)
        .send({ username: "user1000", password: "user1000password" });
    
    expect(loginResponse.status).to.equal(200);
    
    // Extract cookies from login response
    const cookies = loginResponse.headers['set-cookie'];
    
    // Logout with cookies
    const logoutResponse = await request(app)
        .post(`/api/auth/logout`)
        .set('Cookie', cookies);
    
    expect(logoutResponse.status).to.equal(200);
    expect(logoutResponse.body).to.have.property('message', 'Logged out successfully');
    
    // Verify that cookies are cleared
    const clearCookies = logoutResponse.headers['set-cookie'];
    if (clearCookies) {
        const clearedAccessToken = clearCookies.find(cookie => cookie.startsWith('accessToken='));
        const clearedRefreshToken = clearCookies.find(cookie => cookie.startsWith('refreshToken='));
        
        // Cleared cookies should have empty values or Max-Age=0
        if (clearedAccessToken) {
            expect(clearedAccessToken).to.satisfy(cookie => 
                cookie.includes('accessToken=;') || cookie.includes('Max-Age=0')
            );
        }
        if (clearedRefreshToken) {
            expect(clearedRefreshToken).to.satisfy(cookie => 
                cookie.includes('refreshToken=;') || cookie.includes('Max-Age=0')
            );
        }
    }
    
    // Try to access verify endpoint with old cookies (should fail)
    const verifyResponse = await request(app)
        .get(`/api/auth/verify`)
        .set('Cookie', cookies);
    console.log("RESPONSE: ", verifyResponse.body);
    console.log("COOKIES: ", cookies);
    
    // This should fail because the tokens are invalidated
    expect(verifyResponse.status).to.be.oneOf([401, 403]);
});

  it('Login to an account with wrong password', async function () {
    const response = await request(app).post(`/api/auth/login`).send({ username: "user1000", password: "wrong" }); // login should be POST - reference: https://www.reddit.com/r/webdev/comments/14g96dz/whats_the_usual_way_to_login_to_a_website_eg_post/
    expect(response.status).to.equal(401); // 401 = unauthorized
    expect(response.body).to.have.property('message').and.include(`Username or password is incorrect`);
  });

  it('Create account with empty username should be rejected', async function () {
    const response = await request(app).post(`/api/auth/login`).send({ username: "", password: "pass"});
    expect(response.status).to.equal(400); // 400 = bad request
    console.log(response.body);
    
    expect(response.body).to.have.property("fieldErrors").to.be.an("object").to.have.property("username").and.include("Username is required")
  });

  it('Create account with empty password should be rejected', async function () {
    const response = await request(app).post(`/api/auth/login`).send({ username: "user1001", password: ""});
    expect(response.status).to.equal(400); // 400 = bad request
    expect(response.body).to.have.property("fieldErrors").to.be.an("object").to.have.property("password").and.include("Password is required")
  });

  it('Create account with repeat username should be rejected', async function () {
    const response = await request(app).post(`/api/auth/register`).send({ username: "user1001", password: "user10001pass"});
    expect(response.status).to.equal(201);
    const response2 = await request(app).post(`/api/auth/register`).send({ username: "user1001", password: "user10001pass2"});
    expect(response2.status).to.equal(409); // 409 = Conflict - reference: https://stackoverflow.com/a/9270432
    expect(response2.body).to.have.property('message').and.include(`Username taken. Please choose another username.`);
  });

  it('login to seed account 1', async function () {
    const response = await request(app).post(`/api/auth/login`).send({ username: "username1", password: "user1password"});
    expect(response.status).to.equal(200);
  });
});