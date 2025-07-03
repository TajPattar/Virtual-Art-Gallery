import mongoose from 'mongoose';
import { seed } from '../backend/seed.js';

before(async () => {
  const MONGO_URI = "mongodb://localhost:27017/virtualartgallery";
  await mongoose.connect(MONGO_URI);
  const db = mongoose.connection;
  db.on('error', error => console.error(error));
  db.once('open', async () => {
    console.log("Connected to database");
    await seed();
  });
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});
