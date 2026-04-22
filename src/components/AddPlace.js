import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import axios from "axios";


const AddPlace = ({ fetchPlaces, editPlace, setEditPlace }) => {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);

    //Fill form when editing
    useEffect(() => {
        if (editPlace) {
            setName(editPlace.name);
            setDescription(editPlace.description);
        }
    }, [editPlace]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        formData.append("name", name);
        formData.append("description", description);

        if (image) {
            formData.append("image", image);
        }

        try {
            if (editPlace) {
                // UPDATE
                await axios.put(
                    `https://tourist-backend-8ey4.onrender.com/api/places/${editPlace._id}`,
                    formData
                );
                toast.success("Place updated successfully!!");
                setEditPlace(null); // reset edit mode
            } else {
                // ADD
                await axios.post(
                    "https://tourist-backend-8ey4.onrender.com/api/places/add",
                    formData
                );
                toast.success("Place added successfully!!");
            }

            fetchPlaces();

            // Reset form
            setName("");
            setDescription("");
            setImage(null);
            setPreview(null);

        } catch (error) {
            console.error(error);
            toast.error("Something went wrong while saving the place.");
        }
        setLoading(false);
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setImage(file);

        // Create preview URL
        if (file) {
            setPreview(URL.createObjectURL(file));
        }
    };

    return (
        <div className="card p-4 shadow-lg mb-4">
            <h3>{editPlace ? "Edit Place" : "Add Place"}</h3>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Place Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />

                <textarea
                    className="form-control mb-3"
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

                <input
                    type="file"
                    className="form-control mb-3"
                    onChange={handleImageChange}
                />

                {preview && (
                    <img
                        src={preview}
                        alt="preview"
                        className="img-fluid mb-3"
                        style={{ height: "200px", objectFit: "cover" }}
                    />
                )}

                <button className="btn btn-success w-100" disabled={loading}>
                    {loading ? (
                        <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Processing...
                        </>
                    ) : (
                        editPlace ? "Update Place" : "Add Place"
                    )}
                </button>
            </form>
        </div>
    );
};

export default AddPlace;