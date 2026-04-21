const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  user: String,      // user name
  userId: String,       // store user id
  comment: String,
  rating: Number
});

const placeSchema = new mongoose.Schema({
  name: String,
  location: String,
  description: String,

  image: String,

  likes: [
    {
      type: String
    }
  ],

  likedUsers: [String], 

  reviews: [reviewSchema],

  avgRating: {
    type: Number,
    default: 0
  }

}, { timestamps: true });

module.exports = mongoose.model("Place", placeSchema);