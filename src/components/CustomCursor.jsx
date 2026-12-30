import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import './CustomCursor.css';

const CustomCursor = () => {
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const hasMovedRef = useRef(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Main cursor spring (fastest)
  const springConfigMain = { damping: 25, stiffness: 700, mass: 0.5 };
  const cursorX = useSpring(mouseX, springConfigMain);
  const cursorY = useSpring(mouseY, springConfigMain);

  // Trail springs with more delay
  const springConfigTrail1 = { damping: 20, stiffness: 400, mass: 0.8 };
  const trail1X = useSpring(mouseX, springConfigTrail1);
  const trail1Y = useSpring(mouseY, springConfigTrail1);

  // Even slower trail
  const springConfigTrail2 = { damping: 15, stiffness: 200, mass: 1.2 };
  const trail2X = useSpring(mouseX, springConfigTrail2);
  const trail2Y = useSpring(mouseY, springConfigTrail2);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!mediaQuery.matches) return;

    document.documentElement.classList.add('custom-cursor-active');

    const updateMousePosition = (e) => {
      if (!hasMovedRef.current) {
        hasMovedRef.current = true;
        mouseX.jump(e.clientX);
        mouseY.jump(e.clientY);
        cursorX.jump(e.clientX);
        cursorY.jump(e.clientY);
        trail1X.jump(e.clientX);
        trail1Y.jump(e.clientY);
        trail2X.jump(e.clientX);
        trail2Y.jump(e.clientY);
      } else {
        mouseX.set(e.clientX);
        mouseY.set(e.clientY);
      }
      setIsVisible((prev) => (prev ? prev : true));
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      if (!(target instanceof Element)) {
        setIsHovering(false);
        return;
      }

      // Check if hovering over a clickable element or a form input
      const tagName = target.tagName.toLowerCase();
      if (
        tagName === 'a' ||
        tagName === 'button' ||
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
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', updateMousePosition);
      window.removeEventListener('mouseover', handleMouseOver);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [mouseX, mouseY, cursorX, cursorY, trail1X, trail1Y, trail2X, trail2Y]);

  return (
    <>
      <motion.div
        className="cursor-trail-2"
        style={{ x: trail2X, y: trail2Y }}
      />
      <motion.div
        className={`cursor-trail-1 ${isHovering ? 'hovering' : ''}`}
        style={{ x: trail1X, y: trail1Y }}
        initial={false}
        animate={{
          scale: isHovering ? 1.5 : 1,
          opacity: isVisible ? 1 : 0,
        }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      />
      <motion.div
        className={`cursor-main ${isHovering ? 'hovering' : ''}`}
        style={{ x: cursorX, y: cursorY }}
        initial={false}
        animate={{
          scale: isHovering ? 0 : 1,
          opacity: isVisible && !isHovering ? 1 : 0,
        }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      />
    </>
  );
};

export default CustomCursor;
