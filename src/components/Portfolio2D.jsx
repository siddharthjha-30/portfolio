import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import { useState, useRef, useEffect } from 'react';
import { portfolioData } from '../data/portfolio';
import './Portfolio2D.css';

function useHorizontalSnapScroll(numSections) {
  const containerRef = useRef();
  const trackRef = useRef();
  const [currentIndex, setCurrentIndex] = useState(0);
  const indexValue = useMotionValue(0);
  const springIndex = useSpring(indexValue, { damping: 25, stiffness: 120, mass: 0.5 });
  const x = useTransform(springIndex, (v) => `-${v * 100}vw`);
  
  const accumulatedDelta = useRef(0);
  const isTransitioning = useRef(false);
  const lastWheelTime = useRef(Date.now());

  useEffect(() => {
    indexValue.set(currentIndex);
    isTransitioning.current = true;
    const timeout = setTimeout(() => {
      isTransitioning.current = false;
    }, 800); // 800ms cooldown prevents skipping multiple sections
    return () => clearTimeout(timeout);
  }, [currentIndex, indexValue]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onWheel = e => {
      if (window.innerWidth < 992) return; // Only apply on desktop
      
      const now = Date.now();
      if (now - lastWheelTime.current > 100) {
        accumulatedDelta.current = 0; // Reset accumulator on pause
      }
      lastWheelTime.current = now;

      const scrollableParent = e.target.closest('.vertical-scroll-section');
      if (scrollableParent) {
        const isActuallyScrollable = (scrollableParent.scrollHeight - scrollableParent.clientHeight) > 2;
        if (isActuallyScrollable) {
          const canScrollDown = scrollableParent.scrollTop + scrollableParent.clientHeight < scrollableParent.scrollHeight - 1;
          const canScrollUp = scrollableParent.scrollTop > 1;
          
          if (e.deltaY > 0 && canScrollDown) return;
          if (e.deltaY < 0 && canScrollUp) return;
        }
      }
      
      const isHorizontalSwipe = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const delta = isHorizontalSwipe ? e.deltaX : e.deltaY;

      if (delta !== 0) {
        e.preventDefault();
        if (isTransitioning.current) return;
        
        accumulatedDelta.current += delta;
        
        if (accumulatedDelta.current > 50) {
          setCurrentIndex(prev => (prev < numSections - 1 ? prev + 1 : prev));
          accumulatedDelta.current = 0;
        } else if (accumulatedDelta.current < -50) {
          setCurrentIndex(prev => (prev > 0 ? prev - 1 : prev));
          accumulatedDelta.current = 0;
        }
      }
    };
    
    container.addEventListener('wheel', onWheel, { passive: false });
    return () => container.removeEventListener('wheel', onWheel);
  }, [numSections]);

  return { containerRef, trackRef, x, currentIndex, setCurrentIndex };
}

const AnimatedText = ({ text, className }) => {
  const words = text.split(" ");

  const container = {
    hidden: { opacity: 0 },
    visible: (i = 1) => ({
      opacity: 1,
      transition: { staggerChildren: 0.05, delayChildren: 0.2 * i },
    }),
  };

  const child = {
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: { type: 'spring', damping: 12, stiffness: 100 },
    },
    hidden: {
      opacity: 0,
      y: 20,
      filter: 'blur(10px)',
      transition: { type: 'spring', damping: 12, stiffness: 100 },
    },
  };

  return (
    <motion.h1
      className={className}
      style={{ overflow: 'hidden', display: 'flex', flexWrap: 'wrap' }}
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
    >
      {words.map((word, wordIndex) => (
        <span key={wordIndex} style={{ display: 'inline-block', whiteSpace: 'nowrap', marginRight: '0.25em' }}>
          {Array.from(word).map((letter, letterIndex) => (
            <motion.span variants={child} key={letterIndex} style={{ display: 'inline-block' }}>
              {letter}
            </motion.span>
          ))}
        </span>
      ))}
    </motion.h1>
  );
};

