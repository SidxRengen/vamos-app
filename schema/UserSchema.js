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
    history:[
        {
            date:{
                type: Date,
                default: Date.now
            },
            from:{
                type: String,
                // required: true
            },
            to:{
                type: String,
                // required: true
            },
            peeps:{
                type:Number,
                default:1
            }
        }
    ]
})

const User = mongoose.model("User", UserSchema);
module.exports =  User ;