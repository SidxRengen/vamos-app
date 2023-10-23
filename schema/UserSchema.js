require("dotenv").config();
const mongoose = require("mongoose");
const { Schema } = mongoose;

const UserSchema = new Schema({
    username: {
        type: String, 
        required: true
    },
    email:{
        type:String,
        required: true
    },
    phone:{
        type:String,
        require:true
    },
    enrollment:{
        type:String,
        required: true
    },
    year:{
        type:String,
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