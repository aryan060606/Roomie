
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Upload,
  MapPin,
  Home,
  IndianRupee,
  CheckCircle,
  X,
} from "lucide-react";
import { api } from "../../services/api";
import "../../styles/AddProperty.css";

const amenitiesList = [
  "Wi-Fi",
  "Air Conditioning",
  "Parking",
  "Washing Machine",
  "Kitchen",
  "Power Backup",
  "Security",
  "Furnished",
  "Water Supply",
  "Balcony",
];

function AddProperty() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    propertyType: "",
    description: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    rent: "",
    deposit: "",
    bedrooms: "",
    bathrooms: "",
    availableFrom: "",
    genderPreference: "Any",
    amenities: [],
  });

  const [images, setImages] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      images.forEach((image) => URL.revokeObjectURL(image.preview));
    };
  }, [images]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAmenityChange = (amenity) => {
    setFormData((previous) => ({
      ...previous,
      amenities: previous.amenities.includes(amenity)
        ? previous.amenities.filter((item) => item !== amenity)
        : [...previous.amenities, amenity],
    }));
  };

  const handleImageUpload = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    const validImages = selectedFiles.filter((file) =>
      file.type.startsWith("image/")
    );

    const newImages = validImages.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      id: `${file.name}-${file.lastModified}-${Math.random()}`,
    }));

    setImages((previous) => [...previous, ...newImages]);
    event.target.value = "";
  };

  const removeImage = (id) => {
    setImages((previous) => {
      const imageToRemove = previous.find((image) => image.id === id);

      if (imageToRemove) {
        URL.revokeObjectURL(imageToRemove.preview);
      }

      return previous.filter((image) => image.id !== id);
    });
  };

  const handleSubmit = async (event, status) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    if (!formData.title.trim() || !formData.propertyType || !formData.rent) {
      setMessageType("error");
      setStatusMessage(
        "Please fill in the property title, property type and monthly rent."
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (!Number.isFinite(Number(formData.rent)) || Number(formData.rent) <= 0) {
      setMessageType("error");
      setStatusMessage("Monthly rent must be greater than zero.");
      return;
    }

    if (
      formData.deposit &&
      (!Number.isFinite(Number(formData.deposit)) ||
        Number(formData.deposit) < 0)
    ) {
      setMessageType("error");
      setStatusMessage("Please enter a valid security deposit.");
      return;
    }

    setIsSubmitting(true);
    setStatusMessage("");

    let propertyId = null;
    let currentStep = "property";

    const propertyPayload = {
      title: formData.title.trim(),
      property_type: formData.propertyType,
      description: formData.description.trim() || null,
      gender_preference: formData.genderPreference,
      address: formData.address.trim() || null,
      city: formData.city.trim() || null,
      state: formData.state.trim() || null,
      pincode: formData.pincode.trim() || null,
      rent: Number(formData.rent),
      deposit: Number(formData.deposit || 0),
      bedrooms: formData.bedrooms || null,
      bathrooms: formData.bathrooms || null,
      available_from: formData.availableFrom || null,
    };

    try {
      const propertyResponse = await api.post(
        "/api/properties/",
        propertyPayload
      );

      propertyId =
        propertyResponse.data.property_id ||
        propertyResponse.data.property?.id;

      if (!propertyId) {
        throw new Error(
          "Property was created but the server did not return its ID."
        );
      }

      if (formData.amenities.length > 0) {
        currentStep = "amenities";

        await api.post(`/api/properties/${propertyId}/amenities`, {
          amenities: formData.amenities,
        });
      }

      for (const image of images) {
        currentStep = "images";

        const uploadData = new FormData();
        uploadData.append("image", image.file);

        await api.post(
          `/api/properties/${propertyId}/images`,
          uploadData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
      }

      setMessageType("success");
      setStatusMessage(
        status === "Draft"
          ? "Property saved successfully as a draft."
          : "Property submitted successfully for admin approval. It is currently saved as a draft."
      );

      if (status === "Published") {
        setTimeout(() => navigate("/owner/properties"), 1500);
      }
    } catch (error) {
      const serverMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message;

      setMessageType("error");

      if (propertyId) {
        const stepMessage =
          currentStep === "amenities"
            ? "Property was created, but saving amenities failed."
            : currentStep === "images"
              ? "Property and previous details were saved, but an image upload failed."
              : "Property was created, but an additional step failed.";

        setStatusMessage(
          `${stepMessage} Property ID: ${propertyId}. ${serverMessage}`
        );
      } else {
        setStatusMessage(
          serverMessage || "Unable to create property. Please try again."
        );
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="add-property-page">
      <div className="add-property-container">
        <button
          type="button"
          className="back-button"
          onClick={() => navigate("/owner/dashboard")}
          disabled={isSubmitting}
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <div className="add-property-heading">
          <div>
            <span className="page-label">OWNER WORKSPACE</span>
            <h1>Add New Property</h1>
            <p>
              Create a listing and find the right people for your space.
            </p>
          </div>

          <div className="heading-icon">
            <Home size={30} />
          </div>
        </div>

        {statusMessage && (
          <div
            className={`success-message ${
              messageType === "error" ? "error-message" : ""
            }`}
            role="status"
            aria-live="polite"
          >
            {messageType === "success" ? (
              <CheckCircle size={19} />
            ) : (
              <X size={19} />
            )}

            <span>{statusMessage}</span>

            <button
              type="button"
              onClick={() => setStatusMessage("")}
              aria-label="Close message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <form onSubmit={(event) => handleSubmit(event, "Published")}>
          <section className="property-form-section">
            <div className="section-heading">
              <div className="section-icon">
                <Home size={21} />
              </div>

              <div>
                <h2>Basic Information</h2>
                <p>Enter the main details about your property.</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group full-width">
                <label htmlFor="property-title">Property Title *</label>
                <input
                  id="property-title"
                  type="text"
                  name="title"
                  placeholder="Example: Spacious 2BHK near university"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label htmlFor="property-type">Property Type *</label>
                <select
                  id="property-type"
                  name="propertyType"
                  value={formData.propertyType}
                  onChange={handleChange}
                  required
                  disabled={isSubmitting}
                >
                  <option value="">Select property type</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Flat">Flat</option>
                  <option value="Independent House">Independent House</option>
                  <option value="PG">PG</option>
                  <option value="Room">Private Room</option>
                  <option value="Shared Room">Shared Room</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="gender-preference">Gender Preference</label>
                <select
                  id="gender-preference"
                  name="genderPreference"
                  value={formData.genderPreference}
                  onChange={handleChange}
                  disabled={isSubmitting}
                >
                  <option value="Any">Any</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label htmlFor="property-description">
                  Property Description
                </label>
                <textarea
                  id="property-description"
                  name="description"
                  placeholder="Describe your property, facilities and nearby places..."
                  value={formData.description}
                  onChange={handleChange}
                  rows="5"
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </section>

          <section className="property-form-section">
            <div className="section-heading">
              <div className="section-icon">
                <MapPin size={21} />
              </div>

              <div>
                <h2>Location Details</h2>
                <p>Where is your property located?</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group full-width">
                <label htmlFor="property-address">Full Address</label>
                <input
                  id="property-address"
                  type="text"
                  name="address"
                  placeholder="House number, street and locality"
                  value={formData.address}
                  onChange={handleChange}
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label htmlFor="property-city">City</label>
                <input
                  id="property-city"
                  type="text"
                  name="city"
                  placeholder="Enter city"
                  value={formData.city}
                  onChange={handleChange}
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label htmlFor="property-state">State</label>
                <input
                  id="property-state"
                  type="text"
                  name="state"
                  placeholder="Enter state"
                  value={formData.state}
                  onChange={handleChange}
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label htmlFor="property-pincode">PIN Code</label>
                <input
                  id="property-pincode"
                  type="text"
                  name="pincode"
                  placeholder="6-digit PIN code"
                  maxLength="6"
                  inputMode="numeric"
                  value={formData.pincode}
                  onChange={handleChange}
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </section>

          <section className="property-form-section">
            <div className="section-heading">
              <div className="section-icon">
                <IndianRupee size={21} />
              </div>

              <div>
                <h2>Rent and Property Details</h2>
                <p>Set your rent and property specifications.</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="property-rent">Monthly Rent (₹) *</label>
                <input
                  id="property-rent"
                  type="number"
                  name="rent"
                  placeholder="Example: 12000"
                  min="1"
                  value={formData.rent}
                  onChange={handleChange}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label htmlFor="property-deposit">Security Deposit (₹)</label>
                <input
                  id="property-deposit"
                  type="number"
                  name="deposit"
                  placeholder="Example: 20000"
                  min="0"
                  value={formData.deposit}
                  onChange={handleChange}
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label htmlFor="property-bedrooms">Bedrooms</label>
                <select
                  id="property-bedrooms"
                  name="bedrooms"
                  value={formData.bedrooms}
                  onChange={handleChange}
                  disabled={isSubmitting}
                >
                  <option value="">Select bedrooms</option>
                  <option value="1">1 Bedroom</option>
                  <option value="2">2 Bedrooms</option>
                  <option value="3">3 Bedrooms</option>
                  <option value="4">4 Bedrooms</option>
                  <option value="5+">5+ Bedrooms</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="property-bathrooms">Bathrooms</label>
                <select
                  id="property-bathrooms"
                  name="bathrooms"
                  value={formData.bathrooms}
                  onChange={handleChange}
                  disabled={isSubmitting}
                >
                  <option value="">Select bathrooms</option>
                  <option value="1">1 Bathroom</option>
                  <option value="2">2 Bathrooms</option>
                  <option value="3">3 Bathrooms</option>
                  <option value="4+">4+ Bathrooms</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="available-from">Available From</label>
                <input
                  id="available-from"
                  type="date"
                  name="availableFrom"
                  value={formData.availableFrom}
                  onChange={handleChange}
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </section>

          <section className="property-form-section">
            <div className="section-heading">
              <div className="section-icon">
                <CheckCircle size={21} />
              </div>

              <div>
                <h2>Amenities</h2>
                <p>Select the facilities available at your property.</p>
              </div>
            </div>

            <div className="amenities-grid">
              {amenitiesList.map((amenity) => (
                <label className="amenity-option" key={amenity}>
                  <input
                    type="checkbox"
                    checked={formData.amenities.includes(amenity)}
                    onChange={() => handleAmenityChange(amenity)}
                    disabled={isSubmitting}
                  />
                  {amenity}
                </label>
              ))}
            </div>
          </section>

          <section className="property-form-section">
            <div className="section-heading">
              <div className="section-icon">
                <Upload size={21} />
              </div>

              <div>
                <h2>Property Images</h2>
                <p>Upload photos to help people explore your property.</p>
              </div>
            </div>

            <label className="image-upload-box">
              <Upload size={30} />
              <strong>Click to upload property images</strong>
              <span>PNG, JPG or JPEG images</span>

              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                disabled={isSubmitting}
              />
            </label>

            {images.length > 0 && (
              <div className="image-preview-grid">
                {images.map((image) => (
                  <div className="image-preview" key={image.id}>
                    <img src={image.preview} alt="Property preview" />

                    <button
                      type="button"
                      onClick={() => removeImage(image.id)}
                      aria-label="Remove image"
                      disabled={isSubmitting}
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="form-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={() => navigate("/owner/dashboard")}
              disabled={isSubmitting}
            >
              Cancel
            </button>

            <button
              type="button"
              className="draft-button"
              onClick={(event) => handleSubmit(event, "Draft")}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving..." : "Save as Draft"}
            </button>

            <button
              type="submit"
              className="publish-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Publish Listing"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddProperty;
