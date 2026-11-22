import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import homeMarkup from './content/home.html?raw';
import contactMarkup from './content/contact.html?raw';
import CrowdFooter from './CrowdFooter.jsx';
import LandingPage from './LandingPage.jsx';
import './styles.css';

function HomePage() {
  useEffect(() => {
    const roles = ['Web Developer', 'UGC Content Creator', 'Data Analyst'];
    const roleElement = document.getElementById('roleLoop');
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let timer;
    const tick = () => {
      if (!roleElement) return;
      const current = roles[roleIndex];
      charIndex += deleting ? -1 : 1;
      roleElement.textContent = current.slice(0, charIndex);
      if (!deleting && charIndex === current.length) {
        deleting = true;
        timer = window.setTimeout(tick, 1400);
        return;
      }
      if (deleting && charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
      }
      timer = window.setTimeout(tick, deleting ? 40 : 70);
    };
    tick();

    const navLinks = [...document.querySelectorAll('.nav-link')];
    const sections = [...document.querySelectorAll('main section[id]')];
    const setActiveLink = (id) => navLinks.forEach((link) => link.classList.toggle('active', link.dataset.section === id));
    const updateActiveNav = () => {
      if (!sections.length) return;
      const line = window.scrollY + window.innerHeight * 0.48;
      let active = sections[0];
      sections.forEach((section) => { if (section.getBoundingClientRect().top + window.scrollY <= line) active = section; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) active = sections.at(-1);
      setActiveLink(active.id);
    };
    navLinks.forEach((link) => link.addEventListener('click', () => setActiveLink(link.dataset.section)));
    window.addEventListener('scroll', updateActiveNav, { passive: true });
    window.addEventListener('resize', updateActiveNav);
    setActiveLink((location.hash || '#home').slice(1));
    updateActiveNav();

    const tabs = [...document.querySelectorAll('[data-project-tab]')];
    const panels = [...document.querySelectorAll('.project-panel')];
    tabs.forEach((tab) => tab.addEventListener('click', () => {
      const panelId = tab.dataset.projectTab;
      tabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle('active', active);
        item.setAttribute('aria-selected', String(active));
      });
      panels.forEach((panel) => {
        const active = panel.id === panelId;
        panel.classList.toggle('active', active);
        panel.hidden = !active;
      });
    }));

    const items = [...document.querySelectorAll('.journey-item')];
    let journeyFrame = 0;
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('is-visible');
    }), { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
    items.forEach((item) => observer.observe(item));
    const updateJourney = () => {
      const track = document.querySelector('.journey-track');
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const viewLine = window.innerHeight * 0.58;
      const progress = Math.max(0, Math.min(1, (viewLine - rect.top) / rect.height));
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      track.style.setProperty('--journey-progress', reduceMotion ? '1' : String(progress));
      if (reduceMotion) return;
      let closest;
      let distance = Infinity;
      items.forEach((item) => {
        const nextDistance = Math.abs(item.getBoundingClientRect().top + item.offsetHeight / 2 - viewLine);
        if (nextDistance < distance) { distance = nextDistance; closest = item; }
      });
      if (closest && distance < window.innerHeight * 0.42) setCurrentJourney(closest, items);
    };
    const queueJourneyUpdate = () => {
      if (journeyFrame) return;
      journeyFrame = window.requestAnimationFrame(() => {
        journeyFrame = 0;
        updateJourney();
      });
    };
    items.forEach((item) => item.querySelector('.journey-marker')?.addEventListener('click', () => setCurrentJourney(item, items)));
    window.addEventListener('scroll', queueJourneyUpdate, { passive: true });
    window.addEventListener('resize', queueJourneyUpdate);
    updateJourney();

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', updateActiveNav);
      window.removeEventListener('resize', updateActiveNav);
      window.removeEventListener('scroll', queueJourneyUpdate);
      window.removeEventListener('resize', queueJourneyUpdate);
      if (journeyFrame) window.cancelAnimationFrame(journeyFrame);
      observer.disconnect();
    };
  }, []);

  return <div className="home-page" dangerouslySetInnerHTML={{ __html: homeMarkup }} />;
}

function setCurrentJourney(activeItem, items) {
  items.forEach((item) => {
    const active = item === activeItem;
    item.classList.toggle('is-current', active);
    item.querySelector('.journey-marker')?.setAttribute('aria-pressed', String(active));
  });
}

function ContactPage() {
  useEffect(() => {
    document.body.classList.add('contact-page-body');
    const form = document.getElementById('projectInquiryForm');
    const status = document.getElementById('formStatus');
    const onSubmit = async (event) => {
      event.preventDefault();
      if (!form?.reportValidity() || !status) return;

      const submitButton = form.querySelector('.form-submit');
      if (submitButton) submitButton.disabled = true;
      status.textContent = 'Sending your inquiry…';

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'The inquiry could not be sent.');
        }
        status.textContent = 'Thanks! Your inquiry has been sent successfully.';
        form.reset();
      } catch {
        status.textContent = 'Your inquiry could not be sent. Please try again or email Chhayathapa04@gmail.com.';
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    };
    form?.addEventListener('submit', onSubmit);
    return () => {
      document.body.classList.remove('contact-page-body');
      form?.removeEventListener('submit', onSubmit);
    };
  }, []);
  return <div dangerouslySetInnerHTML={{ __html: contactMarkup }} />;
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' });
      else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return null;
}

function PortfolioRoute() {
  return <><HomePage /><CrowdFooter /></>;
}

function ContactRoute() {
  return <><ContactPage /><CrowdFooter isContactPage /></>;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/portfolio" element={<PortfolioRoute />} />
        <Route path="/contact.html" element={<ContactRoute />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(<App />);
