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

  // https://github.com/tsparticles/presets/blob/main/presets/links/src/options.ts
  const options = useMemo<ISourceOptions>(() => ({
    "background": {
      // "color": "#000000"
      "image": toStaticUrl("AboutPageVirtualArtGallery.png")
    },
    "particles": {
      "number": {
        "value": 100
      },
      "links": {
        "enable": true,
        "distance": 150,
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
          "distance": 120,
          "links": {
            "opacity": 0.7
          }
        }
      }
    },
    "detectRetina": true
  }), []);

  const particlesLoaded = async (container?: Container): Promise<void> => {
    console.log(container);
  };

  return ready ? (
    <Particles
      {...props}
      id="tsparticles"
      particlesLoaded={particlesLoaded}
      options={options}
    />
  ) : <></>;
};

export default ParticlesBackground;