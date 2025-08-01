import React, { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "@/app/hooks";
import { selectCurrentUserId } from "../auth/authslice";
import { toStaticUrl } from '@/api/urls';

const AboutPage = () => {
  const navigate = useNavigate();
  const currentUserId = useAppSelector(selectCurrentUserId);
  const isAuthenticated = currentUserId !== null;

  const featuresRef = useRef<HTMLDivElement | null>(null);

  const scrollToCanvas = () => {
    featuresRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const features = [
    {
      title: "Smart Image Management",
      description:
        "Upload your artwork and let our self developed machine learning algorithm generate rich metadata and tags.",
      color: "#a78bfa",
      image: "AboutPageMachineLearning.png",
    },
    {
      title: "Interactive Canvas",
      description:
        "Arrange your collection on an infinite canvas with machine learning suggestions.",
      color: "#f472b6",
      image: "AboutPageFlower.png",
    },
    {
      title: "Gallery Collections",
      description:
        "Create curated galleries and visual stories from your collection.",
      color: "#818cf8",
      image: "AboutPageGallery.jpg",
    },
    {
      title: "Favorites & Discovery",
      description:
        "Discover new art through our advanced search and keep track of your favorites.",
      color: "#fde047",
      image: "AboutPageSearch.png",
    },
    {
      title: "Community Sharing",
      description:
        "Share your creations with our vibrant community and discover inspiring artwork from artists worldwide. Connect, collaborate, and get inspired.",
      color: "#67e8f9",
      image: "AboutPageCommunity.png",
    },
    {
      title: "Privacy",
      description:
        "Private images and galleries until you're ready to share them.",
      color: "#fb923c",
      image: "AboutPageLock.png",
    },
  ];

  return (
    <div
        className="relative w-full h-full min-h-screen"
        style={{
        backgroundColor: "white",
        color: "#1e3a8a",
        fontFamily: "'Poppins', sans-serif",
        }}
    >
        {/* Hero section with background image */}
        <div
            style={{
                position: "relative",
                zIndex: 10,
                textAlign: "center",
                padding: "5rem 1rem",
                width: "100%",
                minHeight: "70vh",
                backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${toStaticUrl("AboutPageVirtualArtGallery.png")})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                color: "white",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
            }}
            >
            <h1
                style={{
                fontSize: "3rem",
                fontWeight: "bold",
                marginBottom: "1rem",
                textShadow: "0 2px 4px rgba(0,0,0,0.5)",
                }}
            >
                Virtual Art Gallery
            </h1>
            <p
                style={{
                fontSize: "1.25rem",
                marginBottom: "2rem",
                textShadow: "0 1px 3px rgba(0,0,0,0.5)",
                }}
            >
                Transform your pictures into immersive experiences. Upload, curate,
                and share.
            </p>
            <button
                style={{
                backgroundColor: "#2563eb",
                padding: "0.75rem 2rem",
                borderRadius: "9999px",
                fontWeight: "bold",
                border: "none",
                color: "white",
                cursor: "pointer",
                transition: "background 0.3s",
                }}
                onClick={() => {
                if (isAuthenticated) {
                    navigate(`/users/${currentUserId}/images`);
                } else {
                    navigate("/register");
                }
                }}
                onMouseOver={(e) =>
                (e.currentTarget.style.backgroundColor = "#1d4ed8")
                }
                onMouseOut={(e) =>
                (e.currentTarget.style.backgroundColor = "#2563eb")
                }
            >
                Start Creating
            </button>

            {/* Scroll down button */}
            <button
                onClick={scrollToCanvas}
                className="btn btn-outline-secondary"
                style={{
                position: "absolute",
                bottom: "2rem",
                left: "50%",
                transform: "translateX(-50%)",
                backgroundColor: "rgba(255,255,255,0.8)",
                border: "1px solid #ccc",
                borderRadius: "9999px",
                padding: "0.5rem 1rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                }}
            >
                <svg
                xmlns="http://www.w3.org/2000/svg"
                width="26"
                height="26"
                fill="currentColor"
                className="bi bi-arrow-down"
                viewBox="0 1 16 16"
                >
                <path
                    fillRule="evenodd"
                    d="M8 1a.5.5 0 0 1 .5.5v11.793l3.146-3.147a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 .708-.708L7.5 13.293V1.5A.5.5 0 0 1 8 1"
                />
                </svg>
            </button>
        </div>

    <div
        ref={featuresRef}
        style={{
            padding: "4rem 1rem",
            backgroundColor: "#f0f9ff",
            textAlign: "center",
            zIndex: 10,
            position: "relative",
        }}
    >

        <h2
          style={{
            fontSize: "2.5rem",
            fontWeight: "bold",
            marginBottom: "0.5rem",
            color: "#1e3a8a",
          }}
        >
          Features
        </h2>
        <p style={{ fontSize: "1.125rem", marginBottom: "3rem", color: "#1e40af" }}>
          Future-ready tools for digital artists
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "2rem",
            maxWidth: "1200px",
            margin: "0 auto",
          }}
        >
          {features.map((feature, index) => (
            <div
              key={index}
              style={{
                perspective: "1000px",
                height: "280px",
                width: "100%",
              }}
            >
              <div
                style={{
                  transformStyle: "preserve-3d",
                  transition: "transform 0.6s",
                  width: "100%",
                  height: "100%",
                  position: "relative",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.transform = "rotateY(180deg)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.transform = "rotateY(0deg)")
                }
              >
                {/* Front */}
                <div
                  style={{
                    backgroundColor: "white",
                    color: "#1e3a8a",
                    padding: "1.5rem",
                    borderRadius: "0.5rem",
                    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                    backfaceVisibility: "hidden",
                    position: "absolute",
                    width: "100%",
                    height: "100%",
                    top: 0,
                    left: 0,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                  }}
                >
                  <h3
                    style={{
                      color: feature.color,
                      marginBottom: "0.75rem",
                    }}
                  >
                    {feature.title}
                  </h3>
                  <p style={{ color: "#374151" }}>{feature.description}</p>
                </div>

                {/* Back */}
                <div
                  style={{
                    backgroundColor: feature.color,
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "0.5rem",
                    fontWeight: "bold",
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                    position: "absolute",
                    width: "100%",
                    height: "100%",
                    top: 0,
                    left: 0,
                    overflow: "hidden",
                    padding: "1rem",
                  }}
                >
                  {feature.image ? (
                    <img
                      src={toStaticUrl(feature.image)}
                      alt={feature.title}
                      style={{
                        maxWidth: "100%",
                        maxHeight: "100%",
                        borderRadius: "0.5rem",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <span>{feature.title}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AboutPage;