import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

// --- Configuration ---
const FONT_WEIGHTS = {
  title: { min: 400, max: 900, default: 400 },
  subtitle: { min: 100, max: 400, default: 100 },
};

/**
 * Renders text as a series of individual <span> elements for character-level control.
 * @param {string} text The text to render.
 * @param {string} className Tailwind classes for styling.
 * @param {number} baseWeight The initial font weight.
 * @returns {JSX.Element[]} An array of span elements.
 */
const renderText = (text, className, baseWeight = 400) => {
  return [...text].map((char, i) => (
    <span 
        key={i} 
        className={className} 
        style={{ fontVariationSettings: `'wght' ${baseWeight}` }}>
        {/* Use non-breaking space for layout consistency */}
        {char === " " ? "\u00A0" : char}
    </span>
  ));
};

/**
 * Custom hook to attach the variable font hover effect to a container.
 * This replaces the messy setupTextHover function with clean React/GSAP logic.
 */
const useTextHoverEffect = (containerRef, type) => {
  
  // Use useGSAP to manage the animation lifecycle and cleanup
  useGSAP(() => {
    const container = containerRef.current;
    if (!container) return; // Exit if ref is not yet attached

    const letters = container.querySelectorAll("span");
    const { min, max, default: base } = FONT_WEIGHTS[type];
    const range = max - min;

    // 1. Animation Helper
    const animateLetter = (letter, weight, duration = 0.25) => {
      gsap.to(letter, {
        duration,
        ease: "power2.out",
        fontVariationSettings: `'wght' ${weight}`,
      });
    };

    // 2. Mouse Move Handler (Proximity Effect)
    const handleMouseMove = (e) => {
      const { left: containerLeft } = container.getBoundingClientRect();
      // Mouse position relative to the container's left edge
      const mouseX = e.clientX - containerLeft;

      letters.forEach((letter) => {
        const { left: letterLeft, width: letterWidth } = letter.getBoundingClientRect();

        // Calculate the letter's center position relative to the container
        const letterCenter = letterLeft - containerLeft + letterWidth / 2;
        const distance = Math.abs(mouseX - letterCenter);

        // Gaussian function for smooth falloff (2000 controls the effect's spread)
        const intensity = Math.exp(-(distance ** 2) / 20000); 

        // Map intensity (0 to 1) to the font weight range (min to max)
        const weight = min + range * intensity;

        animateLetter(letter, weight, 0.1);
      });
    };

    // 3. Mouse Leave Handler (Reset)
    const handleMouseLeave = () => {
      letters.forEach((letter) => {
        animateLetter(letter, base, 0.4); // Smooth transition back to base weight
      });
    };

    // Attach listeners to the container (more efficient than attaching to every letter)
    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mouseleave', handleMouseLeave);

    // Cleanup function returned by useGSAP
    return () => {
      gsap.killTweensOf(letters); // Stop any ongoing GSAP animations
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseleave', handleMouseLeave);
    };

  }, [type]);
};

// --- Welcome Component ---
const Welcome = () => {
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);

  // Apply the custom hook for the hover effect
  useTextHoverEffect(titleRef, "title");
  useTextHoverEffect(subtitleRef, "subtitle");

  return (
    // FIX: Added bg-gray-900 for background to make text visible
    <section 
      id="welcome" 
      className="p-10 min-h-screen flex flex-col justify-center items-center text-center text-white"
    >
      <p ref={subtitleRef}>
        {renderText(
            "Hey, I'm Rigzx! Welcome to my", 
            "text-3xl font-georama", 
            FONT_WEIGHTS.subtitle.default // Use configured default weight
            )}
      </p>
      <h1 ref={titleRef} className="mt-7">
          {renderText(
              "portfolio", 
              "text-9xl italic font-georama", 
              FONT_WEIGHTS.title.default // Use configured default weight
          )}
      </h1>

      <div className="small-screen mt-8 p-3 border border-red-500 text-red-400">
        <p className="text-sm">
          **Note:** This portfolio is designed for desktop and tablet screens only to showcase the hover effect properly.
        </p>
      </div>
    </section>
  )
}

export default Welcome