const Typewriter = ({ words }) => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const word = words[currentWordIndex];
    const typeSpeed = isDeleting ? 40 : 120;
    
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        setCurrentText(word.substring(0, currentText.length + 1));
        if (currentText === word) {
          setTimeout(() => setIsDeleting(true), 1500); // Wait before deleting
        }
      } else {
        setCurrentText(word.substring(0, currentText.length - 1));
        if (currentText === '') {
          setIsDeleting(false);
          setCurrentWordIndex((prev) => (prev + 1) % words.length);
        }
      }
    }, typeSpeed);
    
    return () => clearTimeout(timeout);
  }, [currentText, isDeleting, currentWordIndex, words]);

  return (
    <span className="typewriter-text">
      {currentText}
      <span className="typewriter-cursor">|</span>
    </span>
  );
};

// Horizontal projects removed in favor of vertical scrolling

export default function Portfolio2D() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Total of 7 sections: Hero, About, Projects, Experience, Services, Testimonials, Contact
  const { containerRef, trackRef, x, currentIndex, setCurrentIndex } = useHorizontalSnapScroll(7);

  const handleNavClick = (e, index) => {
    if (window.innerWidth >= 992) {
      e.preventDefault();
      setCurrentIndex(index);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Replace this with your actual Google Apps Script Web App URL
    const scriptURL = 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE';
    
    try {
      if (scriptURL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
        // Mock success if URL is not configured
        setTimeout(() => setSuccess(true), 1500);
      } else {
        const response = await fetch(scriptURL, { method: 'POST', body: new FormData(e.target) });
        if (response.ok) setSuccess(true);
      }
    } catch (error) {
      console.error('Error!', error.message);
    }
    setIsSubmitting(false);
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    whileInView: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    },
    viewport: { once: true, margin: "-50px" }
  };

  const staggerItem = {
    hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
    whileInView: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <>
      {/* NAVBAR is now outside the scroll container so it stays fixed on screen */}
      <motion.nav 
        className="nav-bar"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
      >
        <div style={{ width: 'max-content', minWidth: '200px' }}>
          {currentIndex !== 0 && (
            <motion.div 
              layout 
              layoutId="brand-logo" 
              className="logo"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {portfolioData.hero.name}
            </motion.div>
          )}
        </div>
        <motion.div 
          className="nav-links"
          initial={{ opacity: 0 }}
          animate={{ 
            opacity: currentIndex === 0 ? 0 : 1,
            pointerEvents: currentIndex === 0 ? 'none' : 'auto' 
          }}
          transition={{ duration: 0.3 }}
        >
          <a href="#about" onClick={(e) => handleNavClick(e, 1)}>About</a>
          <a href="#projects" onClick={(e) => handleNavClick(e, 2)}>Work</a>
          <a href="#experience" onClick={(e) => handleNavClick(e, 3)}>Experience</a>
          <a href="#contact" onClick={(e) => handleNavClick(e, 6)}>Contact</a>
        </motion.div>
      </motion.nav>

      {/* Outer wrapper to handle wheel events and hide horizontal overflow */}
      <div ref={containerRef} className="portfolio-wrapper">
        
        {/* Inner track that smoothly translates left/right */}
        <motion.div className="portfolio-container" ref={trackRef} style={{ x: x }}>


      {/* HERO SECTION - Base Layer */}
      <section className="vertical-scroll-section hero-section" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0' }}>
        <div className="section-content-wrapper" style={{ alignItems: 'flex-start', textAlign: 'left', marginLeft: '5vw' }}>
          <h1 style={{ fontSize: 'clamp(3rem, 6vw, 5rem)', fontWeight: 800, margin: 0, textTransform: 'uppercase', lineHeight: 1.1 }}>I'M A</h1>
          <h1 style={{ fontSize: 'clamp(3rem, 6vw, 5rem)', fontWeight: 800, margin: 0, marginBottom: '1.5rem', textTransform: 'uppercase', lineHeight: 1.1 }}>
            <Typewriter words={['SOFTWARE ENGINEER', 'FULL-STACK DEV', 'UI/UX DESIGNER']} />
          </h1>
          
          <div style={{ minHeight: '30px', marginBottom: '2.5rem' }}>
            {currentIndex === 0 && (
              <motion.div 
                layout 
                layoutId="brand-logo" 
                style={{ fontSize: '1rem', letterSpacing: '4px', textTransform: 'uppercase', color: 'var(--text-secondary)' }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              >
                {portfolioData.hero.name}
              </motion.div>
            )}
          </div>
          
          <div style={{ display: 'flex', gap: '1rem' }}>
            <a href="#" className="hero-social-link" title="GitHub">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
            </a>
            <a href="#" className="hero-social-link" title="Instagram">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
            </a>
            <a href="#" className="hero-social-link" title="LinkedIn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
            </a>
            <a href="mailto:hello@siddharth.com" className="hero-social-link" title="Email">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
            </a>
          </div>
        </div>
      </section>

      {/* ABOUT & SKILLS - Stacks on top of Hero */}
      <motion.section id="about" className="vertical-scroll-section">
        <div className="section-content-wrapper">
          <div className="about-layout">
            <motion.div 
              className="about-image-placeholder hover-lift"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              [ Profile Image ]
            </motion.div>
            
            <motion.div 
              className="about-text"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <h2 className="section-title" style={{ marginBottom: '2rem' }}>About Me</h2>
              <p>{portfolioData.about.description}</p>
              <p className="location">Based in {portfolioData.about.location}</p>
              
              <h2 className="section-title" style={{ marginTop: '2rem', marginBottom: '2rem' }}>Skills</h2>
              <div className="skills-grid">
                {portfolioData.skills.map((skill, index) => (
                  <motion.div 
                    key={index} 
                    className="card hover-lift skill-card" 
                    style={{ padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', borderRadius: '12px' }}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                  >
                    <h3 style={{ fontSize: '0.9rem', margin: 0, fontWeight: 500 }}>{skill.name}</h3>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* PROJECTS - Stacks on top of About */}
      <motion.section id="projects" className="vertical-scroll-section">
        <div className="section-content-wrapper">
          <h2 className="section-title">Selected Work</h2>
          <div className="projects-grid">
            {portfolioData.projects.map((project, index) => (
              <motion.div 
                key={index} 
                className="project-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="project-image-placeholder">
                  <span>[ Image Placeholder ]</span>
                </div>
                <div className="project-info">
                  <div className="project-banner-header">
                    <div>
                      <h3 className="project-title-large">{project.title}</h3>
                    </div>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: '0.2rem' }}>
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                  </div>
                  <p>{project.description}</p>
                  <div className="tech-tags">
                    {project.tech.map((t, i) => <span key={i} className="tech-tag">{t}</span>)}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* EXPERIENCE - Stacks on top of Projects */}
      <motion.section id="experience" className="vertical-scroll-section">
        <div className="section-content-wrapper">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '3rem' }}>
            
            {/* Experience Column */}
            <div>
              <h2 className="section-title">Experience</h2>
              <div>
                {portfolioData.experience.map((exp, index) => (
                  <div key={index} className="list-item">
                    <div className="list-meta">
                      <span>{exp.duration}</span>
                      <br />
                      <strong style={{ color: 'var(--text-primary)' }}>{exp.company}</strong>
                    </div>
                    <div className="list-content">
                      <h3>{exp.role}</h3>
                      <p>{exp.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Education Column */}
            <div>
              <h2 className="section-title">Education</h2>
              <div>
                {portfolioData.education?.map((edu, index) => (
                  <div key={index} className="list-item">
                    <div className="list-meta">
                      <span>{edu.duration}</span>
                      <br />
                      <strong style={{ color: 'var(--text-primary)' }}>{edu.institution}</strong>
                    </div>
                    <div className="list-content">
                      <h3>{edu.degree}</h3>
                      <p>{edu.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </motion.section>

      {/* SERVICES - Stacks on top of Education */}
      <motion.section id="services" className="vertical-scroll-section">
        <div className="section-content-wrapper">
          <h2 className="section-title">Services</h2>
          <div className="bento-grid">
            {portfolioData.services.map((service, index) => (
              <div key={index} className="card">
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* TESTIMONIALS - Stacks on top of Services */}
      <motion.section id="testimonials" className="vertical-scroll-section">
        <div className="section-content-wrapper">
          <h2 className="section-title">Client Feedback</h2>
          <div className="bento-grid">
            {portfolioData.testimonials.map((test, index) => (
              <div key={index} className="card">
                <p style={{ fontStyle: 'italic', marginBottom: '2rem' }}>"{test.feedback}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
                  <div>
                    <h4 style={{ margin: 0, fontSize: '1rem' }}>{test.name}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{test.position}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* CONTACT - Stacks on top of Testimonials */}
      <motion.section id="contact" className="vertical-scroll-section" style={{ paddingBottom: '2rem' }}>
        <div className="section-content-wrapper" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          
          <div className="contact-layout" style={{ flex: 1, alignItems: 'flex-start' }}>
            {/* Left: Contact Form */}
            <div>
              <h2 className="section-title">Get in touch</h2>
              <div>
                {success ? (
                  <div style={{ padding: '2rem', border: '1px solid var(--border-color)', borderRadius: '12px', textAlign: 'center', maxWidth: '600px' }}>
                    <h3 style={{ color: 'var(--text-primary)', margin: 0 }}>Message Received!</h3>
                    <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>I will get back to you shortly.</p>
                  </div>
                ) : (
                  <form className="contact-form" onSubmit={handleContactSubmit}>
                    <input type="text" name="name" className="form-input" placeholder="Your Name" required />
                    <input type="email" name="email" className="form-input" placeholder="Your Email" required />
                    <textarea name="message" className="form-textarea" placeholder="Your Message" required></textarea>
                    <motion.button 
                      type="submit" 
                      className="primary-button" 
                      style={{marginTop: '1rem', border: 'none', cursor: 'pointer', width: 'max-content'}}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Sending...' : 'Send Message'}
                    </motion.button>
                  </form>
                )}
              </div>
            </div>

            {/* Right: Links & Footer */}
            <div className="contact-links-container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              
              {/* Top Left: Pages */}
              <div className="contact-links-column">
                <h3 style={{ marginTop: 0, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Pages</h3>
                <motion.a whileHover={{ x: 5, color: '#fff' }} href="#about" onClick={(e) => handleNavClick(e, 1)} className="footer-link">About</motion.a>
                <motion.a whileHover={{ x: 5, color: '#fff' }} href="#projects" onClick={(e) => handleNavClick(e, 2)} className="footer-link">Work</motion.a>
                <motion.a whileHover={{ x: 5, color: '#fff' }} href="#experience" onClick={(e) => handleNavClick(e, 3)} className="footer-link">Experience</motion.a>
                <motion.a whileHover={{ x: 5, color: '#fff' }} href="#services" onClick={(e) => handleNavClick(e, 4)} className="footer-link">Services</motion.a>
              </div>

              {/* Top Right: Legal & Contact */}
              <div className="contact-links-column">
                <h3 style={{ marginTop: 0, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Legal & Contact</h3>
                <motion.a whileHover={{ x: 5, color: '#fff' }} href="#" className="footer-link">Privacy Policy</motion.a>
                <motion.a whileHover={{ x: 5, color: '#fff' }} href="#" className="footer-link">Terms of Service</motion.a>
                <motion.a whileHover={{ x: 5, color: '#fff' }} href="mailto:hello@siddharth.com" className="footer-link">hello@siddharth.com</motion.a>
              </div>
              
              {/* Bottom Left: Socials */}
              <div style={{ display: 'flex', alignItems: 'center', marginTop: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <motion.a whileHover={{ scale: 1.1, rotate: -5 }} href="#" className="hero-social-link" title="GitHub">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                  </motion.a>
                  <motion.a whileHover={{ scale: 1.1, rotate: 5 }} href="#" className="hero-social-link" title="Instagram">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                  </motion.a>
                  <motion.a whileHover={{ scale: 1.1, rotate: -5 }} href="#" className="hero-social-link" title="LinkedIn">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                  </motion.a>
                </div>
              </div>

              {/* Bottom Right: Made With Love */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', marginTop: '1rem' }}>
                <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>Made with ❤️ by Siddharth Jha</p>
              </div>
            </div>
          </div>

        </div>
      </motion.section>
        
        </motion.div>
      </div>

      {/* Progress Bar for Desktop Scroll */}
      <motion.div 
        className="scroll-progress" 
        style={{ scaleX: ((currentIndex) / 6) }} 
      />
    </>
  );
}
