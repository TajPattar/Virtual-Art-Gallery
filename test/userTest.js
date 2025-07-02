import './setupTests.js';
import app from '../backend/app.js';
import chai from 'chai';
import request from 'supertest';
import { User } from '../backend/schemas/user.js';

const expect = chai.expect;

describe("basic app test", () => {
  it("test invalid request location", async () => {
    const res = await request(app).get(`/api/nonexistent/`);
    expect(res.status).to.equal(404);
  });

  it("test if app returns anything", async () => {
    const res = await request(app).get(`/api/users/`);
    expect(res.status).to.equal(200);
    expect(res.body.message).to.equal("Example user route");
  });
});