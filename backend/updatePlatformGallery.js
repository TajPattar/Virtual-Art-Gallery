import waitOn from 'wait-on';
import { Gallery } from './schemas/gallery.js';
import { Image } from './schemas/image.js';

function prepareMLInput(rawImages) {
  const inputImages = rawImages.map(img => (
    {
      imageId: img._id + "",
      imageUrl: process.env.STATIC_IMAGES_URL + img.imageUrl,
      width: 10 * img.width/img.height,
      height: 10
    }
  ))
  return inputImages
}

function applyMLOutput(output, rawImages) {
  return rawImages.map((image, index) => {
    return({
      imageId: image,
      rotation: output[index].rotation,
      positionX: output[index].positionX,
      positionY: output[index].positionY,
      positionZ: output[index].positionZ,
      width: output[index].width,
      height: output[index].height
    })
  })
}

const postImagePositionsTheme = async (data) => {
  const response = await fetch(
    `${process.env.TEST_ML_URL}/imgPositionsTheme/`,
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify(data),
    }
  );
  return response.json();
};

const fetchImgPositionsTheme = async (rawImages) => {
  const inputImages = prepareMLInput(rawImages)
  const response = await postImagePositionsTheme({
    inputImages
  });
  if (response.message) {
    throw new Error(response.message)
  }
  return applyMLOutput(response, rawImages)
}

export async function updatePlatformGallery() {
    console.log("Recalculating platform image positions...")
    try {
        // make sure the ml backend is up
        await waitOn({resources: [process.env.TEST_ML_URL]})
        // get all images in the platform gallery
        const platformImages = await Image.find({"inPlatformGallery": true})
        
        let finalImages = []
        if (platformImages.length === 1) {
          finalImages = [{
              imageId: platformImages[0],
              rotation: 0,
              positionX: 0,
              positionY: 0,
              positionZ: 0,
              width: 10 * platformImages[0].width/platformImages[0].height,
              height: 10
          }]
        } else if (platformImages.length >= 2) {
          // query ml backend for positions
          finalImages = await fetchImgPositionsTheme(platformImages) 
        }
        // get platform gallery
        const platformGallery = await Gallery.findById(process.env.PLATFORM_GALLERY_ID)
        platformGallery.images = finalImages
        await platformGallery.save()
    }
    catch (err) {
        console.log(err)
    }
}