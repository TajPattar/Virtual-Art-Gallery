// import "./setupTests.js";
// import app from '../app.js';
// import chai from 'chai';
// import request from "supertest";
// import { makeSuite } from "./setupTests.js";
// import { resetDatabaseNoSeed } from "./testUtils.js";
// import { User } from "../schemas/user.js";
// import { Image } from "../schemas/image.js";
// import { Gallery } from "../schemas/gallery.js";

// const expect = chai.expect;

// makeSuite("Test Search", () => {
//   let testUser1
//   let testUser2
//   let testImage1
//   let testImage2
//   let testImage3
//   let testGallery1
//   let testGallery2

//   before(async () => {
//     await resetDatabaseNoSeed()

//     testUser1 = await User.create({
//       username: "u1",
//       bio: "u1b1",
//       image: "/default.jpg"
//     })

//     testUser2 = await User.create({
//       username: "u2",
//       bio: "u2b2",
//       image: "/default.jpg"
//     })

//     testImage1 = await Image.create({
//       title: "i1",
//       description: "i1d1",
//       tags: ["i1t1", "i1t2", "i1t3"],
//       userLikes: [testUser1._id, testUser2._id],
//       posterId: testUser1._id,
//       imageUrl: "/default.jpg",
//       width: 100,
//       height: 100,
//     })

//     testImage2 = await Image.create({
//       title: "i2",
//       description: "i2d2",
//       tags: ["i2t1", "i2t2", "i2t3"],
//       userLikes: [testUser1._id],
//       posterId: testUser2._id,
//       imageUrl: "/default.jpg",
//       width: 100,
//       height: 100,
//     })

//     testImage3 = await Image.create({
//       title: "i3",
//       description: "i3d3",
//       tags: ["i3t1", "i3t2", "i3t3"],
//       userLikes: [],
//       posterId: testUser1._id,
//       imageUrl: "/default.jpg",
//       width: 100,
//       height: 100,
//     })

//     testGallery1 = await Gallery.create({
//       name: "g1",
//       description: "g1d1",
//       userLikes: [testUser1._id, testUser2._id],
//       imageUrl: "/default.jpg",
//       posterId: testUser1._id
//     })

//     testGallery2 = await Gallery.create({
//       name: "g2",
//       description: "g2d2",
//       userLikes: [testUser1._id],
//       imageUrl: "/default.jpg",
//       posterId: testUser2._id
//     })
//   })

//   it("should return empty with empty query", async () => {
//     const response = await request(app)
//       .get("/api/search")
//       .query({ query: " " })

//     expect(response.status).to.equal(200)
//     expect(response.body).to.have.property("category").to.be.a("string")
//     expect(response.body).to.have.property("results").to.be.an("array")
//     expect(response.body).to.deep.equal({
//       category: "Image",
//       results: []
//     })
//   })

//   it("should search images by title", async () => {
//     const response = await request(app)
//       .get("/api/search")
//       .query({
//         query: "i1",
//         category: "Image"
//       })

//     expect(response.status).to.equal(200)
//     expect(response.body.category).to.equal("Image")
//     expect(response.body.results).to.have.length(1)
//     expect(response.body.results[0].title).to.equal("i1")
//   })

//   it("should search images by partial title", async () => {
//     const response = await request(app)
//       .get("/api/search")
//       .query({
//         query: "i",
//         category: "Image"
//       })

//     expect(response.status).to.equal(200)
//     expect(response.body.category).to.equal("Image")
//     expect(response.body.results).to.have.length(3)
//   })

//   it("should search galleries by description", async () => {
//     const response = await request(app)
//       .get("/api/search")
//       .query({
//         query: "d1",
//         category: "Gallery"
//       })

//     expect(response.status).to.equal(200)
//     expect(response.body.category).to.equal("Gallery")
//     expect(response.body.results).to.have.length(1)
//     expect(response.body.results[0].name).to.equal("g1")
//   })

//   it("should search galleries by partial description", async () => {
//     const response = await request(app)
//       .get("/api/search")
//       .query({
//         query: "d",
//         category: "Gallery"
//       })

//     expect(response.status).to.equal(200)
//     expect(response.body.category).to.equal("Gallery")
//     expect(response.body.results).to.have.length(2)
//   })

//   it("should search users by username", async () => {
//     const response = await request(app)
//       .get("/api/search")
//       .query({
//         query: "u1",
//         category: "User"
//       })

