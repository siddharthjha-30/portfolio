import React, { useState, useEffect } from 'react';
import { motion, useSpring } from 'framer-motion';
import './CustomCursor.css';

const CustomCursor = () => {
  const [mousePosition, setMousePosition] = useState({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const updateMousePosition = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      // Check if hovering over a clickable element or a form input
      if (
        target.tagName.toLowerCase() === 'a' || 
        target.tagName.toLowerCase() === 'button' || 
        target.closest('a') || 
        target.closest('button') ||
        target.classList.contains('form-input') ||
        target.classList.contains('form-textarea')
      ) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener('mousemove', updateMousePosition);
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('mousemove', updateMousePosition);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  // Main cursor spring (fastest)
  const springConfigMain = { damping: 25, stiffness: 700, mass: 0.5 };
  const cursorX = useSpring(mousePosition.x, springConfigMain);
  const cursorY = useSpring(mousePosition.y, springConfigMain);

  // Trail springs with more delay
  const springConfigTrail1 = { damping: 20, stiffness: 400, mass: 0.8 };
  const trail1X = useSpring(mousePosition.x, springConfigTrail1);
  const trail1Y = useSpring(mousePosition.y, springConfigTrail1);

  // Even slower trail
  const springConfigTrail2 = { damping: 15, stiffness: 200, mass: 1.2 };
  const trail2X = useSpring(mousePosition.x, springConfigTrail2);
  const trail2Y = useSpring(mousePosition.y, springConfigTrail2);

  return (
    <>
      <motion.div
        className="cursor-trail-2"
        style={{ x: trail2X, y: trail2Y }}
      />
      <motion.div
        className={`cursor-trail-1 ${isHovering ? 'hovering' : ''}`}
        style={{ x: trail1X, y: trail1Y }}
      />
      <motion.div
        className={`cursor-main ${isHovering ? 'hovering' : ''}`}
        style={{ x: cursorX, y: cursorY }}
      />
    </>
  );
};

export default CustomCursor;
