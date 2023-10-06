require("dotenv").config();
const mongoose = require("mongoose");
const { Schema } = mongoose;

const UserSchema = new Schema({
    username: {
        type: String, 
        required: true
    },
    password:{
        type:String,
        required: true
    },
    email:{
        type:String,
        required: true
    },
    phone:{
        type:Number,
        require:true
    },
    enrollment:{
        type:Number,
        required: true
    },
    year:{
        type:Number,
        required:true
    },
    branch:{
        type:String,
        required:true
    },
    degree:{
        type:String,
        required:true
    }
})

const User = mongoose.model("User", UserSchema);
module.exports =  User ;