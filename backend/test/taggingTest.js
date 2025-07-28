import chai from 'chai';
import request from 'supertest';
import { makeSuite } from './setupTests.js';
import app from '../app.js';

const expect = chai.expect;
const mlBackendUrl = process.env.TEST_ML_URL
const staticImageUrl = process.env.STATIC_IMAGES_URL

// ref: https://www.codu.co/articles/converting-an-image-to-a-data-uri-string-in-node-js-dznt83ha 
function toDataUri(img, format) {
    // convert binary data to base64 encoded string
    const base64Image = Buffer.from(img).toString('base64');
    // complete data URI
    const uri = `data:image/${format};base64,${base64Image}`;
    return uri;
}

makeSuite('Test generateImageInfo', function () {
    const baseTags = ["star", "black", "dog", "cat", "whatever", "blue", "red", "green", "yellow"];
    let refImage
    
    before(async function () {
        const refImageRes = await request(app).get(`/api/static/example2.png`);
        expect(refImageRes.status).to.equal(200);
        refImage = toDataUri(refImageRes.body, 'png');
    });
        
    describe('POST imgInfoGenerator', () => {
        it("Valid generation", async function () {
            const response = await request(mlBackendUrl).post(`/imgInfoGenerator/`).send({"img" : refImage, "tags": baseTags})
            expect(response.status).to.equal(200);
            expect(response.body).to.have.property('title').and.include(`star green`);
            expect(response.body).to.have.property('description').and.include(`a black star with a white background`);
            expect(response.body.tags).to.satisfy(tags => [ 'star', 'green', 'black', 'blue', 'dog' ].some(tag => tags.includes(tag)));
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
            expect(response.body).to.have.property('message').and.include(`Cannot open and read image. Make sure it is in the correct format (base 64 encoding).`);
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
