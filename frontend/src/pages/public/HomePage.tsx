import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FALLBACK_HERO_SLIDES } from '../../data/fallback';
import { usePublicData } from '../../hooks/usePublicData';
import { resolveImageUrl } from '../../lib/api';
import type { HeroSlide } from '../../types';
import '../../styles/home.css';

const SLIDE_DURATION_MS = 4500;
const PROGRESS_TICK_MS = 75;

const PROBLEM_STATS = [
  { number: '2.5M+', label: 'People with Diabetes in Tanzania' },
  { number: '15%', label: 'Population affected by CKD' },
  { number: '70%', label: 'Lack access to therapeutic nutrition' },
];

const SOLUTION_CARDS = [
  {
    title: 'Improving Metabolic Control',
    description:
      'Evidence-based formulations that help regulate blood glucose and metabolic parameters.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    ),
  },
  {
    title: 'Supporting Organ Health',
    description:
      'Targeted nutrition to protect and support kidney, heart, and liver function.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
  },
  {
    title: 'Enhancing Patient Recovery',
    description:
      'Accelerated recovery through optimized nutritional support during treatment.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
        <polyline points="17 6 23 6 23 12" />
      </svg>
    ),
  },
  {
    title: 'Reducing Complications',
    description:
      'Minimizing disease-related complications through proactive nutrition therapy.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <polyline points="9 12 11 14 15 10" />
      </svg>
    ),
  },
];

const RESEARCH_AREAS = [
  {
    title: 'Diabetes Metabolic Nutrition',
    description: 'Clinical research on nutritional interventions for diabetes management.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 18h8M3 22h18M14 22a7 7 0 1 0 0-14h-1M9 14h2M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" />
      </svg>
    ),
  },
  {
    title: 'Kidney Disease Supportive Nutrition',
    description: 'Specialized formulas for CKD patients at various stages.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
      </svg>
    ),
  },
  {
    title: 'Oncology Supportive Nutrition',
    description: 'Nutritional support for cancer patients during treatment.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v8M8 12h8" />
      </svg>
    ),
  },
  {
    title: 'Functional Ingredients from Local Foods',
    description: 'Harnessing African indigenous foods for therapeutic benefits.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    ),
  },
];

const AUDIENCE_LIST = [
  'Hospitals & Healthcare Institutions',
  'Diabetes & Chronic Disease Clinics',
  'Dialysis Centers',
  'Pharmacies & Health Retailers',
  'Public Health & Nutrition Programs',
  'Individuals Seeking Services',
];

const ENTERAL_PILLARS = [
  {
    title: 'Clinical Advantages',
    items: [
      'Balanced macronutrient composition for clinical nutrition therapy',
      'Adequate high-quality protein to support recovery and tissue repair',
      'Optimized energy density for patients with increased metabolic needs',
      'Carefully balanced electrolytes and micronutrients',
    ],
  },
  {
    title: 'Operational Advantages for Hospitals',
    items: [
      'Designed for easy preparation and administration',
      'Suitable for tube feeding and oral nutrition support',
      'Consistent formulation for reliable clinical use',
      'Can be integrated into hospital nutrition protocols',
    ],
  },
  {
    title: 'Economic Advantage',
    items: [
      'Imported enteral formulas are often expensive and difficult to sustain',
      'Locally developed, cost-effective clinical nutrition solutions',
      'Reduces dependence on imported products',
      'Maintains high nutritional standards',
    ],
  },
];

function CheckIcon() {
  return (
    <span className="nm-trust-check" aria-hidden="true">
      ✓
    </span>
  );
}

