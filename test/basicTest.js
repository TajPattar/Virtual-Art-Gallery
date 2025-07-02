import './setupTests.js';
import app from '../backend/app.js';
import chai from 'chai';
import request from 'supertest';

const expect = chai.expect;

describe("base test to see if mocha is working", () => {
  it("should always succeed", () => {
    expect(2).to.equal(2);
  });
});
