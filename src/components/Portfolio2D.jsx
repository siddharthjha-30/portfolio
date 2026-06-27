import { motion, useScroll, useTransform } from 'framer-motion';
import { useState, useRef } from 'react';
import { portfolioData } from '../data/portfolio';
import './Portfolio2D.css';

const AnimatedText = ({ text, className }) => {
  const letters = Array.from(text);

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
      {letters.map((letter, index) => (
        <motion.span variants={child} key={index} style={{ display: 'inline-block' }}>
          {letter === " " ? "\u00A0" : letter}
        </motion.span>
      ))}
    </motion.h1>
  );
};

const HorizontalProjects = () => {
  const targetRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: targetRef });
  
  const numProjects = portfolioData.projects.length;
  // By moving the container by -100% of its own width, plus exactly 1 viewport width, 
  // the right edge of the last card will perfectly align with the right edge of the screen!
  // We use matching string formats so Framer Motion can interpolate the numbers smoothly.
  const x = useTransform(scrollYProgress, [0, 1], ["calc(0% + 0vw)", "calc(-100% + 100vw)"]);

  return (
    <section id="projects" ref={targetRef} style={{ position: 'relative', zIndex: 2, height: `${numProjects * 100}vh` }}>
      
      <div className="sticky-section" style={{ position: 'sticky', top: 0, height: '100vh', display: 'flex', flexDirection: 'column', paddingTop: '8rem', overflow: 'hidden', paddingLeft: 0, paddingRight: 0, paddingBottom: 0 }}>
        
        <div style={{ padding: '0 5%', marginBottom: '2rem' }}>
          <h2 className="section-title" style={{ margin: 0 }}>Selected Work</h2>
        </div>
        
        <motion.div style={{ x, display: 'flex', gap: '10vw', padding: '0 5vw', width: 'max-content', flex: 1, alignItems: 'center', paddingBottom: '8rem' }}>
          {portfolioData.projects.map((project, index) => (
            <div key={index} className="project-card" style={{ width: '90vw', maxWidth: '1200px', flexShrink: 0, margin: 0 }}>
              <div className="project-image-placeholder">
                <span>[ Image Placeholder ]</span>
              </div>
              <div className="project-info">
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <div className="tech-tags">
                  {project.tech.map((t, i) => <span key={i} className="tech-tag">{t}</span>)}
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default function Portfolio2D() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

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
    <div className="portfolio-container">
      {/* NAVBAR */}
      <motion.nav 
        className="nav-bar"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
      >
        <div className="logo">{portfolioData.hero.name}</div>
        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#projects">Work</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </div>
      </motion.nav>

      {/* HERO SECTION - Base Layer */}
      <section className="sticky-section hero-section">
        <div className="section-content-wrapper">
          <AnimatedText text={portfolioData.hero.role} className="hero-title" />
          <motion.p 
            className="hero-subtitle"
            initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 1.2 }}
          >
            {portfolioData.hero.tagline}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.5 }}
          >
            <motion.a 
              href="#contact" 
              className="primary-button"
              whileHover={{ scale: 1.05, backgroundColor: "#e0e0e0" }}
              whileTap={{ scale: 0.95 }}
            >
              {portfolioData.hero.buttonText}
            </motion.a>
          </motion.div>
        </div>
      </section>

      {/* ABOUT & SKILLS - Stacks on top of Hero */}
      <motion.section id="about" className="sticky-section" style={{ zIndex: 1 }} initial="hidden" whileInView="whileInView" viewport={staggerContainer.viewport} variants={staggerContainer}>
        <div className="section-content-wrapper">
          <motion.h2 className="section-title" variants={staggerItem}>{portfolioData.about.title}</motion.h2>
          <div className="bento-grid">
            <motion.div className="card" variants={staggerItem} style={{ gridColumn: '1 / -1' }} whileHover={{ y: -5 }}>
              <p style={{ fontSize: '1.2rem', color: 'var(--text-primary)' }}>{portfolioData.about.description}</p>
              <p style={{ marginTop: '1rem' }}>Based in {portfolioData.about.location}</p>
            </motion.div>
            {portfolioData.skills.map((skill, index) => (
              <motion.div key={index} className="card" variants={staggerItem} style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }} whileHover={{ y: -5, backgroundColor: "rgba(255,255,255,0.08)" }}>
                <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{skill.name}</h3>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      <HorizontalProjects />

      {/* EXPERIENCE & EDUCATION - Stacks on top of Projects */}
      <motion.section id="experience" className="sticky-section" style={{ zIndex: 3 }} initial="hidden" whileInView="whileInView" viewport={staggerContainer.viewport} variants={staggerContainer}>
        <div className="section-content-wrapper">
          <motion.h2 className="section-title" variants={staggerItem}>Experience</motion.h2>
          <div>
            {portfolioData.experience.map((exp, index) => (
              <motion.div key={index} className="list-item" variants={staggerItem} whileHover={{ x: 10 }}>
                <div className="list-meta">
                  <p>{exp.duration}</p>
                  <p style={{color: 'var(--text-primary)', marginTop: '0.5rem'}}>{exp.company}</p>
                </div>
                <div className="list-content">
                  <h3>{exp.role}</h3>
                  <p>{exp.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
          
          <motion.h2 className="section-title" variants={staggerItem} style={{ marginTop: '6rem' }}>Education</motion.h2>
          <div>
            {portfolioData.education.map((edu, index) => (
              <motion.div key={index} className="list-item" variants={staggerItem} whileHover={{ x: 10 }}>
                <div className="list-meta">
                  <p>{edu.duration}</p>
                </div>
                <div className="list-content">
                  <h3>{edu.degree}</h3>
                  <p>{edu.institution}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* SERVICES & TESTIMONIALS - Stacks on top of Experience */}
      <motion.section className="sticky-section" style={{ zIndex: 4 }} initial="hidden" whileInView="whileInView" viewport={staggerContainer.viewport} variants={staggerContainer}>
        <div className="section-content-wrapper">
          <motion.h2 className="section-title" variants={staggerItem}>Services</motion.h2>
          <div className="bento-grid" style={{ marginBottom: '6rem' }}>
            {portfolioData.services.map((service, index) => (
              <motion.div key={index} className="card" variants={staggerItem} whileHover={{ y: -5 }}>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </motion.div>
            ))}
          </div>

          <motion.h2 className="section-title" variants={staggerItem}>Testimonials</motion.h2>
          <div className="bento-grid">
            {portfolioData.testimonials.map((test, index) => (
              <motion.div key={index} className="card" variants={staggerItem} whileHover={{ y: -5 }}>
                <p style={{fontStyle: 'italic', color: 'var(--text-primary)', marginBottom: '1.5rem'}}>"{test.feedback}"</p>
                <div>
                  <h4 style={{fontWeight: 500}}>{test.name}</h4>
                  <p style={{fontSize: '0.9rem'}}>{test.position}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* CONTACT FORM - Stacks on top of Services */}
      <motion.section id="contact" className="sticky-section" style={{ zIndex: 5, paddingBottom: '10rem' }} initial="hidden" whileInView="whileInView" viewport={staggerContainer.viewport} variants={staggerContainer}>
        <div className="section-content-wrapper">
          <motion.h2 className="section-title" variants={staggerItem}>Get in touch</motion.h2>
          <motion.div variants={staggerItem}>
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
          </motion.div>
        </div>
      </motion.section>
      
    </div>
  );
}
