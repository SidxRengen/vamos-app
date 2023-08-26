require("dotenv").config();
const mongoose = require("mongoose");
const { Schema } = mongoose;

const HistorySchema = new Schema({
    _id: {type:String, required:true},
    history:[
        {
            date:{
                type: Date,
                default: Date.now
            },
            from:{
                type: String,
            },
            to:{
                type: String,
            },
            peeps:{
                type:Number,
                default:1
            }
        }
    ]
})

const History = mongoose.model("History", HistorySchema);
module.exports =  History ;