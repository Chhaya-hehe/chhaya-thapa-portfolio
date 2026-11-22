import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import CrowdFooter from './CrowdFooter.jsx';
import './landing-page.css';

const skills = ['React', 'JavaScript', 'HTML / CSS', 'Tailwind', 'AI Workflows', 'Deployment'];

const services = [
  {
    icon: '/images/icon-1.png',
    title: 'Web development',
    description: 'Fast, responsive websites shaped around your goals and ready for real-world use.',
  },
  {
    icon: '/images/icon-2.png',
    title: 'AI-powered workflows',
    description: 'Useful AI features and connected tools that make digital experiences work smarter.',
  },
  {
    icon: '/images/icon-3.png',
    title: 'From idea to launch',
    description: 'Thoughtful design, reliable builds, and the details needed to take your idea live.',
  },
];

const projects = [
  {
    id: '01',
    name: 'Safaya.ai',
    subtitle: 'AI Background Remover',
    description: 'An AI-powered image background remover that lets users upload an image and get a clean, background-free PNG through a simple and seamless workflow.',
    tags: ['Lovable', 'Supabase', 'n8n', 'Cloudinary', 'API', 'AI'],
    href: 'https://safaya-clear-cut.vercel.app/',
    visual: 'safaya',
  },
  {
    id: '02',
    name: 'Vastraani',
    subtitle: 'AI Virtual Wardrobe',
    description: 'An AI-powered virtual wardrobe where users upload a photo and see outfits on themselves — built to make online fashion decisions faster and more personal, with a fully responsive try-on flow.',
    tags: ['HTML', 'CSS', 'JavaScript', 'Tailwind', 'AI'],
    href: 'https://deft-otter-4623ce.netlify.app/',
    visual: 'vastraani',
  },
];

