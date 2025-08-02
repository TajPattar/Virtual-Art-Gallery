import chai from 'chai';
import request from 'supertest';
import { makeSuite } from './setupTests.js';
import { toDataUri } from './testUtils.js';
import app from '../app.js';

const expect = chai.expect;
const mlBackendUrl = process.env.TEST_ML_URL

makeSuite('Test generateImageInfo', function () {
    const baseTags = ["star", "black", "dog", "cat", "whatever", "blue", "red", "green", "yellow"];
    let refImage
    let refScreenshot
    
    before(async function () {
        let refImageRes = await request(app).get(`/api/static/example2.png`);
        expect(refImageRes.status).to.equal(200);
        refImage = toDataUri(refImageRes.body, 'png');
        
        refImageRes = await request(app).get(`/api/static/mockImage3.png`);
        expect(refImageRes.status).to.equal(200);
        refScreenshot = toDataUri(refImageRes.body, 'png');
    });
        
    describe('POST imgInfoGenerator', () => {
        it("Valid generation drawing", async function () {
            const response = await request(mlBackendUrl).post(`/imgInfoGenerator/`).send({"img" : refImage, "tags": baseTags})
            expect(response.status).to.equal(200);
            console.log(response.body)
            expect(response.body).to.have.property('title').and.include(`The Shape Of A Star`);
            expect(response.body).to.have.property('description').and.include(`a black star with a white background`);
            expect(response.body.tags).to.satisfy(tags => [ 'star', 'green', 'black'].some(tag => tags.includes(tag)));
        });
        
        it("Valid generation screenshot", async function () {
            const response = await request(mlBackendUrl).post(`/imgInfoGenerator/`).send({"img" : refScreenshot, "tags": baseTags})
            expect(response.status).to.equal(200);
            console.log(response.body)
            expect(response.body).to.have.property('title').and.include(`The Words In Different Languages`);
            expect(response.body).to.have.property('description').and.include(`a white background with red and black text`);
            expect(response.body.tags).to.satisfy(tags => [ 'text', 'white', 'languages', 'words' ].some(tag => tags.includes(tag)));
        });
        
        it("missing tags and image input", async function () {
            const response = await request(mlBackendUrl).post(`/imgInfoGenerator/`).send({})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message').and.include('Request body must contain field(s): `img`, `tags`');
        });

        it("missing image input", async function () {
            const response = await request(mlBackendUrl).post(`/imgInfoGenerator/`).send({"tags": baseTags})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message').and.include('Request body must contain field(s): `img`, `tags`');
        });
        
        it("invalid image input", async function () {
            const response = await request(mlBackendUrl).post(`/imgInfoGenerator/`).send({"img" : "invalidImage", "tags": baseTags})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message').and.include(`Cannot open and read image. Make sure it is in the correct format (base 64 encoding or uploaded to backend).`);
        });
        
        it("missing tags input", async function () {
            const response = await request(mlBackendUrl).post(`/imgInfoGenerator/`).send({"img" : refImage})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message').and.include('Request body must contain field(s): `img`, `tags`');
        });

        it("empty tags array", async function () {
            const response = await request(mlBackendUrl).post(`/imgInfoGenerator/`).send({"img": refImage, "tags": []})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message').and.include('Tags must be a valid array.');
        });
        
        it("tags array below 5 items", async function () {
            const response = await request(mlBackendUrl).post(`/imgInfoGenerator/`).send({"img": refImage, "tags": ["dog", "cat", "whatever"]})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message').and.include('Tags must be a valid array.');
        });

        it("tags is not an array", async function () {
            const response = await request(mlBackendUrl).post(`/imgInfoGenerator/`).send({"img": refImage, "tags": "dog, cat, whatever"})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message').and.include('Tags must be a valid array.');
        });

    })
    
});
