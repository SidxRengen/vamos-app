require('dotenv').config();
const express = require('express');
const FromToRoute = express.Router();
<<<<<<< HEAD
const {sign, verify} = require('jsonwebtoken')

FromToRoute.post('/from-to',async(req,res)=>{

})
=======
const {verify} = require('jsonwebtoken')
const User = require('../schema/UserSchema')

FromToRoute.post('/',async(req,res)=>{
    const {from, to} = req.body;
    const token = req.cookies.jsonwebtoken;
    try{
        // const user = await User.findOne({});
        verify(token, process.env.SECRET,(err,decoded)=>{
            if(err){
                console.log(err);
            }else{
                console.log(decoded);
            }
        });
    }catch(err){
        console.log("error");
        res.sendStatus(400)
    }
    
})

module.exports = FromToRoute;
>>>>>>> 8b01ea5 (done with integrating backend)
