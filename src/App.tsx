import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronRight, Menu, Moon, Sun, X } from 'lucide-react';
import './App.css';

type PhoneSlot = 'left' | 'center' | 'right';
type Theme = 'light' | 'dark';

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light') return attr;
  try {
    const saved = window.localStorage.getItem('pumpq-theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access issues
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function GooglePlayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" fill="currentColor" className={className} aria-hidden="true">
      <path fill="#4285F4" d="M325.3 234.3L104.6 13l280.8 161.2-60.1 60.1z" />
      <path fill="#34A853" d="M47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3l256.6-256L47 0z" />
      <path fill="#FBBC05" d="M472.2 225.6l-58 33.3 60.1-60.1c11.9 6.8 18.2 16.2 18.2 26.8c.2.1.2 0 0 0z" />
      <path fill="#EA4335" d="M104.6 499l220.7-221.3 60.1 60.1L104.6 499z" />
    </svg>
  );
}

function App() {
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobilePhone, setMobilePhone] = useState<PhoneSlot>('center');
  const [playStoreModalOpen, setPlayStoreModalOpen] = useState(false);
  const [playStoreModalClosing, setPlayStoreModalClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const finishClosePlayStoreModal = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setPlayStoreModalOpen(false);
    setPlayStoreModalClosing(false);
  }, []);

  const openPlayStoreModal = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setPlayStoreModalClosing(false);
    setPlayStoreModalOpen(true);
  }, []);

  const closePlayStoreModal = useCallback(() => {
    if (!playStoreModalOpen || playStoreModalClosing) return;
    setPlayStoreModalClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      finishClosePlayStoreModal();
    }, 540);
  }, [playStoreModalOpen, playStoreModalClosing, finishClosePlayStoreModal]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemThemeChange = (e: MediaQueryListEvent) => {
      try {
        const saved = window.localStorage.getItem('pumpq-theme');
        if (saved === 'dark' || saved === 'light') return;
      } catch {
        // Ignore storage access issues
      }
      setTheme(e.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', onSystemThemeChange);
    return () => media.removeEventListener('change', onSystemThemeChange);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem('pumpq-theme', next);
      } catch {
        // Ignore storage access issues
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    const items = document.querySelectorAll('.reveal');
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playStoreModalOpen || playStoreModalClosing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePlayStoreModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [playStoreModalOpen, playStoreModalClosing, closePlayStoreModal]);

  return (
    <div className="page">
      {/* =========================================
          GLOBAL NAVIGATION (Apple-grade 52px bar)
          ========================================= */}
      <header className={`nav-bar ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container nav-inner">
          <a href="#overview" className="nav-brand" aria-label="PumpQ Home">
            <img src="/pumpq_logo.png" alt="PumpQ" className="nav-logo" />
          </a>

          <nav className="nav-links" aria-label="Primary">
            <a href="#overview" className="nav-link">Overview</a>
            <a href="#features" className="nav-link">Features</a>
            <a href="#how-it-works" className="nav-link">How it works</a>
            <a href="#download" className="nav-link">Download</a>
          </nav>

          <div className="nav-right">
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <a
              href="/pumpq_v0.4.apk"
              download="pumpq_v0.4.apk"
              className="nav-pill"
            >
              Download
            </a>

            <button
              className="nav-menu-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="nav-mobile-sheet">
            <a href="#overview" onClick={() => setMobileMenuOpen(false)}>Overview</a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How it works</a>
            <a href="#download" onClick={() => setMobileMenuOpen(false)}>Download</a>
            <a
              href="/pumpq_v0.4.apk"
              download="pumpq_v0.4.apk"
              className="nav-mobile-cta"
              onClick={() => setMobileMenuOpen(false)}
            >
              Download APK (v0.4)
            </a>
          </div>
        )}
      </header>

      {/* =========================================
          HERO — PURE KEYNOTE OPENING + 3 PHONES
          ========================================= */}
      <section id="overview" className="hero">
        <div className="container hero-inner">
          <div className="hero-header">
            <h1 className="hero-title">The smarter way to fuel.</h1>
            <p className="hero-subtitle">
              Live prices, nearby stations, and cashless pay &mdash; in one tap.
            </p>

            <div className="hero-actions">
              <a
                href="/pumpq_v0.4.apk"
                download="pumpq_v0.4.apk"
                className="btn-primary"
              >
                Download APK
              </a>

              <button
                className="btn-link"
                onClick={openPlayStoreModal}
              >
                <GooglePlayIcon className="btn-play-icon" />
                <span>Google Play</span>
                <ChevronRight size={16} className="btn-chevron" />
              </button>
            </div>
          </div>

          {/* 3-Phone Showcase (Hover to Front + Uncropped Bottom Navbar) */}
          <div className="hero-stage">
            <div className={`phones-triple-container mobile-focus-${mobilePhone}`}>
              {/* Left Phone */}
              <div
                className="phone-wrapper phone-left"
                onClick={() => setMobilePhone('left')}
              >
                <div className="phone-frame">
                  <img src="/left-image.jpg" alt="Nearby station prices" className="phone-screen-img" />
                </div>
              </div>

              {/* Center Phone */}
              <div
                className="phone-wrapper phone-center"
                onClick={() => setMobilePhone('center')}
              >
                <div className="phone-frame center-frame">
                  <img src="/center-image.jpg" alt="PumpQ dashboard" className="phone-screen-img" />
                </div>
              </div>

              {/* Right Phone */}
              <div
                className="phone-wrapper phone-right"
                onClick={() => setMobilePhone('right')}
              >
                <div className="phone-frame">
                  <img src="/right-image.jpg" alt="Live station map" className="phone-screen-img" />
                </div>
              </div>
            </div>

            {/* Mobile switcher */}
            <div className="mobile-switcher" role="tablist" aria-label="App screens">
              <button
                className={mobilePhone === 'left' ? 'active' : ''}
                onClick={() => setMobilePhone('left')}
                role="tab"
                aria-selected={mobilePhone === 'left'}
              >
                Prices
              </button>
              <button
                className={mobilePhone === 'center' ? 'active' : ''}
                onClick={() => setMobilePhone('center')}
                role="tab"
                aria-selected={mobilePhone === 'center'}
              >
                Dashboard
              </button>
              <button
                className={mobilePhone === 'right' ? 'active' : ''}
                onClick={() => setMobilePhone('right')}
                role="tab"
                aria-selected={mobilePhone === 'right'}
              >
                Map
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          FEATURES — CLEAN APPLE HARDWARE GALLERY
          ========================================= */}
      <section id="features" className="features">
        <div className="container">
          <h2 className="features-heading reveal">Built for every stop.</h2>

          <div className="gallery-grid">
            {/* Full-Width Split Feature Card */}
            <article className="feature-card card-wide reveal">
              <div className="card-copy">
                <span className="card-label">Live Prices</span>
                <h3 className="card-title">Know the lowest rate before you pull in.</h3>
                <p className="card-desc">
                  Compare real-time fuel prices across Shell, Petron, Caltex, and Seaoil nearby.
                </p>
              </div>
              <div className="card-device-peek">
                <div className="peek-frame">
                  <img src="/left-image.jpg" alt="Nearby station prices" className="peek-img" />
                </div>
              </div>
            </article>

            {/* Half Card — Deep Dark Contrast */}
            <article className="feature-card card-dark reveal">
              <div className="card-copy">
                <span className="card-label">Station Map</span>
                <h3 className="card-title">Every open pump, right on your route.</h3>
              </div>
              <div className="card-device-bottom">
                <div className="peek-frame peek-frame-compact">
                  <img src="/right-image.jpg" alt="Live station map" className="peek-img" />
                </div>
              </div>
            </article>

            {/* Half Card — Warm Stone */}
            <article className="feature-card card-stone reveal">
              <div className="card-copy">
                <span className="card-label">PumpQ Wallet</span>
                <h3 className="card-title">Scan, pay, and earn on every liter.</h3>
              </div>
              <div className="card-device-bottom">
                <div className="peek-frame peek-frame-compact">
                  <img src="/center-image.jpg" alt="PumpQ Wallet dashboard" className="peek-img" />
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* =========================================
          HOW IT WORKS — 4-STEP TIMELINE & PARTNER NOTE
          ========================================= */}
      <section id="how-it-works" className="steps-section">
        <div className="container">
          <div className="steps-card reveal">
            <h2 className="steps-heading">
              How PumpQ works
              <br />
              in 4 steps:
            </h2>

            <div className="steps-timeline">
              <div className="steps-grid">
                <div className="step-col">
                  <span className="step-node">1</span>
                  <div className="step-body">
                    <div className="step-media">
                      <img
                        src="/step-1-select.gif"
                        alt="Selecting a nearby gas station and fuel type"
                        className="step-gif"
                        loading="lazy"
                      />
                    </div>
                    <p className="step-copy">Select your preferred station and fuel type.</p>
                  </div>
                </div>

                <div className="step-col">
                  <span className="step-node">2</span>
                  <div className="step-body">
                    <div className="step-media">
                      <img
                        src="/step-2-pay.gif"
                        alt="Paying in the PumpQ app or at the station"
                        className="step-gif"
                        loading="lazy"
                      />
                    </div>
                    <p className="step-copy">Pay seamlessly in the app or at the station.</p>
                  </div>
                </div>

                <div className="step-col">
                  <span className="step-node">3</span>
                  <div className="step-body">
                    <div className="step-media">
                      <img
                        src="/step-3-qr.gif"
                        alt="Receiving an instant PumpQ QR pass"
                        className="step-gif"
                        loading="lazy"
                      />
                    </div>
                    <p className="step-copy">Get your instant QR code right on screen.</p>
                  </div>
                </div>

                <div className="step-col">
                  <span className="step-node">4</span>
                  <div className="step-body">
                    <div className="step-media">
                      <img
                        src="/step-4-fuel.gif"
                        alt="Scanning QR code at the station and fueling instantly"
                        className="step-gif"
                        loading="lazy"
                      />
                    </div>
                    <p className="step-copy">Scan the QR code at the station and fuel instantly.</p>
                  </div>
                </div>

                <div className="step-end-col">
                  <span className="step-end-pill">Fueled</span>
                </div>
              </div>
            </div>

            <div className="partner-note">
              <div className="partner-note-text">
                <span className="partner-note-title">For gas stations &amp; business partners.</span>{' '}
                <span className="partner-note-body">
                  PumpQ bridges the gap between vehicle owners and gas stations. Want to partner with us? Send us a message at
                </span>
              </div>
              <a href="mailto:pumpq@gmail.com" className="partner-email-link">
                <span>pumpq@gmail.com</span>
                <ChevronRight size={15} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          DOWNLOAD — CLEAN FINALE WITH MASCOT
          ========================================= */}
      <section id="download" className="download-section">
        <div className="container download-inner reveal">
          <img src="/pumpy.png" alt="PumpQ mascot" className="download-mascot" />
          <h2 className="download-title">Get PumpQ.</h2>
          <p className="download-sub">Free on Android. Version 0.4 ready to install.</p>

          <div className="download-actions">
            <a
              href="/pumpq_v0.4.apk"
              download="pumpq_v0.4.apk"
              className="btn-primary"
            >
              Download APK (v0.4)
            </a>
            <button
              className="btn-secondary"
              onClick={openPlayStoreModal}
            >
              <GooglePlayIcon className="btn-play-icon" />
              <span>Google Play</span>
            </button>
          </div>
        </div>
      </section>

      {/* =========================================
          MINIMAL FOOTER
          ========================================= */}
      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-left">
            <a href="#overview" className="footer-brand" aria-label="PumpQ">
              <img src="/pumpq_logo.png" alt="PumpQ" className="footer-logo" />
            </a>
            <span className="footer-copy">
              Copyright &copy; {new Date().getFullYear()} PumpQ. Built in the Philippines.
            </span>
          </div>

          <div className="footer-links">
            <a href="#overview">Overview</a>
            <a href="#features">Features</a>
            <a href="/pumpq_v0.4.apk" download="pumpq_v0.4.apk">Download APK</a>
          </div>
        </div>
      </footer>

      {/* =========================================
          GOOGLE PLAY STORE DIALOG (CLEAN SHEET)
          ========================================= */}
      {playStoreModalOpen && (
        <div
          className={`dialog-overlay ${playStoreModalClosing ? 'is-closing' : ''}`}
          onClick={closePlayStoreModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="playstore-dialog-title"
        >
          <div
            className={`dialog-card ${playStoreModalClosing ? 'is-closing' : ''}`}
            onClick={(e) => e.stopPropagation()}
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget && playStoreModalClosing) {
                finishClosePlayStoreModal();
              }
            }}
          >
            <button
              className="dialog-close-btn"
              onClick={closePlayStoreModal}
              aria-label="Close dialog"
            >
              <X size={16} />
            </button>

            <div className="dialog-icon-wrap">
              <GooglePlayIcon className="dialog-play-svg" />
            </div>

            <span className="dialog-eyebrow">Upload In Progress</span>

            <h3 id="playstore-dialog-title" className="dialog-title">
              Not Yet on Google Play Store
            </h3>

            <p className="dialog-message">
              PumpQ isn&apos;t available on Google Play just yet &mdash; we&apos;re still processing our
              Play Store submission. You can install the official Android app directly using the APK below.
            </p>

            <div className="dialog-meta-list">
              <div className="dialog-meta-row">
                <span className="dialog-meta-name">Google Play Store</span>
                <span className="dialog-meta-pending">Processing</span>
              </div>
              <div className="dialog-meta-row">
                <span className="dialog-meta-name">Android Direct APK</span>
                <span className="dialog-meta-ready">v0.4 Available</span>
              </div>
            </div>

            <div className="dialog-actions">
              <a
                href="/pumpq_v0.4.apk"
                download="pumpq_v0.4.apk"
                className="dialog-btn-primary"
                onClick={closePlayStoreModal}
              >
                Download APK (v0.4)
              </a>
              <button
                className="dialog-btn-secondary"
                onClick={closePlayStoreModal}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
