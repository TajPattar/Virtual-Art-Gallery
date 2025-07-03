import mongoose from 'mongoose';
import { seed } from '../seed.js';

// make suite structure based on: https://stackoverflow.com/questions/26107027/running-mocha-setup-before-each-suite-rather-than-before-each-test
export function makeSuite(name, tests) {
  describe(name, function() {
    before(async function() {
      // const MONGO_URI = "mongodb://mongodb:27017/virtualartgallery-test";
      const MONGO_URI = "mongodb://localhost:27017/virtualartgallery-test" // this is running with local db
      try {
        await mongoose.connect(MONGO_URI)
        console.log("connected to db")
        await seed()
      } catch (error) {
        console.log(error)
      }
    });
    tests();
    after(async function () {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    });
  });
}