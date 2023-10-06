require('dotenv').config();
const supertest = require('supertest');

const AuthRoute = require('../Routes/Auth');
const generateVerificationCode = require('../Routes/Auth');
const mongoose = require("mongoose");


/* Connecting to the database before each test. */
beforeEach(async () => {
    await mongoose.connect(process.env.MONGO_URL);
  });
  
  /* Closing database connection after each test. */
  afterEach(async () => {
    await mongoose.connection.close();
  });

test('generateVerificationCode to be String',()=>{
    const result = generateVerificationCode();
    expect(typeof result).toBe('string')
})

describe('POST /auth/signup',()=>{
    const user = {
        username: 'test',
        email:'test@gmail.com',
        password:'test',
        enrollment: 21112020,
        phone: 1234567890,
        branch:"test",
        year:1,
        degree:"btech",
    }
    it('responds with a json', (done)=>{
       supertest(AuthRoute)
        .post('/auth/signup')
        .send(user)
        .expect((res)=>{
            res.body.id='testId'
        })
        .expect(200,{...user,id:'test'},done)
    })
})
