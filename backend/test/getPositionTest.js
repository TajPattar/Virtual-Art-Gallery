import app from '../app.js';
import chai from 'chai';
import request from 'supertest';
import { makeSuite } from './setupTests.js';

const expect = chai.expect;

makeSuite('Test getImagePositions', function () {
    let inputImages;
    let allImages;
    let galleryId;
    
    before(async () => {
        // grab some images in a gallery as sample images
        const galleryRes = await request(app).get(`/api/galleries/`);
        expect(galleryRes.status).to.equal(200);
        galleryId = galleryRes.body[0]._id

        // need to refetch again, because all galleries doesn't populate images by default
        // TODO: make sure that the gallery being grabbed actually has images
        const imagesRes = await request(app).get(`/api/galleries/` + galleryId);
        expect(imagesRes.status).to.equal(200);
        allImages = imagesRes.body.images
        inputImages = allImages.map(img => ({
            imageId: img.imageId._id,
            imageUrl: "http://localhost:5001/api/static" + img.imageId.imageUrl,
            width: img.width,
            height: img.height
        }))
    });

  describe('POST imgPositionsTheme', () => {
        // WARNING: this may take a while if there are many images and potentially exceed timeout; try to minimize number of images
        it("Valid input images", async function () {
            const response = await request('http://localhost:8000').post(`/imgPositionsTheme/`).send({inputImages})
            expect(response.status).to.equal(200);
            // position is non-deterministic, but check that image id, size and rotation are unchanged (for now)
            console.log(allImages)
            response.body.map((img, index) => {
                expect(img.imageId).to.deep.equal(inputImages[index].imageId)
                expect(img.width).to.equal(inputImages[index].width)
                expect(img.height).to.equal(inputImages[index].height)
                expect(img.rotation).to.equal(allImages[index].rotation)
                expect(img.positionX).to.not.deep.equal(undefined)
                expect(img.positionY).to.not.deep.equal(undefined)
            })
        });

        it('invalid input: less than 2 images supplied', async function () {
            const response = await request('http://localhost:8000').post(`/imgPositionsTheme/`).send({inputImages: inputImages.slice(0,1)})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message').and.include(`Input images length must be greater than 1.`);
        });

        it('invalid input: input images have improper fields (non-number width)', async function () {
            let invalidImage = {...inputImages[0], width:"apple"}
            let invalidInputImages = [...inputImages, invalidImage]
            console.log(invalidInputImages)
            const response = await request('http://localhost:8000').post(`/imgPositionsTheme/`).send({inputImages: invalidInputImages})
            expect(response.status).to.equal(400);
            console.log(response.body)
            expect(response.body).to.have.property('message')
            // the format looks a bit strange, but validation errors take the form of arrays for each validated field
            expect(response.body.message).to.deep.include({width: [`A valid number is required.`]});
        });

        it('invalid input: input images have missing fields (missing width)', async function () {
            let invalidImage = {
                imageId: inputImages[0].imageId,
                imageUrl: inputImages[0].imageUrl,
                height: inputImages[0].height
            }
            let invalidInputImages = [...inputImages, invalidImage]
            console.log(invalidInputImages)
            const response = await request('http://localhost:8000').post(`/imgPositionsTheme/`).send({inputImages: invalidInputImages})
            expect(response.status).to.equal(400);
            console.log(response.body)
            expect(response.body).to.have.property('message')
            // the format looks a bit strange, but validation errors take the form of arrays for each validated field
            expect(response.body.message).to.deep.include({width: ["This field is required."]});
        });
        
        // note: extra fields are ignored as per standard of most requests

        it('invalid input: input images have missing fields (negative width)', async function () {
            let invalidImage = {
                ...inputImages[0],
                width: -1
            }
            let invalidInputImages = [...inputImages, invalidImage]
            console.log(invalidInputImages)
            const response = await request('http://localhost:8000').post(`/imgPositionsTheme/`).send({inputImages: invalidInputImages})
            expect(response.status).to.equal(400);
            console.log(response.body)
            expect(response.body).to.have.property('message')
            // the format looks a bit strange, but validation errors take the form of arrays for each validated field
            expect(response.body.message).to.deep.include({width: ["Width must be greater than 0."]});
        });

        it('invalid input: image url resource not found', async function () {
            let invalidImage = {
                ...inputImages[0],
                imageUrl: "http://localhost:5001/api/static/nonexistentImage.png"
            }
            let invalidInputImages = [...inputImages, invalidImage]
            console.log(invalidInputImages)
            const response = await request('http://localhost:8000').post(`/imgPositionsTheme/`).send({inputImages: invalidInputImages})
            expect(response.status).to.equal(404);
            console.log(response.body)
            expect(response.body).to.have.property('message')
            // the format looks a bit strange, but validation errors take the form of arrays for each validated field
            expect(response.body.message).to.include("Not Found");
        });
    })
});
