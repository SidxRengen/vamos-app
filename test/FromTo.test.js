require('dotenv').config();
const supertest = require('supertest');

const FromTo = require('../Routes/FromTo');
const mongoose = require("mongoose");


/* Connecting to the database before each test. */
beforeEach(async () => {
    await mongoose.connect(process.env.MONGO_URL);
  });
  
  /* Closing database connection after each test. */
  afterEach(async () => {
    await mongoose.connection.close();
  });

describe('POST /from-to',(done)=>{
    const user = {
        from:'test1',
        to:'test2',
        peeps:1,
        userId:'64d88412215c88c932ebb922'
    }
    it('should saves mongoDB',(done)=>{
        supertest(FromTo)
        .post('/from-to')
        .send(user)
        .expect(200,done);
    })
})