//     expect(response.status).to.equal(200)
//     expect(response.body.category).to.equal("User")
//     expect(response.body.results).to.have.length(1)
//     expect(response.body.results[0].username).to.equal("u1")
//   })

//   it("should search users by partial username", async () => {
//     const response = await request(app)
//       .get("/api/search")
//       .query({
//         query: "u",
//         category: "User"
//       })

//     expect(response.status).to.equal(200)
//     expect(response.body.category).to.equal("User")
//     expect(response.body.results).to.have.length(2)
//   })

//   it("should use logical AND for more than one term", async () => {
//     const response = await request(app)
//       .get("/api/search")
//       .query({
//         query: "i2 t3",
//         category: "Image"
//       })

//     expect(response.status).to.equal(200)
//     expect(response.body.results).to.have.length(1)

//     const noResults = await request(app)
//       .get("/api/search")
//       .query({
//         query: "i2 i3",
//         category: "Image"
//       })

//     expect(noResults.body.results).to.have.length(0)
//   })

//   it("should search across all relevant fields", async () => {
//     // query images' tag/description, and user's bio
//     const responses = await Promise.all([
//       request(app).get("/api/search").query({ query: "i1t2", category: "Image" }),
//       request(app).get("/api/search").query({ query: "3d", category: "Image" }),
//       request(app).get("/api/search").query({ query: "2b", category: "User" })
//     ])

//     expect(responses[0].body.results[0].title).to.equal("i1")
//     expect(responses[1].body.results[0].title).to.equal("i3")
//     expect(responses[2].body.results[0].username).to.equal("u2")
//   })

//   it("should sort images by most likes", async () => {
//     const response = await request(app)
//       .get("/api/search")
//       .query({
//         query: "i",
//         category: "Image",
//         filter: "Most Likes"
//       })

//     expect(response.status).to.equal(200)
//     const results = response.body.results
//     expect(results).to.have.length(3)

//     // should be ordered by most likes first then descending
//     expect(results[0]._id).to.equal(testImage1._id.toString())
//     expect(results[1]._id).to.equal(testImage2._id.toString())
//     expect(results[2]._id).to.equal(testImage3._id.toString())
//   })

//   it("should sort galleries by most likes", async () => {
//     const response = await request(app)
//       .get("/api/search")
//       .query({
//         query: "g",
//         category: "Gallery",
//         filter: "Most Likes"
//       })

//     expect(response.status).to.equal(200)
//     const results = response.body.results
//     expect(results).to.have.length(2)
//     expect(results[0]._id).to.equal(testGallery1._id.toString())
//     expect(results[1]._id).to.equal(testGallery2._id.toString())
//   })

//   it("should ignore 'Most Likes' filter for users", async () => {
//     const response = await request(app)
//       .get("/api/search")
//       .query({
//         query: "u",
//         category: "User",
//         filter: "Most Likes"
//       })

//     expect(response.body.results.length).to.be.at.least(1)
//   })

//   it("should reject invalid category", async () => {
//     const response = await request(app)
//       .get("/api/search")
//       .query({
//         query: "test",
//         category: "invalid category"
//       })

//     expect(response.status).to.equal(404)
//     expect(response.body.message).to.include("Invalid category")
//   })

//   it("should be case insensitive", async () => {
//     const response = await request(app)
//       .get("/api/search")
//       .query({
//         query: "I3T3",
//         category: "Image"
//       })

//     expect(response.body.results[0]._id).to.equal(testImage3._id.toString())
//   })

//   it("should handle special characters in query", async () => {
//     const image = await Image.create({
//       title: "special characters",
//       description: "!@#$%^&*()_+",
//       posterId: testUser1._id,
//       width: 100,
//       height: 100
//     })

//     const response = await request(app)
//       .get("/api/search")
//       .query({
//         query: "$%^",
//         category: "Image"
//       })
//     expect(response.status).to.equal(200)
//     expect(response.body.results).to.have.length(1)

//     await Image.findByIdAndDelete(image)
//   })

//   it("should not show private images", async () => {
//     const response = await request(app)
//       .get("/api/search")
//       .query({
//         query: "Private",
//         category: "Image"
//       })

//     expect(response.status).to.equal(200)
//     expect(response.body.results).to.have.length(0)
//   })

//   it("should not show private galleries", async () => {
//     const response = await request(app)
//       .get("/api/search")
//       .query({
//         query: "private",
//         category: "Gallery"
//       })

//     expect(response.status).to.equal(200)
//     expect(response.body.results).to.have.length(0)
//   })

// })
