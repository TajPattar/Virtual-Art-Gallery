import './setupTests.js';
import app from '../backend/app.js';
import chai from 'chai';
import request from "supertest";

const expect = chai.expect;

describe("search tests", () => {
  it("basic search test", async () => {
    const res = await request(app).post("/api/search");
    expect(res.status < 400).to.be.true;
    console.log(res.body);
    // fail();
    expect(1 < 0).to.be.true;
  });
});
