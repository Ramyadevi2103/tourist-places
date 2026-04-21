const express = require("express");
const router = express.Router();

const Place = require("../models/Place");
const upload = require("../middleware/upload");
const cloudinary = require("../config/cloudinary");

// GET ALL PLACES 
router.get("/", async (req, res) => {
  try {
    const places = await Place.find();
    res.json(places);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ADD PLACE
router.post("/add", upload.single("image"), async (req, res) => {
  try {
    console.log(req.file); // debug

    const newPlace = new Place({
      name: req.body.name,
      description: req.body.description,
      image: req.file.path, // ✅ IMPORTANT FIX
    });

    await newPlace.save();

    res.status(201).json(newPlace);
  } catch (error) {
    console.error("ADD ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

// GET SINGLE PLACE
router.get("/:id", async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);

    if (!place) {
      return res.status(404).json({ message: "Place not found" });
    }

    res.json(place);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE PLACE
router.delete("/:id", async (req, res) => {
  try {
    const deletedPlace = await Place.findByIdAndDelete(req.params.id);

    if (!deletedPlace) {
      return res.status(404).json({ message: "Place not found" });
    }

    res.json({ message: "Place deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// UPDATE place
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    let updatedData = {
      name: req.body.name,
      description: req.body.description,
    };

    if (req.file) {
      updatedData.image = req.file.path; // ✅ FIX
    }

    const updatedPlace = await Place.findByIdAndUpdate(
      req.params.id,
      updatedData,
      { returnDocument: "after" }
    );

    res.json(updatedPlace);
  } catch (error) {
    console.error("UPDATE ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

// LIKE PLACE 
router.put("/like/:id", async (req, res) => {
  try {
    const { userId } = req.body;

    const place = await Place.findById(req.params.id);

    if (!place) {
      return res.status(404).json({ message: "Place not found" });
    }

    // 🔥 IMPORTANT: Ensure likes array exists
    if (!place.likes) {
      place.likes = [];
    }

    // Toggle logic
    if (place.likes.includes(userId)) {
      // UNLIKE
      place.likes = place.likes.filter(id => id !== userId);
    } else {
      // LIKE
      place.likes.push(userId);
    }

    await place.save();

    res.json(place);
  } catch (error) {
    console.error("LIKE ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});


// ADD REVIEW 
router.post("/review/:id", async (req, res) => {
  try {
    const { user, userId, comment, rating } = req.body;

    const place = await Place.findById(req.params.id);

    place.reviews.push({
      user,
      userId,
      comment,
      rating
    });

    await place.save();

    res.json(place);
  } catch (error) {
    console.error("REVIEW ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE REVIEW 
router.delete("/review/:placeId/:reviewId",async (req, res) => {
  try {
    const { placeId, reviewId } = req.params;

    const place = await Place.findById(placeId);

    place.reviews = place.reviews.filter(
      (r) => r._id.toString() !== reviewId
    );

    await place.save();

    res.json(place);
  } catch (error) {
    console.error("DELETE REVIEW ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

router.put("/review/:placeId/:reviewId", async (req, res) => {
  try {
    const { placeId, reviewId } = req.params;
    const { comment, rating } = req.body;

    const place = await Place.findById(placeId);

    const review = place.reviews.id(reviewId);

    review.comment = comment;
    review.rating = rating;

    await place.save();

    res.json(place);
  } catch (error) {
    console.error("EDIT REVIEW ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;