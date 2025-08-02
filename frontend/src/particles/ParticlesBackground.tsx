import React, { useState, useEffect, useMemo } from "react";
import Particles from "@tsparticles/react";
import { Container, Engine, ISourceOptions } from "@tsparticles/engine";
import { loadSlim } from "@tsparticles/slim";
import { initParticlesEngine } from "@tsparticles/react";
import { toStaticUrl } from "@/api/urls";

const ParticlesBackground: React.FC<React.HTMLAttributes<HTMLDivElement>> = (props) => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine: Engine) => {
      await loadSlim(engine);
      // await loadParticlesAttractInteraction(engine);
    }).then(() => setReady(true));
  }, []);

  const getNumberParticles = () => {
    // console.log(window.innerWidth);
    let number
    if (window.innerWidth < 768) {
      number = 50
    } else if (window.innerWidth < 992) {
      number = 80
    } else if (window.innerWidth < 1200) {
      number = 90
    } else {
      number = 100
    }
    return number
  }

  const getNumberLinkDistance = () => {
    let number
    if (window.innerWidth < 768) {
      number = 80
    } else if (window.innerWidth < 992) {
      number = 110
    } else if (window.innerWidth < 1200) {
      number = 130
    } else {
      number = 150
    }
    return number
  }

  const getNumberGrabDistance = () => {
    let number
    if (window.innerWidth < 768) {
      number = 60
    } else if (window.innerWidth < 992) {
      number = 90
    } else if (window.innerWidth < 1200) {
      number = 110
    } else {
      number = 120
    }
    return number
  }

  // https://github.com/tsparticles/presets/blob/main/presets/links/src/options.ts
  const options = useMemo<ISourceOptions>(() => ({
    "background": {
      // "color": "#000000"
      "image": toStaticUrl("AboutPageVirtualArtGallery.png")
    },
    "particles": {
      "number": {
        "value": getNumberParticles()
      },
      "links": {
        "enable": true,
        "distance": getNumberLinkDistance(),
        "color": "#ffffff",
        "opacity": 0.4,
        "width": 1
      },
      "move": {
        "enable": true,
        "speed": 1
      },
      "size": {
        "value": 1
      },
      "shape": {
        "type": "circle"
      }
    },
    "interactivity": {
      "detectsOn": "window",
      "events": {
        "onHover": {
          "enable": true,
          "mode": "grab"
        }
      },
      "modes": {
        "grab": {
          "distance": getNumberGrabDistance(),
          "links": {
            "opacity": 0.7
          }
        }
      }
    },
    // "detectRetina": true,
  }), []);

  const particlesLoaded = async (container?: Container): Promise<void> => {
    console.log(container);
  };

  return ready ? (
    <Particles
      {...props}
      id="tsparticles"
      // particlesLoaded={particlesLoaded}
      options={options}
    />
  ) : <></>;
};

export default ParticlesBackground;