// Reorder app.engine before app.set for view engine
const express = require("express");
const mongoose = require("mongoose");
const app = express();
const path = require("path");
const ejsMate = require("ejs-mate");
app.engine('ejs', ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const Listing = require("./models/listing");
const methodOverride = require("method-override");
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const Review = require("./models/review.js");
const { listingSchema } = require("./schema.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport =  require("passport") ;
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const sessionOption = {
  secret: "mysupersecretcode",
  resave: false,
  saveUninitialized: true,
  cookie:{
    expires:Date.now() + 1000 * 60 * 60 * 24 * 7,
    maxAge: 1000 * 60 * 60 * 24 * 7,
    httpOnly: true,
  }

};

app.use(session(sessionOption));
app.use(flash());


app.use(passport.initialize());
app.use(passport.session()); 
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
  res.locals.success = req.flash("success");
  next();
})

const joi = require("joi");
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

// Routes
app.get("/", (req, res) => {
  res.send("Working");
});


const validateListing = (req, res, next) => {
  let result = listingSchema.validate(req.body);
  if (result.error) {
    throw new ExpressError(400, result.error.message);
  } else {
    next();
  }
};
// index route
app.get("/listings", async (req, res) => {
  const allListings = await Listing.find({});
  res.render("./listings/index.ejs", { allListings });
});
// new route
app.get("/listing/new", (req, res) => {
  res.render("./listings/new.ejs");
});

// show route
app.get("/listings/:id", async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  res.render("./listings/show.ejs", { listing });
});
// create route
app.post(
  "/listings",
  validateListing,
  wrapAsync(async (req, res, next) => {
    // let {title,description ,image ,price,location ,country}= req.body;

    const newListing = new Listing(req.body);
    await newListing.save();

    req.flash("success", "new listing created");
    res.redirect("/listings");
  })
);

// edit route
app.get("/listings/:id/edit", async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  res.render("./listings/edit.ejs", { listing });
});
// update route

app.put(
  "/listings/:id",
  validateListing,
  wrapAsync(async (req, res) => {
    let { id } = req.params;
   
    await Listing.findByIdAndUpdate(id, { ...req.body });
    res.redirect(`/listings/${id}`);
  })
);

// delete route
app.delete(
  "/listings/:id",
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    res.redirect("/listings");
  })
);

// reviews
// post route
app.post(
  "/listings/:id/reviews",
  wrapAsync(async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    let newReview = new Review(req.body.review);

    listing.reviews.push(newReview);
    await newReview.save();
    await listing.save();
    console.log("new review saved");
    res.send("new review saved");
  })
);

// app.use("/", (req, res, next) => {
//   next(new ExpressError(404, "page not found"));
// });
app.use((err, req, res, next) => {
  let { status = 500, message = "something went wrong " } = err;

  res.status(status).render("error.ejs", { message });
  //     res.status(status).send(message);
  // });
});
// Start server
app.listen(8080, () => {
  console.log("Server is listening on port 8080");
});
