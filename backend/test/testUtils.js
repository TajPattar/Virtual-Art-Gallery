import { Image } from '../schemas/image.js';
import { User } from '../schemas/user.js';
import { Gallery } from '../schemas/gallery.js';
import { seed } from '../seed.js';

export const resetDatabaseNoSeed = async () => {
    await Promise.all([
        User.deleteMany({}),
        Image.deleteMany({}),
        Gallery.deleteMany({})
    ])
}

export const resetDatabase = async () => {
    await resetDatabaseNoSeed()
    await seed()
}