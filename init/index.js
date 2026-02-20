const mongoose = require("mongoose");
const initData = require("./data.js");
const  Listing = require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
// Connect to MongoDB
async function main() {
    try {
        await mongoose.connect(MONGO_URL);
        console.log("Connection successful");
    } catch (err) {
        console.error("MongoDB connection error:", err);
    }
}
main();


const initDB = async ()=>{
   await Listing.deleteMany({});
   await Listing.insertMany(initData.data);
   console.log("data was initialized");
}
initDB();