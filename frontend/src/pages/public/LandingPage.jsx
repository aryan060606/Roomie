
import React from "react";
import { Link } from "react-router-dom";
import "../../styles/landing.css";
import {
  Search,
  MapPin,
  Home,
  Users,
  ArrowRight,
  CheckCircle2,
  Building2,
  ShieldCheck,
  MessageCircle,
  KeyRound,
  Heart,
  ArrowUpRight,
} from "lucide-react";

function LandingPage() {
  return (
    <div className="landing-page">

      
      <section className="landing-hero">
        <div className="container hero-container">

          <div className="hero-content">
            <span className="hero-eyebrow">
              <span className="eyebrow-dot"></span>
              YOUR NEW HOME STARTS HERE
            </span>

            <h1>
              Find Your Space.
              <br />
              Find Your <span>People.</span>
            </h1>

            <p className="hero-description">
              Discover comfortable homes, connect with compatible
              roommates, and make your next move with confidence.
            </p>

            <div className="hero-search">

              <div className="search-field">
                <MapPin size={19} />
                <div>
                  <label>LOCATION</label>
                  <input
                    type="text"
                    placeholder="Where do you want to live?"
                  />
                </div>
              </div>

              <div className="search-divider"></div>

              <div className="search-field">
                <Home size={19} />
                <div>
                  <label>PROPERTY TYPE</label>
                  <select defaultValue="">
                    <option value="" disabled>Select type</option>
                    <option>Private Room</option>
                    <option>Shared Room</option>
                    <option>Apartment</option>
                    <option>Entire House</option>
                  </select>
                </div>
              </div>

              <button className="hero-search-button">
                <Search size={19} />
                Search
              </button>

            </div>

            <div className="hero-trust">
              <CheckCircle2 size={17} />
              <span>Explore spaces. Connect with people. Find home.</span>
            </div>
          </div>

          <div className="hero-visual">
            <img
              src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1000"
              alt="Beautiful modern apartment interior"
              className="hero-main-image"
            />

            <div className="hero-image-label">
              <span>Thoughtfully chosen spaces</span>
            </div>
          </div>

        </div>
      </section>

      
      <section className="explore-section" id="explore">
        <div className="container">

          <div className="section-heading">
            <div>
              <span className="section-eyebrow">EXPLORE YOUR OPTIONS</span>
              <h2>A place you'll love to call home.</h2>
              <p>
                Explore different spaces and discover the right
                place for your next chapter.
              </p>
            </div>

            <Link to="/login" className="text-link">
                Explore properties <ArrowUpRight size={18} />
            </Link>
          </div>

          <div className="property-grid">

            <article className="property-card">
              <div className="property-image">
                <img
                  src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800"
                  alt="Modern furnished apartment"
                />
                <span className="property-tag">Apartment</span>
              </div>

              <div className="property-information">
                <span className="property-location">
                  <MapPin size={15} /> Palampur, Himachal Pradesh
                </span>
                <h3>Modern Comfort Apartment</h3>
                <div className="property-details">
                  <span>Furnished</span>
                  <span>1 Bedroom</span>
                  <span>Private Space</span>
                </div>
                <div className="property-price">
                  <strong>₹8,000</strong>
                  <span>/ month</span>
                </div>
              </div>
            </article>

            <article className="property-card">
              <div className="property-image">
                <img
                  src="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800"
                  alt="Bright shared living space"
                />
                <span className="property-tag">Shared Room</span>
              </div>

              <div className="property-information">
                <span className="property-location">
                  <MapPin size={15} /> Palampur, Himachal Pradesh
                </span>
                <h3>Cozy Shared Living Space</h3>
                <div className="property-details">
                  <span>Furnished</span>
                  <span>Shared Room</span>
                  <span>Common Kitchen</span>
                </div>
                <div className="property-price">
                  <strong>₹4,500</strong>
                  <span>/ month</span>
                </div>
              </div>
            </article>

            <article className="property-card">
              <div className="property-image">
                <img
                  src="https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800"
                  alt="Contemporary independent home"
                />
                <span className="property-tag">Independent Home</span>
              </div>

              <div className="property-information">
                <span className="property-location">
                  <MapPin size={15} /> Palampur, Himachal Pradesh
                </span>
                <h3>Peaceful Independent Home</h3>
                <div className="property-details">
                  <span>Spacious</span>
                  <span>2 Bedrooms</span>
                  <span>Private Kitchen</span>
                </div>
                <div className="property-price">
                  <strong>₹12,000</strong>
                  <span>/ month</span>
                </div>
              </div>
            </article>

          </div>
        </div>
      </section>

      {/* ROOMMATE DISCOVERY */}
      <section className="roommate-section">
        <div className="container roommate-container">

          <div className="roommate-image">
            <img
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1000"
              alt="People connecting and working together"
            />
            <div className="roommate-image-card">
              <Users size={22} />
              <div>
                <strong>Better together</strong>
                <span>Find people, not just places.</span>
              </div>
            </div>
          </div>

          <div className="roommate-content">
            <span className="section-eyebrow">MORE THAN A ROOM</span>

            <h2>
              The right people make
              <span> a place feel like home.</span>
            </h2>

            <p>
              Finding a home is only part of the journey.
              Discover people who share your lifestyle,
              preferences and expectations.
            </p>

            <ul>
              <li>
                <CheckCircle2 size={19} />
                Discover potential roommates
              </li>
              <li>
                <CheckCircle2 size={19} />
                Explore lifestyle preferences
              </li>
              <li>
                <CheckCircle2 size={19} />
                Connect before making decisions
              </li>
            </ul>

            <a href="/register" className="primary-button">
              Discover Roommates <ArrowRight size={18} />
            </a>
          </div>

        </div>
      </section>

      
      <section className="how-section" id="how-it-works">
        <div className="container">

          <div className="section-heading centered-heading">
            <span className="section-eyebrow">YOUR JOURNEY WITH ROOMIE</span>
            <h2>Four simple steps to find your place.</h2>
            <p>
              From searching for a space to finding the right people,
              we make your journey easier.
            </p>
          </div>

          <div className="steps-grid">

            <div className="step-card">
              <div className="step-icon">
                <Search size={25} />
              </div>
              <span className="step-number">01</span>
              <h3>Need</h3>
              <p>Understand what kind of home and living experience you need.</p>
            </div>

            <div className="step-card">
              <div className="step-icon">
                <Home size={25} />
              </div>
              <span className="step-number">02</span>
              <h3>Explore</h3>
              <p>Discover available properties and potential roommates.</p>
            </div>

            <div className="step-card">
              <div className="step-icon">
                <MessageCircle size={25} />
              </div>
              <span className="step-number">03</span>
              <h3>Connect</h3>
              <p>Start conversations and learn more before deciding.</p>
            </div>

            <div className="step-card">
              <div className="step-icon">
                <KeyRound size={25} />
              </div>
              <span className="step-number">04</span>
              <h3>Apply</h3>
              <p>Submit your application and move towards your new home.</p>
            </div>

          </div>
        </div>
      </section>

      {/* PROPERTY OWNERS */}
      <section className="owner-section" id="for-owners">
        <div className="container owner-container">

          <div className="owner-content">
            <span className="section-eyebrow">FOR PROPERTY OWNERS</span>

            <h2>
              Your property deserves
              <span> the right people.</span>
            </h2>

            <p>
              Bring your property to people searching for their
              next home. Manage enquiries and applications
              through one convenient platform.
            </p>

            <a href="/register" className="owner-button">
              List Your Property <ArrowRight size={18} />
            </a>
          </div>

          <div className="owner-visual">
            <img
              src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1000"
              alt="Beautiful property interior"
            />
            <div className="owner-feature-card">
              <Building2 size={22} />
              <div>
                <strong>Your space, more discoverable</strong>
                <span>Connect with prospective tenants.</span>
              </div>
            </div>
          </div>

        </div>
      </section>

    
      <section className="final-cta-section">
        <div className="container final-cta-content">
          <div className="cta-icon">
            <Heart size={27} />
          </div>

          <h2>Your next home is waiting to be discovered.</h2>

          <p>
            Start exploring spaces and people who could make
            your next chapter special.
          </p>

          <a href="/register" className="cta-button">
            Get Started <ArrowRight size={18} />
          </a>
        </div>
      </section>

    </div>
  );
}

export default LandingPage;
