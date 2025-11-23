import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

const FONT_WEIGHTS = {
  title: { min: 400, max: 900, default: 400 },
  subtitle: { min: 100, max: 400, default: 100 },
};

const renderText = (text, className, baseWeight = 400) => {
  return [...text].map((char, i) => (
    <span 
        key={i} 
        className={className} 
        style={{ fontVariationSettings: `'wght' ${baseWeight}` }}>
        {char === " " ? "\u00A0" : char}
    </span>
  ));
};

const setupTextHover = (container, type) => {
    if(!container) return;

    const letters = container.querySelectorAll("span");
    const { min, max, default: base } = FONT_WEIGHTS[type];

    const animateLetter = (letter, weight, duration = 0.25) => {
        return gsap.to(letter, {
            duration,
            ease: "power2.out",
            fontVariationSettings: `'wght' ${weight}`,
        });
    };

    const handleMouseMove = (e) => {
        const { left } = container.getBoundingClientRect();
        // Calculate mouse position relative to container
        const mouseX = e.clientX - left;
        // Simple parallax effect - adjust weight based on mouse position
        letters.forEach((letter) => {
          const { left: l, width: w } = letter.getBoundingClientRect();
          const distance = Math.abs(mouseX - (l - left + w / 2));
          const intensity = Math.exp(-(distance ** 2) / 2000);

          animateLetter(letter, min + (max - min) * intensity);
          /*
          const letterCenter = l + w / 2;
          const distanceFromCenter = Math.abs(mouseX - letterCenter);
          const maxDistance = container.offsetWidth / 2;
          const intensity = 1 - (distanceFromCenter / maxDistance);
          const weight = Math.max(FONT_WEIGHTS.title.min, Math.min(FONT_WEIGHTS.title.max, base + intensity * 200));
          animateLetter(letter, weight, 0.1);
        });
        const weight = Math.max(FONT_WEIGHTS.title.min, Math.min(FONT_WEIGHTS.title.max, 400 + (mouseX / container.offsetWidth) * 200));
        animateLetter(e.target, weight);
    };

    // Attach event listeners to letters
    letters.forEach(letter => {
        letter.addEventListener('mousemove', handleMouseMove);
    });

    // Cleanup on unmount
    return () => {
        letters.forEach(letter => {
            letter.removeEventListener('mousemove', handleMouseMove); */
        });
    };

    const handleMouseLeave = () => {
        letters.forEach(letter => {
            // animateLetter(letter, FONT_WEIGHTS.title.default);
            animateLetter(letter, base, 0.3);

            container.removeEventListener('mousemove', handleMouseMove);
            container.removeEventListener('mouseleave', handleMouseLeave);

            return () => {
                container.removeEventListener('mousemove', handleMouseMove);
                container.removeEventListener('mouseleave', handleMouseLeave);
            };
        });
    };

    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mouseleave', handleMouseLeave);
    /*
    container.addEventListener('mouseleave', () => {
        letters.forEach(letter => {
            animateLetter(letter, FONT_WEIGHTS[variant]?.default || 400);
        });
    });*/
    
    // Cleanup on unmount
    /*
    return () => {
        container.removeEventListener('mousemove', handleMouseMove);
        container.removeEventListener('mouseleave', () => {
            letters.forEach(letter => {
                animateLetter(letter, FONT_WEIGHTS[variant]?.default || 400);
            });
        });
    };
    */
};


const Welcome = () => {
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);

  useGSAP(() => {
    setupTextHover(titleRef.current, "title");
    setupTextHover(subtitleRef.current, "subtitle");
  }, []);

  return (
    <section id="welcome">
      <p ref={subtitleRef}>
        {renderText(
            "Hey, I'm Rigzx! Welcome to my", 
            "text-3xl font-georama", 
            100,
            )}
        </p>
        <h1 ref={titleRef} className="mt-7">
            {renderText("portfolio", "text-9xl italic font-georama")}
        </h1>

      <div className="small-screen">
        <p>This portfolio is designed for desktop and tablet screens only.</p>
      </div>
    </section>
  )
}

export default Welcome