require('dotenv').config();
const express = require('express');
const app = express();
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser')
const session = require('express-session')

const AuthRoute = require('./Routes/Auth');

app.use(cookieParser());
app.use(session({
    secret: `${process.env.SECRET}`,
    saveUninitialized:true,
    resave:false
}))

app.use(helmet())

app.use(cors({
    origin: `${process.env.FRONTEND_PORT}`,
    credentials: true
}))

app.use('/auth',AuthRoute);

app.get('/',(req,res)=>{
    res.send('Home').status(200);
})

app.listen(process.env.BACKEND_PORT,()=>{
    console.log(`listening!`);
})