function useScrollReveals() {
  useEffect(() => {
    const elements = document.querySelectorAll('.landing-page [data-reveal]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -5% 0px' });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
}

function PortfolioPreview({ project }) {
  if (project.visual === 'safaya') {
    return (
      <div className="landing-work-preview landing-work-safaya" aria-hidden="true">
        <div className="preview-browser-bar"><i /><i /><i /><span>SAFAYA.AI</span></div>
        <div className="preview-safaya-content">
          <small>MAKE THE BACKGROUND DISAPPEAR</small>
          <strong>One image.<br />A cleaner canvas.</strong>
          <div className="preview-image-tiles"><span>IMAGE</span><b>→</b><span>PNG</span></div>
        </div>
      </div>
    );
  }
  return (
    <div className="landing-work-preview landing-work-vastraani" aria-hidden="true">
      <div className="preview-browser-bar"><i /><i /><i /><span>VASTRAANI</span></div>
      <div className="preview-wardrobe-content">
        <small>YOUR WARDROBE, REIMAGINED</small>
        <strong>Try a new<br />perspective.</strong>
        <div className="preview-outfit-row"><span /><span /><span /><span /></div>
      </div>
    </div>
  );
}

function LandingNavigation() {
  return (
    <header className="landing-nav">
      <div className="landing-nav-inner">
        <Link className="landing-wordmark" to="/" aria-label="Chhaya Thapa home">Chhaya Thapa<span>.</span></Link>
        <nav className="landing-nav-links" aria-label="Main navigation">
          <a href="#about">Services</a>
          <a href="#projects">Work</a>
          <a href="#journey">Process</a>
          <Link className="landing-nav-portfolio" to="/portfolio">Portfolio <span aria-hidden="true">↗</span></Link>
        </nav>
      </div>
    </header>
  );
}

export default function LandingPage() {
  useScrollReveals();

  return (
    <>
      <div className="landing-page">
        <LandingNavigation />

        <main>
          <section className="landing-hero landing-shell" id="home">
            <div className="landing-hero-copy">
              <p className="landing-kicker landing-hero-stagger landing-delay-1">AI-POWERED WEB DEVELOPER <span>·</span> DELHI, INDIA</p>
              <h1 className="landing-hero-stagger landing-delay-2">Ideas into<br /><em>impactful</em> websites.</h1>
              <p className="landing-hero-intro landing-hero-stagger landing-delay-3">I’m Chhaya Thapa, an AI-Powered Web Developer building fast, responsive websites that help your next idea move forward.</p>
              <div className="landing-hero-actions landing-hero-stagger landing-delay-4">
                <Link className="landing-button landing-button-primary" to="/contact.html">Start a Project <span aria-hidden="true">↗</span></Link>
                <Link className="landing-button landing-button-outline" to="/portfolio">Explore Portfolio <span aria-hidden="true">→</span></Link>
              </div>
              <p className="landing-availability landing-hero-stagger landing-delay-5"><span /> Available for freelance work</p>
            </div>
            <div className="landing-hero-art landing-hero-stagger landing-delay-3">
              <span className="landing-hero-index" aria-hidden="true">01 / 05</span>
              <img src="/images/hero-dev.png" alt="Illustration of Chhaya working on a laptop" />
              <span className="landing-hero-art-caption">Curiosity, meet code.</span>
            </div>
            <span className="landing-hero-watermark" aria-hidden="true">CHHAYA</span>
          </section>

          <section className="landing-tech-strip" aria-label="Core technologies">
            <div className="landing-tech-label">TOOLS I WORK WITH</div>
            <div className="landing-tech-window">
              <div className="landing-tech-track">
                {[...skills, ...skills].map((skill, index) => (
                  <span key={`${skill}-${index}`} aria-hidden={index >= skills.length ? 'true' : undefined}>{skill}</span>
                ))}
              </div>
            </div>
          </section>

          <section className="landing-section landing-services landing-shell" id="about">
            <div className="landing-section-heading" data-reveal>
              <p className="landing-kicker">WHAT I DO <span>—</span> 01</p>
              <h2>Good work starts<br />with a clear idea.</h2>
              <p>From a first sketch to a product people can use, I bring the pieces together.</p>
            </div>
            <div className="landing-service-grid">
              {services.map((service, index) => (
                <article className="landing-service-card" data-reveal key={service.title} style={{ '--reveal-order': index }}>
                  <img src={service.icon} alt="" loading="lazy" />
                  <span className="landing-card-index">0{index + 1}</span>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <span className="landing-card-arrow" aria-hidden="true">↗</span>
                </article>
              ))}
            </div>
          </section>

          <section className="landing-section landing-work landing-shell" id="projects">
            <div className="landing-section-heading landing-work-heading" data-reveal>
              <div>
                <p className="landing-kicker">SELECTED WORK <span>—</span> 02</p>
                <h2>Made with purpose.</h2>
              </div>
              <p>A couple of ideas I’ve helped bring to life.</p>
            </div>
            <div className="landing-work-grid">
              {projects.map((project, index) => (
                <article className="landing-project-card" data-reveal key={project.name} style={{ '--reveal-order': index }}>
                  <a className="landing-project-visual-link" href={project.href} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.name}`}>
                    <PortfolioPreview project={project} />
                  </a>
                  <div className="landing-project-details">
                    <div className="landing-project-title-row"><span>{project.id} / {project.subtitle}</span><a href={project.href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.name}`}>
                      <h3>{project.name}</h3><span aria-hidden="true">↗</span>
                    </a></div>
                    <p>{project.description}</p>
                    <div className="landing-project-tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                  </div>
                </article>
              ))}
            </div>
            <div className="landing-work-more" data-reveal>
              <Link className="landing-button landing-button-outline" to="/portfolio">View Full Portfolio <span aria-hidden="true">→</span></Link>
            </div>
          </section>

          <section className="landing-section landing-process landing-shell" id="journey">
            <div className="landing-section-heading" data-reveal>
              <p className="landing-kicker">A SIMPLE PROCESS <span>—</span> 03</p>
              <h2>From first hello<br />to live on the web.</h2>
            </div>
            <div className="landing-process-grid">
              {[
                ['01', 'Discuss', 'We start with your goals, your audience, and the idea you want to move forward.'],
                ['02', 'Build', 'I shape and build a fast, responsive experience around what your project needs.'],
                ['03', 'Launch', 'We polish the details, publish your site, and get it ready for the world.'],
              ].map(([number, title, description], index) => (
                <article className="landing-process-step" data-reveal key={number} style={{ '--reveal-order': index }}>
                  <span className="landing-process-number">{number}<i>.</i></span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="landing-final-cta landing-shell" id="contact" data-reveal>
            <div>
              <p className="landing-kicker">NEXT UP <span>—</span> LET’S MAKE IT REAL</p>
              <h2>Have a project<br />in mind<span>?</span></h2>
              <p>Tell me what you’re imagining. We can make a good start over email.</p>
            </div>
            <Link className="landing-button landing-button-primary" to="/contact.html">Let’s talk <span aria-hidden="true">↗</span></Link>
          </section>
        </main>
      </div>
      <CrowdFooter />
    </>
  );
}
