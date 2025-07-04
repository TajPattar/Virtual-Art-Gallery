import "./setupTests.js";
import app from '../app.js';
import chai from 'chai';
import request from "supertest";
import { makeSuite } from "./setupTests.js";

const expect = chai.expect;

makeSuite("search tests", function () {
  it("return all users", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "",
                          "searchCategory": "Users"
                        });
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(6);
  });

  it("return all images", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "",
                          "searchCategory": "Images"
                        });
    console.log(res.body);
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(9);
  });

  it("return all galleries", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "",
                          "searchCategory": "Galleries"
                        });
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(2);
  });

  it("user search, one word, match only on username", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "username1",
                          "searchCategory": "Users"
                        });
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(1);
    expect(res.body[0]).to.equal("username1");
  });

  it("user search, one word, match only on bio", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "lorem",
                          "searchCategory": "Users"
                        });
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(3);
    const expectedUsernames = ["foobar", "json", "asdfjkl"];

    for (const user of res.body) {
      expect(expectedUsernames.includes(user.username)).to.be.true;
      expect(user.bio.includes("lorem")).to.be.true;
    }
  });

  it("username search, one word, match on both username and bio", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "username4",
                          "searchCategory": "Users"
                        });
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(1);
    const user = res.body[0];
    expect(user.includes("username4") || user.includes("username4")).to.be.true;
  });

  it("should fail on invalid search category", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "",
                          "searchCategory": "foo"
                        });
    expect(res.status).to.equal(400);
  });
});
