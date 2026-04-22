import { useState } from "react";
import React from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { FaHeart } from "react-icons/fa";

import "../index.css"

const PlaceList = ({ places, fetchPlaces, setPlaces, setEditPlace, loading }) => {
  const [reviewData, setReviewData] = useState({});
  const [animatingId, setAnimatingId] = useState(null);
  const [hoverRating, setHoverRating] = useState({});
  const [editingReview, setEditingReview] = useState(null);

  const userId = "user123";
  const user = "Ramya";

  // Delete function
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete?");
    if (!confirmDelete) return;

    try {
      await axios.delete(`https://tourist-backend-8ey4.onrender.com/api/places/${id}`);
      fetchPlaces(); //refresh list after delete
      toast.success("Place deleted successfully!!");
    } catch (error) {
      console.error(error);
      toast.error("Delete failed. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-4">
        <div className="spinner-border text-primary"></div>
        <p>Loading places...</p>
      </div>
    );
  }

  const handleLike = async (id) => {
    try {
      // start animation
      setAnimatingId(id);

      const res = await axios.put(
        `https://tourist-backend-8ey4.onrender.com/api/places/like/${id}`,
        { userId }
      );

      const updatedPlace = res.data;

      setPlaces((prevPlaces) =>
        prevPlaces.map((place) =>
          place._id === id ? updatedPlace : place
        )
      );

      // stop animation after 300ms
      setTimeout(() => setAnimatingId(null), 300);

    } catch (error) {
      console.error(error);
    }
  };

  const handleReviewChange = (id, field, value) => {
    setReviewData((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value
      }
    }));
  };

  const handleReviewSubmit = async (id) => {
    try {
      const data = reviewData[id];

      if (!data?.comment || !data?.rating) return;

      const res = await axios.post(
        `https://tourist-backend-8ey4.onrender.com/api/places/review/${id}`,
        {
          user,
          userId,
          comment: data.comment,
          rating: data.rating
        }
      );

      const updatedPlace = res.data;

      //update only one place
      setPlaces((prev) =>
        prev.map((p) => (p._id === id ? updatedPlace : p))
      );

      // clear input
      setReviewData((prev) => ({
        ...prev,
        [id]: {}
      }));

    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteReview = async (placeId, reviewId) => {
    try {
      const res = await axios.delete(
        `https://tourist-backend-8ey4.onrender.com/api/places/review/${placeId}/${reviewId}`
      );

      const updatedPlace = res.data;

      setPlaces((prev) =>
        prev.map((p) => (p._id === placeId ? updatedPlace : p))
      );

    } catch (error) {
      console.error(error);
    }
  };

  const handleEditReview = async (placeId, reviewId) => {
    try {
      const data = reviewData[placeId];

      const res = await axios.put(
        `https://tourist-backend-8ey4.onrender.com/api/places/review/${placeId}/${reviewId}`,
        {
          comment: data.comment,
          rating: data.rating
        }
      );

      const updatedPlace = res.data;

      setPlaces((prev) =>
        prev.map((p) => (p._id === placeId ? updatedPlace : p))
      );

      setEditingReview(null);

    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="row mt-4">
      {places.map((place) => (
        <div className="col-md-4 mb-4" key={place._id}>
          <div className="card shadow-lg h-100 border-0">

            {/* Image */}
            {place.image && (
              <img
                src={place.image}
                className="card-img-top"
                alt="place"
                style={{ height: "220px", objectFit: "cover" }}
              />
            )}

            {/* Content */}
            <div className="card-body d-flex flex-column">
              <h5 className="card-title">{place.name}</h5>
              <p className="card-text">{place.description}</p>

              <button
                className={`like-btn ${place.likes?.includes(userId) ? "filled" : "outline"
                  } ${animatingId === place._id ? "animate-like" : ""
                  }`}
                onClick={() => handleLike(place._id)}
              >
                <span><FaHeart /></span>
                <span>{place.likes?.length || 0}</span>
              </button>
              {/* 💬 REVIEW SECTION */}
              <div className="mt-3">

                <input
                  type="text"
                  className="form-control mb-2"
                  placeholder="Write a review..."
                  value={reviewData[place._id]?.comment || ""}
                  onChange={(e) =>
                    handleReviewChange(place._id, "comment", e.target.value)
                  }
                />

                <div className="mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={`star ${star <= (hoverRating[place._id] || reviewData[place._id]?.rating || 0)
                        ? "filled"
                        : ""
                        }`}
                      onClick={() =>
                        handleReviewChange(place._id, "rating", star)
                      }
                      onMouseEnter={() =>
                        setHoverRating((prev) => ({ ...prev, [place._id]: star }))
                      }
                      onMouseLeave={() =>
                        setHoverRating((prev) => ({ ...prev, [place._id]: 0 }))
                      }
                    >
                      ★
                    </span>
                  ))}
                </div>

                <button
                  className="btn btn-primary btn-sm w-100"
                  onClick={() => handleReviewSubmit(place._id)}
                >
                  Add Review
                </button>

              </div>

              <div className="mt-2">
                <strong>Reviews:</strong>

                {place.reviews.map((r) => (
                  <div key={r._id} className="review-item">

                    <strong>{r.user}</strong> ⭐ {r.rating}
                    <p>{r.comment}</p>

                    {/* EDIT BUTTON */}
                    <button
                      className="btn btn-secondary btn-sm me-2"
                      onClick={() => {
                        setEditingReview(r._id);
                        setReviewData((prev) => ({
                          ...prev,
                          [place._id]: {
                            comment: r.comment,
                            rating: r.rating
                          }
                        }));
                      }}
                    >
                      Edit
                    </button>

                    {/* DELETE BUTTON */}
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        handleDeleteReview(place._id, r._id)
                      }
                    >
                      Delete
                    </button>

                    {/* EDIT FORM */}
                    {editingReview === r._id && (
                      <div className="mt-2">

                        <input
                          type="text"
                          className="form-control mb-2"
                          value={reviewData[place._id]?.comment || ""}
                          onChange={(e) =>
                            handleReviewChange(place._id, "comment", e.target.value)
                          }
                        />

                        {/* stars reuse */}
                        <div className="mb-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span
                              key={star}
                              className={`star ${star <= (reviewData[place._id]?.rating || 0)
                                  ? "filled"
                                  : ""
                                }`}
                              onClick={() =>
                                handleReviewChange(place._id, "rating", star)
                              }
                            >
                              ★
                            </span>
                          ))}
                        </div>

                        <button
                          className="btn btn-success btn-sm"
                          onClick={() =>
                            handleEditReview(place._id, r._id)
                          }
                        >
                          Save
                        </button>
                      </div>
                    )}

                  </div>
                ))}
              </div>

              <div className="mt-auto d-flex justify-content-end gap-2">
                <button
                  className="btn btn-warning"
                  onClick={() => setEditPlace(place)}
                >
                  ✏️ Edit
                </button>

                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(place._id)}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PlaceList;