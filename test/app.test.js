require('dotenv').config();
const supertest = require('supertest');

const app = require('../app');
const mongoose = require("mongoose");
const requestwithSupertest = supertest(app);

/* Connecting to the database before each test. */
beforeEach(async () => {
    await mongoose.connect(process.env.MONGO_URL);
  });
  
  /* Closing database connection after each test. */
  afterEach(async () => {
    await mongoose.connection.close();
  });

test('GET "/" returns hi', async()=>{
    const res = await requestwithSupertest.get('/');
    expect(res.status).toEqual(200);
    expect(res.type).toEqual(expect.stringContaining('json'));
    expect(res.body).toEqual({home:"True"});
})