export function HomePage() {
  const { data: slides } = usePublicData<HeroSlide[]>('/api/hero-slides/active', FALLBACK_HERO_SLIDES);
  const [activeSlide, setActiveSlide] = useState(0);
  const [progressWidth, setProgressWidth] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = slides.length > 0 ? activeSlide % slides.length : 0;
  const currentSlide = slides[safeIndex] || FALLBACK_HERO_SLIDES[0];

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    let elapsed = 0;
    setProgressWidth(0);

    const timer = window.setInterval(() => {
      elapsed += PROGRESS_TICK_MS;
      if (elapsed >= SLIDE_DURATION_MS) {
        elapsed = 0;
        setActiveSlide((prev) => (prev + 1) % slides.length);
        setProgressWidth(0);
      } else {
        setProgressWidth(Math.min((elapsed / SLIDE_DURATION_MS) * 100, 100));
      }
    }, PROGRESS_TICK_MS);

    return () => window.clearInterval(timer);
  }, [slides.length, activeSlide, paused]);

  const goTo = (index: number) => {
    setActiveSlide((index + slides.length) % slides.length);
    setProgressWidth(0);
  };

  return (
    <div className="nm-homepage">
      {/* 1. HERO SECTION */}
      <section id="hero" className="nm-hero" aria-label="Introduction">
        <div className="container nm-hero-grid">
          <div>
            <span className="nm-hero-eyebrow">
              <span className="nm-hero-eyebrow-dot" aria-hidden="true" />
              Clinical Nutraceuticals · Tanzania
            </span>
            <h1 className="nm-hero-headline">
              Transforming Nutrition
              <br />
              into <em>Clinical Therapy</em>
            </h1>
            <p className="nm-hero-sub">
              Nutriomedics develops evidence-based nutraceuticals and medical nutrition solutions
              designed to improve outcomes for patients with diabetes, kidney disease, cardiovascular
              disease, and other chronic conditions.
            </p>
            <div className="btn-row">
              <Link to="/products" className="btn btn-primary">
                Explore Our Products
              </Link>
              <Link to="/contact" className="btn btn-outline">
                Partner With Us
              </Link>
            </div>
            <div className="nm-trust-row">
              <span className="nm-trust-badge">
                <CheckIcon /> Clinician-Led Innovation
              </span>
              <span className="nm-trust-badge">
                <CheckIcon /> Evidence-Based Formulations
              </span>
              <span className="nm-trust-badge">
                <CheckIcon /> Made for African Healthcare Systems
              </span>
            </div>
          </div>

          <div
            className="nm-carousel"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            aria-roledescription="carousel"
            aria-label="Nutriomedics highlights"
          >
            <div className="nm-carousel-viewport">
              <img
                className="nm-carousel-img"
                src={resolveImageUrl(currentSlide.imageUrl)}
                alt={currentSlide.title}
              />
              <div className="nm-carousel-overlay">
                <span className="nm-slide-tag">{currentSlide.tag}</span>
                <h2 className="nm-slide-title">{currentSlide.title}</h2>
                <p className="nm-slide-desc">{currentSlide.description}</p>
              </div>
            </div>

            <div className="nm-carousel-progress" aria-hidden="true">
              <div
                className="nm-carousel-progress-fill"
                style={{ width: `${progressWidth}%` }}
              />
            </div>

            <div className="nm-carousel-controls">
              <button
                type="button"
                className="nm-carousel-btn"
                onClick={() => goTo(safeIndex - 1)}
                aria-label="Previous slide"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>

              <div className="nm-carousel-dots" role="tablist" aria-label="Select slide">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeIndex}
                    aria-label={`Slide ${idx + 1}: ${s.title}`}
                    className={`nm-dot${idx === safeIndex ? ' active' : ''}`}
                    onClick={() => goTo(idx)}
                  />
                ))}
              </div>

              <span className="nm-slide-counter">
                {safeIndex + 1} / {slides.length}
              </span>

              <button
                type="button"
                className="nm-carousel-btn"
                onClick={() => goTo(safeIndex + 1)}
                aria-label="Next slide"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE PROBLEM WE SOLVE */}
      <section id="problem" className="nm-section nm-section-white">
        <div className="container">
          <div className="nm-header">
            <span className="nm-tag">The Challenge</span>
            <h2 className="nm-title">The Problem We Solve</h2>
            <div className="nm-divider" />
          </div>

          <div className="nm-stats-grid">
            {PROBLEM_STATS.map((stat) => (
              <div key={stat.label} className="nm-stat-card">
                <div className="nm-stat-number">{stat.number}</div>
                <div className="nm-stat-label">{stat.label}</div>
              </div>
            ))}
          </div>

          <p className="nm-problem-desc">
            Non-communicable diseases such as diabetes, chronic kidney disease, cardiovascular
            disease, and cancer are rising rapidly across Africa. Many patients lack access to
            clinically designed therapeutic nutrition that supports medical treatment and improves
            recovery.
          </p>

          <div className="nm-problem-highlight">
            <strong>Nutriomedics addresses this gap</strong> by developing scientifically formulated
            nutraceutical solutions that complement clinical care.
          </div>
        </div>
      </section>

      {/* 3. OUR SOLUTION */}
      <section id="solution" className="nm-section nm-section-tint">
        <div className="container">
          <div className="nm-header">
            <span className="nm-tag">Our Approach</span>
            <h2 className="nm-title">Our Solution</h2>
            <div className="nm-divider" />
            <p className="nm-intro">
              Nutriomedics integrates clinical medicine, nutrition science, and research innovation
              to develop therapeutic nutrition products that help patients manage chronic diseases
              more effectively.
            </p>
          </div>

          <div className="nm-grid-4">
            {SOLUTION_CARDS.map((card) => (
              <article key={card.title} className="nm-feature-card">
                <div className="nm-icon-box" aria-hidden="true">
                  {card.icon}
                </div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED INNOVATION – DIAB PRO */}
      <section id="featured" className="nm-section nm-section-white">
        <div className="container">
          <div className="nm-header">
            <span className="nm-tag">Flagship Innovation</span>
            <h2 className="nm-title">Diab Pro</h2>
            <div className="nm-divider" />
          </div>

          <div className="nm-featured-card">
            <div>
              <p className="nm-featured-desc">
                Diab Pro is Nutriomedics&apos; flagship nutraceutical formula designed to support
                glycaemic control and metabolic balance for individuals living with diabetes and
                metabolic disorders.
              </p>
              <ul className="nm-check-list">
                <li>
                  <CheckIcon /> Supports blood glucose stability
                </li>
                <li>
                  <CheckIcon /> Designed using clinical nutrition principles
                </li>
                <li>
                  <CheckIcon /> Intended for integration into medical nutrition therapy
                </li>
              </ul>
              <Link to="/products" className="btn btn-primary">
                Learn More About Diab Pro →
              </Link>
            </div>

            <div className="nm-featured-img-wrap">
              <img src="/assets/images/product1.jpg" alt="Diab Pro Product" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* 5. OUR RESEARCH AND INNOVATION */}
      <section id="research" className="nm-section nm-section-tint">
        <div className="container">
          <div className="nm-header">
            <span className="nm-tag">Science &amp; Development</span>
            <h2 className="nm-title">Our Research and Innovation</h2>
            <div className="nm-divider" />
            <p className="nm-intro">
              Nutriomedics works with clinicians, universities, and healthcare institutions to
              develop and validate therapeutic nutrition products.
            </p>
          </div>

          <div className="nm-grid-4">
            {RESEARCH_AREAS.map((area) => (
              <article key={area.title} className="nm-feature-card">
                <div className="nm-icon-box" aria-hidden="true">
                  {area.icon}
                </div>
                <h3>{area.title}</h3>
                <p>{area.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. WHO WE SERVE */}
      <section id="audience" className="nm-section nm-section-white">
        <div className="container">
          <div className="nm-header">
            <span className="nm-tag">Our Partners</span>
            <h2 className="nm-title">Who We Serve</h2>
            <div className="nm-divider" />
          </div>

          <div className="nm-audience-grid">
            {AUDIENCE_LIST.map((item, idx) => (
              <div key={item} className="nm-audience-card">
                <div className="nm-icon-box" aria-hidden="true">
                  <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3>{item}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. OUR IMPACT VISION */}
      <section id="impact" className="nm-impact-section">
        <div className="container nm-impact-box">
          <svg
            width="42"
            height="42"
            viewBox="0 0 24 24"
            fill="currentColor"
            style={{ color: 'var(--teal-light)', opacity: 0.7 }}
            aria-hidden="true"
          >
            <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
          </svg>
          <p className="nm-impact-quote">
            Nutriomedics aims to improve healthcare outcomes across Africa by making clinically
            developed nutraceuticals accessible, affordable, and effective.
          </p>
          <p className="nm-impact-goal">
            Our goal is to help healthcare systems integrate nutrition as a core component of
            disease treatment and prevention.
          </p>
        </div>
      </section>

      {/* 8. FOUNDER MESSAGE */}
      <section id="founder" className="nm-section nm-section-tint">
        <div className="container">
          <div className="nm-header">
            <span className="nm-tag">Founder&apos;s Note</span>
            <h2 className="nm-title">Message from Our Founder</h2>
            <div className="nm-divider" />
          </div>

          <div className="nm-founder-box">
            <div className="nm-founder-avatar">
              <img src="/assets/images/founder.png" alt="Manyama Itumba John - Founder & CEO" loading="lazy" />
            </div>
            <div>
              <p className="nm-founder-quote">
                &ldquo;At Nutriomedics, we believe that nutrition is not only nourishment but also
                therapy. Our mission is to translate clinical nutrition science into practical,
                accessible solutions that improve the lives of patients facing chronic
                diseases.&rdquo;
              </p>
              <div className="nm-founder-meta">
                <h4>Manyama Itumba John</h4>
                <p>Founder &amp; CEO</p>
              </div>
              <Link to="/about" className="btn btn-outline btn-sm">
                About Founders →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. PARTNERSHIPS + ENTERAL NUTRITION */}
      <section id="partnerships" className="nm-section nm-section-white">
        <div className="container">
          <div className="nm-header">
            <span className="nm-tag">Collaborate With Us</span>
            <h2 className="nm-title">Partnerships</h2>
            <div className="nm-divider" />
          </div>

          <div className="nm-partner-intro">
            <p>
              Nutriomedics welcomes partnerships with healthcare institutions, research
              organizations, and development partners interested in advancing therapeutic nutrition
              innovation.
            </p>
            <Link to="/partnerships" className="btn btn-primary">
              More About Partnership →
            </Link>
          </div>

          <div className="nm-enteral-box">
            <h3 className="nm-enteral-title">
              Why Hospitals Should Choose Nutriomedics Enteral Nutrition
            </h3>
            <p className="nm-enteral-desc">
              Nutriomedics enteral formulas are designed to support hospitals and healthcare
              providers in delivering effective, safe, and affordable nutrition therapy for
              patients who cannot meet their nutritional needs through normal oral intake.
            </p>

            <div className="nm-grid-3">
              {ENTERAL_PILLARS.map((pillar) => (
                <div key={pillar.title} className="nm-enteral-card">
                  <h4>{pillar.title}</h4>
                  <ul>
                    {pillar.items.map((item) => (
                      <li key={item}>
                        <CheckIcon />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 10. CONTACT SECTION */}
      <section id="contact" className="nm-section nm-section-tint">
        <div className="container">
          <div className="nm-contact-card">
            <span className="nm-tag">Get in Touch</span>
            <h2 className="nm-contact-heading">
              Interested in collaboration, product information, or research partnerships?
            </h2>
            <p className="nm-intro" style={{ marginTop: 8 }}>
              Contact Nutriomedics today.
            </p>

            <div className="nm-contact-methods">
              <a href="mailto:info@nutriomedics.co.tz" className="nm-contact-pill">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                info@nutriomedics.co.tz
              </a>
              <a href="tel:+255764432040" className="nm-contact-pill">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                +255 764 432 040
              </a>
            </div>

            <Link to="/contact" className="btn btn-primary">
              Contact Us →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
