import "./setupTests.js";
import app from '../app.js';
import chai from 'chai';
import request from "supertest";
import { makeSuite } from "./setupTests.js";

const expect = chai.expect;

function userTests() {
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

  it("user search, one word, match only on username", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "username1",
                          "searchCategory": "Users"
                        });
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(1);
    expect(res.body[0].username.includes("username1")).to.be.true;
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
      expect(user.bio.toLowerCase().includes("lorem")).to.be.true;
    }
  });

  it("user search, one word, match on both username and bio", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "username4",
                          "searchCategory": "Users"
                        });
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(1);
    const user = res.body[0];
    expect(user.username.includes("username4") || user.bio.includes("username4")).to.be.true;
  });

  // Other cases: uppercase/lowercase letters, multiple search terms
}

function imageTests() {
  it("return all images", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "",
                          "searchCategory": "Images"
                        });
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(9);
  });

  it("image search, one word, match only on title", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "debugging",
                          "searchCategory": "Images"
                        });
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(1);
    expect(res.body[0].title.toLowerCase().includes("debugging")).to.be.true;
  });

  it("image search, one word, match only on description", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "description2",
                          "searchCategory": "Images"
                        });
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(2);
    const expectedTitles = ["title3", "title"];

    for (const image of res.body) {
      expect(expectedTitles.includes(image.title)).to.be.true;
      expect(image.description.toLowerCase().includes("description2")).to.be.true;
    }
  });

  it("image search, one word, match on both title and description", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "fox",
                          "searchCategory": "Images"
                        });
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(2);

    for (const image of res.body) {
      expect(image.title.toLowerCase().includes("fox")).to.be.true;
      expect(image.description.toLowerCase().includes("fox")).to.be.true;
    }
  });

  it("image search, one word, match among tags", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "docker",
                          "searchCategory": "Images"
                        });
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(1);
    const user = res.body[0];
    expect(user.tags.some(tag => tag.includes("docker"))).to.be.true;
  });
}

function galleryTests() {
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

  it("gallery search, one word, match only on name", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "name2",
                          "searchCategory": "Galleries"
                        });
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(1);
    expect(res.body[0].name.includes("name2")).to.be.true;
  });

  it("gallery search, one word, match only on description", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "111",
                          "searchCategory": "Galleries"
                        });
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(1);
    expect(res.body[0].description.includes("111")).to.be.true;
  });

  it("gallery search, one word, match on both name and description", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "222",
                          "searchCategory": "Galleries"
                        });
    expect(res.status).to.equal(200);
    expect(res.body.length).to.equal(1);
    const gallery = res.body[0];
    expect(gallery.name.includes("222") || gallery.description.includes("222")).to.be.true;
  });
}

function invalidInputTests() {
  it("should fail on invalid search category", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "",
                          "searchCategory": "foo"
                        });
    expect(res.status).to.equal(400);
  });

  it("should fail on invalid type for search category", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": "",
                          "searchCategory": {
                            "key": "value"
                          }
                        });
    expect(res.status).to.equal(400);
  });

  it("should fail on invalid type for search term", async () => {
    const res = await request(app)
                        .post("/api/search")
                        .send({
                          "searchTerm": {
                            "id": 4,
                            "username": "username4",
                            "image": "/mockImage2.png",
                            "bio": "username4"
                          },
                          "searchCategory": "Users"
                        });
    expect(res.status).to.equal(400);
  });
}

makeSuite("search tests", function () {
  userTests();
  imageTests();
  galleryTests();
  invalidInputTests();
});
