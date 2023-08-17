require('dotenv').config();
const express = require('express');
const FromToRoute = express.Router();
// const { verify} = require('jsonwebtoken')
const User = require('../schema/UserSchema')

FromToRoute.post('/',async(req,res)=>{
    const {from, to, userId, peeps} = req.body;
    // const token = req.cookies.jsonwebtoken;
    try{
        // const user = await User.findOne({});
        // verify(token, process.env.SECRET,async(err,decoded)=>{
        //     if(err){
        //         console.log(err);
        //     }else{
                // const user = await User.findById(decoded.userId);
                const user = await User.findById(userId);
                const history = {
                    from,
                    to,
                    peeps
                }
                user.history.push(history);
                user.save();
                res.send(user);
                // console.log(decoded.userId);
        //     }
        // });
    }catch(err){
        console.log("error");
        res.sendStatus(400)
    }
    
})

module.exports = FromToRoute;
