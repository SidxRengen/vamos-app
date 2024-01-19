require('dotenv').config();
const express = require('express');
const app = express();
const cors = require('cors');
const helmet = require('helmet');
// const cookieParser = require('cookie-parser')
// const session = require('express-session')
const mongoose = require('mongoose');
const FromToRoute = require('./Routes/FromTo')

mongoose.set("strictQuery",false);
mongoose.connect(process.env.MONGO_URL, {useUnifiedTopology:true, useNewUrlParser:true}).then(()=>{
    // console.log("connected!");
})

const AuthRoute = require('./Routes/Auth');
const DriverRoute = require('./Routes/Driver');

// app.use(cookieParser());
// app.use(session({
//     secret: `${process.env.SECRET}`,
//     saveUninitialized:true,
//     resave:false
// }))

app.use(helmet())
app.use(express.json());
// app.use(cors({
//     origin: `${process.env.FRONTEND_PORT}`,
//     credentials: true
// }))
app.use(cors());

app.use('/auth',AuthRoute);
app.use('/from-to',FromToRoute);
app.use('/drivers',DriverRoute);

app.get('/',(req,res)=>{
    res.send({home:"True"}).status(200);
})

app.listen(process.env.BACKEND_PORT,()=>{
    console.log(`listening!`);
})

module.exports = app;
