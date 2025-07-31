import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const AboutPage = () => {
  const navigate = useNavigate();
  const canvasRef = useRef(null);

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

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-black text-white font-poppins">
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 w-full h-full z-0"
      ></canvas>

      {/* Hero Section */}
      <div className="relative z-10 max-w-4xl mx-auto py-20 px-4 text-center">
        <h1 className="text-5xl md:text-7xl font-bold text-purple-400 mb-6">
          Virtual Art Gallery
        </h1>
        <p className="text-xl md:text-2xl mb-8">
          Transform your digital art into immersive experiences. Upload, curate, and share.
        </p>
        <button
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-full transition duration-300"
          onClick={() => navigate("/register")}
        >
          <i className="fa fa-paint-brush mr-2"></i> Start Creating
        </button>
      </div>

      {/* About Sections as Cards */}
      <div className="relative z-10 bg-black bg-opacity-70 py-16 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              title: "Mass Upload",
              description: "Quickly upload multiple images at once to your personal or public galleries."
            },
            {
              title: "User Profiles",
              description: "Customize your profile and showcase your unique artistic identity."
            },
            {
              title: "Gallery Sharing",
              description: "Share your galleries with the community or keep them private—it’s your choice."
            },
            {
              title: "Interactive Tours",
              description: "New users get a quick interactive tour to help them get started fast."
            }
          ].map((item, index) => (
            <div key={index} className="bg-purple-900 bg-opacity-20 backdrop-blur-md p-6 rounded-xl border border-purple-700 shadow-lg hover:shadow-purple-400 transition-shadow duration-300">
              <h2 className="text-2xl font-semibold text-purple-300 mb-2">{item.title}</h2>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
