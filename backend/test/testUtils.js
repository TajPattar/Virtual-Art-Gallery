import { Image } from '../schemas/image.js';
import { User, UserPassword } from '../schemas/user.js';
import { Gallery } from '../schemas/gallery.js';
import { seed } from '../seed.js';

export const resetDatabaseNoSeed = async () => {
    await Promise.all([
        User.deleteMany({}),
        Image.deleteMany({}),
        Gallery.deleteMany({}),
        UserPassword.deleteMany({})
    ])
}

export const resetDatabase = async () => {
    await resetDatabaseNoSeed()
    await seed()
}

// ref: https://www.codu.co/articles/converting-an-image-to-a-data-uri-string-in-node-js-dznt83ha 
export function toDataUri(img, format) {
    // convert binary data to base64 encoded string
    const base64Image = Buffer.from(img).toString('base64');
    // complete data URI
    const uri = `data:image/${format};base64,${base64Image}`;
    return uri;
}
