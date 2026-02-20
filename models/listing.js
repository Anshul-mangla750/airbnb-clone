const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema({
    title:{
        type:String,
        required:true,
    },
    description:String,
    price:Number,
    image:{
        type:String,
        default:"https://unsplash.com/photos/a-puffin-is-perched-near-the-ocean-QN-9Fra1fWg" ,
    set : (v)=> v ===""? "https://unsplash.com/photos/a-puffin-is-perched-near-the-ocean-QN-9Fra1fWg" : v,
    },
    location:String,
    country:String,
   reviews:[
    {
        type:mongoose.Schema.Types.ObjectId,
        ref:"Review"
    }
   ]

});

const Listing = mongoose.model("Listing",listingSchema);
module.exports = Listing;