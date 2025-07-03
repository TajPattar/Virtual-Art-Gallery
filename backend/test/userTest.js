import './setupTests.js';
import app from '../app.js';
import chai from 'chai';
import request from 'supertest';
import { User } from '../schemas/user.js';
import mongoose from 'mongoose';
import { seed } from '../seed.js';
import { makeSuite } from './setupTests.js';

const expect = chai.expect;

makeSuite('Test Users', function(){
  it("test invalid request location", async function() {
    const res = await request(app).get(`/api/nonexistent/`);
    expect(res.status).to.equal(404);
  });
  it("test if app returns anything", async function() {
    const res = await request(app).get(`/api/users/`);
    console.log(res)
    expect(res.status).to.equal(200);
    expect(res.body.message).to.equal("Example user route");
  });
});