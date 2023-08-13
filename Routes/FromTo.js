require('dotenv').config();
const express = require('express');
const FromToRoute = express.Router();
const {sign, verify} = require('jsonwebtoken')

FromToRoute.post('/from-to',async(req,res)=>{

})