import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "@/app/hooks";
import { selectCurrentUserId } from "../auth/authslice";
import { toStaticUrl } from '@/api/urls';

const AboutPage = () => {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const currentUserId = useAppSelector(selectCurrentUserId);

  const isAuthenticated = currentUserId !== null;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dots = Array.from({ length: 100 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 1,
      vy: (Math.random() - 0.5) * 1,
    }));

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
      dots.forEach((dot) => {
        dot.x += dot.vx;
        dot.y += dot.vy;
        if (dot.x < 0 || dot.x > canvas.width) dot.vx *= -1;
        if (dot.y < 0 || dot.y > canvas.height) dot.vy *= -1;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(animate);
    };
    animate();

    return () => window.removeEventListener("resize", resizeCanvas);
  }, []);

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
                position: "relative",
                backgroundColor: "white",
                color: "#1e3a8a",
                fontFamily: "'Poppins', sans-serif",
            }}
            >
            <canvas
                ref={canvasRef}
                style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                zIndex: 0,
                pointerEvents: "none",
                }}
            />

            <div
                style={{
                position: "relative",
                zIndex: 10,
                textAlign: "center",
                padding: "5rem 1rem",
                maxWidth: "800px",
                margin: "0 auto",
                }}
            >
                <h1
                style={{
                    fontSize: "3rem",
                    fontWeight: "bold",
                    marginBottom: "1rem",
                    color: "#1e3a8a", // heading in dark blue
                }}
                >
                Virtual Art Gallery
                </h1>
                <p style={{ fontSize: "1.25rem", marginBottom: "2rem", color: "#1e40af" }}>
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
            </div>

            <div
                style={{
                padding: "4rem 1rem",
                backgroundColor: "#f0f9ff", // very light blue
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
                            color: "#1e3a8a", // dark blue text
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
