require('dotenv').config();
const express = require('express');
const FromToRoute = express.Router();
const History = require('../schema/History')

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
                const userHistory = await History.findOne({_id:userId});
                console.log(userHistory);
                const history = {
                    from,
                    to,
                    peeps
                }
                userHistory.history.push(history);
                userHistory.save();
                res.send(userHistory);
                // console.log(decoded.userId);
        //     }
        // });
    }catch(err){
        console.log(err);
        res.sendStatus(400)
    }
    
})

module.exports = FromToRoute;
