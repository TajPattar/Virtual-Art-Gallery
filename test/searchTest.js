import "./setupTests.js";
import app from '../backend/app.js';
import chai from 'chai';
import request from "supertest";

const expect = chai.expect;

describe("search tests", function () {
  this.timeout(11000);

  it("return all users", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "",
                          "searchCategory": "Users"
                        });
    console.log(res.body);
    expect(res.status < 400).to.be.true;
    fail();
  });
});
