import app from '../app.js';
import chai from 'chai';
import request from 'supertest';
import { makeSuite } from './setupTests.js';
import fs from 'fs'

const expect = chai.expect;
const mlBackendUrl = process.env.TEST_ML_URL

// TODO: declare this in a better way
const staticImageUrl = "http://localhost:5001/api/static"

// ref: https://www.codu.co/articles/converting-an-image-to-a-data-uri-string-in-node-js-dznt83ha 
function toDataUri(imgPath) {
    // Read data
    const bitmap = fs.readFileSync(imgPath);

    // convert binary data to base64 encoded string
    const base64Image = Buffer.from(bitmap).toString('base64');

    // Get image file extension
    const ext = imgPath.split('.').pop();

    // complete data URI
    const uri = `data:image/${ext};base64,${base64Image}`;

    return uri;
}

makeSuite('Test getImagePositions', function () {
    let inputImages;
    let allImages;
    let galleryId;
    let refImage;
    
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
            imageUrl: staticImageUrl + img.imageId.imageUrl,
            width: img.width,
            height: img.height
        }))
        
        refImage = toDataUri('./public/example2.png')
    });

    // NOTE: extra fields are ignored by api as per standard of most requests
    describe('POST imgPositionsTheme', () => {
        // NOTE: this may take a while if there are many images and potentially exceed timeout; try to minimize number of images
        it("Valid input images", async function () {
            const response = await request(mlBackendUrl).post(`/imgPositionsTheme/`).send({inputImages})
            expect(response.status).to.equal(200);
            // position is non-deterministic, but check that image id, size and rotation are unchanged (for now)
            // also ensuring order of images remains the same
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
            const response = await request(mlBackendUrl).post(`/imgPositionsTheme/`).send({inputImages: inputImages.slice(0,1)})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message').and.include(`Input images length must be greater than 1.`);
        });

        it('invalid input: missing field in body "inputImages"', async function () {
            const response = await request(mlBackendUrl).post(`/imgPositionsTheme/`).send({images: inputImages})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.deep.include("Request body must contain field(s): `inputImages.`");
        });

        it('invalid input: input images have improper fields (non-number width)', async function () {
            let invalidImage = {...inputImages[0], width:"apple"}
            let invalidInputImages = [...inputImages, invalidImage]
            const response = await request(mlBackendUrl).post(`/imgPositionsTheme/`).send({inputImages: invalidInputImages})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message')
            // the format looks a bit strange, but validation errors take the form of arrays for each validated field
            expect(response.body.message).to.deep.include({width: [`A valid number is required.`]});
        });

        it('invalid input: input images have missing fields (missing height)', async function () {
            let invalidImage = {
                imageId: inputImages[0].imageId,
                imageUrl: inputImages[0].imageUrl,
                width: inputImages[0].width
            }
            let invalidInputImages = [...inputImages, invalidImage]
            const response = await request(mlBackendUrl).post(`/imgPositionsTheme/`).send({inputImages: invalidInputImages})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.deep.include({height: ["This field is required."]});
        });

        it('invalid input: input images have improper fields (negative width)', async function () {
            let invalidImage = {
                ...inputImages[0],
                width: -1
            }
            let invalidInputImages = [...inputImages, invalidImage]
            const response = await request(mlBackendUrl).post(`/imgPositionsTheme/`).send({inputImages: invalidInputImages})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.deep.include({width: ["Width must be greater than 0."]});
        });

        it('invalid input: input images have improper fields (incorrect image URL format)', async function () {
            let invalidImage = {
                ...inputImages[0],
                imageUrl: "nonexistent.com"
            }
            let invalidInputImages = [...inputImages, invalidImage]
            const response = await request(mlBackendUrl).post(`/imgPositionsTheme/`).send({inputImages: invalidInputImages})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.deep.include({imageUrl: ["Enter a valid URL."]});
        });

        it('not found: image url resource not found', async function () {
            let invalidImage = {
                ...inputImages[0],
                imageUrl: "http://localhost:5001/api/static/nonexistentImage.png"
            }
            let invalidInputImages = [...inputImages, invalidImage]
            const response = await request(mlBackendUrl).post(`/imgPositionsTheme/`).send({inputImages: invalidInputImages})
            expect(response.status).to.equal(404);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.include("Not Found");
        });
    })

    describe('POST imgPositionsKmeans', () => {
        // NOTE: this may take a while if there are many images and potentially exceed timeout; try to minimize number of images
        it("Valid input images: several images", async function () {
            const response = await request(mlBackendUrl).post(`/imgPositionsKmeans/`).send({inputImages, refImage})
            expect(response.status).to.equal(200);
            // position is non-deterministic, but check that image id, size and rotation are unchanged (for now)
            // also ensuring order of images remains the same
            response.body.map((img, index) => {
                expect(img.imageId).to.deep.equal(inputImages[index].imageId)
                expect(img.width).to.equal(inputImages[index].width)
                expect(img.height).to.equal(inputImages[index].height)
                expect(img.rotation).to.equal(allImages[index].rotation)
                expect(img.positionX).to.not.deep.equal(undefined)
                expect(img.positionY).to.not.deep.equal(undefined)
            })
        });

        // this looks strange, but technically doesn't need many images to function, unlike TSNE 
        // it just feels unecessary
        it('Valid input images: 1 image', async function () {
            const response = await request(mlBackendUrl).post(`/imgPositionsKmeans/`).send({inputImages: inputImages.slice(0,1), refImage})
            expect(response.status).to.equal(200);
            response.body.map((img, index) => {
                expect(img.imageId).to.deep.equal(inputImages[index].imageId)
                expect(img.width).to.equal(inputImages[index].width)
                expect(img.height).to.equal(inputImages[index].height)
                expect(img.rotation).to.equal(allImages[index].rotation)
                expect(img.positionX).to.not.deep.equal(undefined)
                expect(img.positionY).to.not.deep.equal(undefined)
            })
        });

        it('invalid input images: 0 images', async function () {
            const response = await request(mlBackendUrl).post(`/imgPositionsKmeans/`).send({inputImages: [], refImage})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.deep.include("Must have at least 1 input image.");
        });

        it('invalid input images: blank ref image', async function () {
            const blankRefImage = toDataUri('./public/blank.png')
            const response = await request(mlBackendUrl).post(`/imgPositionsKmeans/`).send({inputImages, refImage: blankRefImage})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.deep.include("Must have at least 1 colour on the canvas (other than white).");
        });

        it('invalid input: missing field in body "refImage', async function () {
            const response = await request(mlBackendUrl).post(`/imgPositionsKmeans/`).send({images: inputImages})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.deep.include("Request body must contain field(s): `inputImages`, `refImage`");
        });

        it('invalid input: input images have improper fields (non-number width)', async function () {
            let invalidImage = {...inputImages[0], width:"apple"}
            let invalidInputImages = [...inputImages, invalidImage]
            const response = await request(mlBackendUrl).post(`/imgPositionsKmeans/`).send({inputImages: invalidInputImages, refImage})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.deep.include({width: [`A valid number is required.`]});
        });

        it('invalid input: input images have missing fields (missing height)', async function () {
            let invalidImage = {
                imageId: inputImages[0].imageId,
                imageUrl: inputImages[0].imageUrl,
                width: inputImages[0].width
            }
            let invalidInputImages = [...inputImages, invalidImage]
            const response = await request(mlBackendUrl).post(`/imgPositionsKmeans/`).send({inputImages: invalidInputImages, refImage})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.deep.include({height: ["This field is required."]});
        });

        it('invalid input: input images have improper fields (negative width)', async function () {
            let invalidImage = {
                ...inputImages[0],
                width: -1
            }
            let invalidInputImages = [...inputImages, invalidImage]
            const response = await request(mlBackendUrl).post(`/imgPositionsKmeans/`).send({inputImages: invalidInputImages, refImage})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.deep.include({width: ["Width must be greater than 0."]});
        });

        it('invalid input: input images have improper fields (incorrect image URL format)', async function () {
            let invalidImage = {
                ...inputImages[0],
                imageUrl: "nonexistent.com"
            }
            let invalidInputImages = [...inputImages, invalidImage]
            const response = await request(mlBackendUrl).post(`/imgPositionsKmeans/`).send({inputImages: invalidInputImages, refImage})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.deep.include({imageUrl: ["Enter a valid URL."]});
        });

        it('not found: input image url resource not found', async function () {
            let invalidImage = {
                ...inputImages[0],
                imageUrl: "http://localhost:5001/api/static/nonexistentImage.png"
            }
            let invalidInputImages = [...inputImages, invalidImage]
            const response = await request(mlBackendUrl).post(`/imgPositionsKmeans/`).send({inputImages: invalidInputImages, refImage})
            expect(response.status).to.equal(404);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.include("Not Found");
        });

        it('invalid input: input images have improper fields (incorrect image URL format)', async function () {
            let invalidImage = {
                ...inputImages[0],
                imageUrl: "nonexistent.com"
            }
            let invalidInputImages = [...inputImages, invalidImage]
            const response = await request(mlBackendUrl).post(`/imgPositionsTheme/`).send({inputImages: invalidInputImages, refImage})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.deep.include({imageUrl: ["Enter a valid URL."]});
        });

        it('not found: image url resource not found', async function () {
            let invalidImage = {
                ...inputImages[0],
                imageUrl: "http://localhost:5001/api/static/nonexistentImage.png"
            }
            let invalidInputImages = [...inputImages, invalidImage]
            const response = await request(mlBackendUrl).post(`/imgPositionsTheme/`).send({inputImages: invalidInputImages, refImage})
            expect(response.status).to.equal(404);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.include("Not Found");
        });

        it('invalid input: refImage is of improper format (incorrect image format)', async function () {
            const response = await request(mlBackendUrl).post(`/imgPositionsKmeans/`).send({inputImages, refImage: "iawgbeiauldbakjbw"})
            expect(response.status).to.equal(400);
            expect(response.body).to.have.property('message')
            expect(response.body.message).to.deep.include("Cannot open and read refImage. Make sure it is in the correct format.");
        });

    })
});
