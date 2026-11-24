
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  MapPin,
  CalendarDays,
  Home,
  IndianRupee,
  CheckCircle,
  XCircle,
  User,
  BedDouble,
  Bath,
  Image as ImageIcon,
} from "lucide-react";

import { api } from "../../services/api";
import "../../styles/ApplicationDetails.css";

function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [applicant, setApplicant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchApplicationDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const propertiesResponse = await api.get("/api/properties/");
        const properties = propertiesResponse.data?.properties || [];

        let selectedApplication = null;

        for (const property of properties) {
          const response = await api.get(
            `/api/properties/${property.id}/applications`
          );

          const applications = response.data?.applications || [];

          const matchedApplication = applications.find(
            (application) => String(application.id) === String(id)
          );

          if (matchedApplication) {
            selectedApplication = {
              application: matchedApplication,
              property,
            };
            break;
          }
        }

        if (!selectedApplication) {
          throw new Error("Application not found.");
        }

        if (!isMounted) return;

        const { application, property } = selectedApplication;

        const location = [
          property.city,
          property.state,
        ]
          .filter(Boolean)
          .join(", ");

        const appliedDate = application.created_at
          ? new Date(application.created_at).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })
          : "Date not available";

        setApplicant({
          id: application.id,
          tenantId: application.tenant_id,
          name: application.tenant_name || "Name not provided",
          email: application.tenant_email || "Email not provided",
          message: application.message || "",
          status: application.status || "Pending",
          appliedDate,
          property: property.title || "Property",
          propertyId: property.id,
          location: location || "Location not provided",
          address: property.address || "",
          rent: Number(property.rent || 0),
          deposit: Number(property.deposit || 0),
          bedrooms: property.bedrooms,
          bathrooms: property.bathrooms,
          image: property.primary_image
            ? property.primary_image.startsWith("http")
              ? property.primary_image
              : `${import.meta.env.VITE_API_BASE_URL}${property.primary_image}`
            : null,
        });
      } catch (err) {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load application details."
        );
        setApplicant(null);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchApplicationDetails();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const updateStatus = async (newStatus) => {
    try {
      setUpdating(true);
      setError("");

      const response = await api.put(
        `/api/properties/applications/${id}/status`,
        {
          status: newStatus,
        }
      );

      if (response.data?.success) {
        setApplicant((previous) => ({
          ...previous,
          status: response.data.application?.status || newStatus,
        }));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to ${newStatus.toLowerCase()} this application.`
      );
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="application-details-main">
        <div className="application-not-found">
          <User size={45} />
          <h2>Loading Application</h2>
          <p>Please wait while we load application details.</p>
        </div>
      </div>
    );
  }

  if (!applicant) {
    return (
      <div className="application-details-main">
        <div className="application-not-found">
          <User size={45} />
          <h2>Application Not Found</h2>
          <p>
            {error || "We couldn't find the application you're looking for."}
          </p>

          <button onClick={() => navigate("/owner/applicants")}>
            Back to Applicants
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="application-details-main">
      <button
        className="application-back-btn"
        onClick={() => navigate("/owner/applicants")}
      >
        <ArrowLeft size={18} />
        Back to Applicants
      </button>

      <div className="application-page-header">
        <div>
          <p className="application-eyebrow">OWNER WORKSPACE</p>
          <h1>Application Details</h1>
          <p>
            Review applicant information and manage their application.
          </p>
        </div>

        <span
          className={`application-status-badge ${applicant.status.toLowerCase()}`}
        >
          {applicant.status}
        </span>
      </div>

      {error && (
        <p className="application-action-description">
          {error}
        </p>
      )}

      <section className="application-profile-card">
        <div className="application-profile-info">
          <div className="application-profile-image application-profile-placeholder">
            <User size={35} />
          </div>

          <div>
            <h2>{applicant.name}</h2>
            <p>Tenant Applicant</p>
            <span className="application-id">
              Application ID: #{applicant.id}
            </span>
          </div>
        </div>
      </section>

      <section className="application-section">
        <div className="application-section-heading">
          <User size={20} />
          <h2>Personal Information</h2>
        </div>

        <div className="application-information-grid">
          <div className="application-information-item">
            <Mail size={19} />
            <div>
              <span>Email Address</span>
              <p>{applicant.email}</p>
            </div>
          </div>

          <div className="application-information-item">
            <CalendarDays size={19} />
            <div>
              <span>Application Date</span>
              <p>{applicant.appliedDate}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="application-section">
        <div className="application-section-heading">
          <Home size={20} />
          <h2>Property Information</h2>
        </div>

        <div className="application-information-grid">
          <div className="application-information-item">
            <Home size={19} />
            <div>
              <span>Property Name</span>
              <p>{applicant.property}</p>
            </div>
          </div>

          <div className="application-information-item">
            <MapPin size={19} />
            <div>
              <span>Property Location</span>
              <p>{applicant.location}</p>
            </div>
          </div>

          <div className="application-information-item">
            <IndianRupee size={19} />
            <div>
              <span>Monthly Rent</span>
              <p>
                ₹{applicant.rent.toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div className="application-information-item">
            <IndianRupee size={19} />
            <div>
              <span>Security Deposit</span>
              <p>
                ₹{applicant.deposit.toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div className="application-information-item">
            <BedDouble size={19} />
            <div>
              <span>Bedrooms</span>
              <p>{applicant.bedrooms ?? "Not specified"}</p>
            </div>
          </div>

          <div className="application-information-item">
            <Bath size={19} />
            <div>
              <span>Bathrooms</span>
              <p>{applicant.bathrooms ?? "Not specified"}</p>
            </div>
          </div>
        </div>

        {applicant.address && (
          <div className="application-information-item">
            <MapPin size={19} />
            <div>
              <span>Property Address</span>
              <p>{applicant.address}</p>
            </div>
          </div>
        )}

        {applicant.image ? (
          <div className="application-property-image">
            <img src={applicant.image} alt={applicant.property} />
          </div>
        ) : (
          <div className="application-information-item">
            <ImageIcon size={19} />
            <div>
              <span>Property Image</span>
              <p>Image not available</p>
            </div>
          </div>
        )}
      </section>

      <section className="application-section">
        <div className="application-section-heading">
          <Mail size={20} />
          <h2>Application Message</h2>
        </div>

        <p className="application-action-description">
          {applicant.message || "No application message was provided."}
        </p>
      </section>

      <section className="application-section application-action-section">
        <div className="application-section-heading">
          <CheckCircle size={20} />
          <h2>Manage Application</h2>
        </div>

        <p className="application-action-description">
          Update the applicant's current application status.
        </p>

        <div className="application-action-buttons">
          {applicant.status === "Pending" && (
            <>
              <button
                className="application-accept-btn"
                disabled={updating}
                onClick={() => updateStatus("Accepted")}
              >
                <CheckCircle size={17} />
                {updating ? "Updating..." : "Accept Application"}
              </button>

              <button
                className="application-reject-btn"
                disabled={updating}
                onClick={() => updateStatus("Rejected")}
              >
                <XCircle size={17} />
                Reject Application
              </button>
            </>
          )}

          {applicant.status !== "Pending" && (
            <p className="application-action-description">
              This application has already been processed.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default ApplicationDetails;
