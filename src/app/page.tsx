"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

function Typewriter({ text = "", speed = 50 }: { text: string; speed?: number }) {
  const [display, setDisplay] = useState("");

  useEffect(() => {
    let idx = 0;
    setDisplay("");
    let cancelled = false;
    let timer: number | undefined;

    function tick() {
      if (cancelled) return;
      if (idx < text.length) {
        const ch = text[idx];
        if (typeof ch !== "undefined") setDisplay((d) => d + ch);
        idx += 1;
        timer = window.setTimeout(tick, speed);
      }
    }

    tick();

    return () => {
      cancelled = true;
      if (typeof timer !== "undefined") clearTimeout(timer);
    };
  }, [text, speed]);

  return (
    <span className="typewriter" aria-live="polite">
      {display}
      <span className="typewriter-caret" aria-hidden />
    </span>
  );
}

export default function Home() {
  const [activeRole, setActiveRole] = useState<null | "vanly" | "genpact_consult" | "genpact_intern" | "campus_engagement" | "cctv_intern" | "ks_intern">(null);
  const [expandedProject, setExpandedProject] = useState<null | "moderation" | "chatbot" | "mobile_hub" | "online_food" | "animal_tracker" | "sentiment_dl" | "tour_guide">(null);
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactStatus, setContactStatus] = useState<null | "sent" | "error">(null);
  const [copiedTarget, setCopiedTarget] = useState<string | null>(null);

  useEffect(() => {
    // no body scroll toggle — we're using inline accordion panels instead of a modal
  }, [activeRole]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setActiveRole(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Dynamically set scroll-margin-top on anchor targets so fixed header doesn't cover them
  useEffect(() => {
    function updateScrollMargin() {
      const nav = document.querySelector('.site-nav') as HTMLElement | null;
      const offset = nav ? (nav.offsetHeight + 4) : 80; // default fallback (smaller gap)
      // expose as CSS variable for `scroll-padding-top`
      try { document.documentElement.style.setProperty('--nav-offset', `${offset}px`); } catch {}
      // also set per-element margin for broader browser support
      document.querySelectorAll<HTMLElement>('section[id], h2, h3').forEach((el) => {
        el.style.scrollMarginTop = `${offset}px`;
      });
    }

    updateScrollMargin();
    window.addEventListener('resize', updateScrollMargin);
    return () => window.removeEventListener('resize', updateScrollMargin);
  }, []);

  // Intercept header nav anchor clicks and perform a precise scroll
  useEffect(() => {
    const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.site-nav .nav-center a.nav-link'));

    function scrollToId(id: string) {
      const el = document.getElementById(id);
      const nav = document.querySelector('.site-nav') as HTMLElement | null;
      const navH = nav ? nav.offsetHeight : 0;
      const extra = 4; // small breathing room
      if (el) {
        const top = el.getBoundingClientRect().top + window.pageYOffset - navH - extra;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }

    function onClick(e: Event) {
      const a = e.currentTarget as HTMLAnchorElement;
      const href = a.getAttribute('href') || '';
      if (href.startsWith('#')) {
        e.preventDefault();
        const id = href.slice(1);
        // update URL hash without jumping
        try { history.pushState(null, '', href); } catch {}
        // small timeout to ensure layout is stable
        setTimeout(() => scrollToId(id), 10);
      }
    }

    navLinks.forEach((a) => a.addEventListener('click', onClick));

    // If page loaded with a hash, nudge scroll so header doesn't cover content
    if (window.location.hash) {
      const id = window.location.hash.replace('#', '');
      // run after a short delay to let browser restore position
      setTimeout(() => scrollToId(id), 50);
    }

    return () => navLinks.forEach((a) => a.removeEventListener('click', onClick));
  }, []);

  function toggleRole(r: "vanly" | "genpact_consult" | "genpact_intern" | "campus_engagement" | "cctv_intern" | "ks_intern") {
    setActiveRole((prev) => (prev === r ? null : r));
  }

  function goHome() {
    if (typeof window === 'undefined') return;
    const { pathname, hash } = window.location;
    // If we're on the root but a hash is present (e.g. /#experience), navigate to '/' to clear it
    if ((pathname === '/' || pathname === '') && hash) {
      window.location.href = '/';
      return;
    }

    // If already on the root with no hash, smoothly scroll to the top (do not force reload)
    if (pathname === '/' || pathname === '') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Otherwise navigate to the home route
    window.location.href = '/';
  }

  function scrollToContact() {
    if (typeof window === 'undefined') return;
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else window.location.href = '/#contact';
  }

  function toggleProject(id: "moderation" | "chatbot" | "mobile_hub" | "online_food" | "animal_tracker" | "sentiment_dl" | "tour_guide") {
    setExpandedProject((prev) => (prev === id ? null : id));
    // small delay to allow expansion then scroll into view
    setTimeout(() => {
      const el = document.getElementById(`project-${id}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  }

  function submitContact(e: React.FormEvent) {
    e.preventDefault();
    try {
      const subject = encodeURIComponent(`Portfolio message from ${contactName || 'Visitor'}`);
      const body = encodeURIComponent(`Name: ${contactName}\nEmail: ${contactEmail}\n\n${contactMessage}`);
      window.location.href = `mailto:s.sriramapuravijayakumar@wmich.edu?subject=${subject}&body=${body}`;
      setContactStatus('sent');
    } catch {
      setContactStatus('error');
    }
  }

  async function copyLink(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(key);
      setTimeout(() => setCopiedTarget(null), 2000);
    } catch {
      // ignore
    }
  }

  // Inline role bullets are used in the Experience section; modal-specific details removed.

  
  return (
    <>
    <main className="min-h-screen text-white relative scroll-smooth">
      {/* Animated background layer */}
      <div className="animated-bg" />
      {/* Top Navigation */}
  <nav className="fixed top-4 left-4 right-4 z-30 backdrop-blur-md px-3 py-2 shadow-lg">
        <div className="site-nav">
          <div className="nav-left">
            <button onClick={goHome} className="nav-home">Home</button>
          </div>

          <div className="nav-center">
            <a href="#about" className="nav-link">About</a>
            <a href="#education" className="nav-link">Education</a>
            <a href="#skills" className="nav-link">Skills</a>
            <a href="#experience" className="nav-link">Experience</a>
            <a href="#projects" className="nav-link">Projects</a>
          </div>

          <div className="nav-right">
            <button className="site-nav-responsive nav-link">☰</button>
            <a href="/Resume.pdf" target="_blank" rel="noreferrer" className="nav-resume-btn">Résumé</a>
            <button onClick={scrollToContact} className="nav-contact-btn">Contact</button>
          </div>
        </div>
      </nav>
      {/* HERO */}
      
  <section className="flex flex-col items-center justify-center h-screen text-center px-6 relative z-10">
        
        <div className="avatar-wrap relative z-10">
          <div className="avatar-ring">
            <div className="avatar-img">
              <Image
                src="/profile.jpg"
                alt="Profile Picture"
                width={480}
                height={480}
                className="object-cover w-full h-full"
                priority
              />
            </div>
          </div>
        </div>
  <h1 className="text-8xl font-bold animated-heading relative z-10">Hi, I’m <span className="name-gradient">Soundarya</span></h1>
        <p className="mt-4 text-lg text-gray-300 max-w-2xl">
          <Typewriter text={"Creating seamless digital experiences powered by data & intelligence"} speed={40} />
        </p>
        {/* call-to-action intentionally removed here; moved to footer for consistent placement */}
      </section>

    {/* ABOUT ME */}
  <section id="about" className="relative py-20 z-10">
        {/* Background effect */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.1),transparent)]" />
        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            {/* Text */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-900/70 to-slate-800/40 p-8 border border-white/10 shadow-xl">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-emerald-400"></span>
                About Me
              </h2>
              <p className="text-gray-300 leading-7">
                AI-driven Software Engineer with <span className="text-emerald-400">3+ years</span> of
                experience designing and delivering full-stack and AI/ML solutions. Proven record in
                building <span className="text-emerald-400">scalable systems</span>, automating workflows,
                and deploying products that enhance <span className="text-emerald-400">efficiency</span>{" "}
                and <span className="text-emerald-400">user trust</span>.
              </p>
              <p className="mt-3 text-gray-300 leading-7">
                Skilled at translating business needs into technical solutions and optimizing
                performance, reliability, and compliance. Currently pursuing my{" "}
                <span className="text-emerald-400">MS in Computer Science at WMU (Dec 2025)</span> while
                interning as software developer at <span className="text-emerald-400 font-medium">Vanly</span>.
              </p>
              <p className="mt-3 text-gray-300 leading-7">
                Beyond code, I love <span className="text-emerald-400">traveling ✈️</span>—exploring new
                places and cultures fuels my creativity and problem-solving mindset. Passionate about
                shaping the future where AI and technology create meaningful impact at scale.
              </p>
            </div>

           {/* Image */}
              <div className="flex justify-center">
                <div className="relative w-94 h-94 rounded-full p-1  from-emerald-400 via-teal-100 to-cyan-400 shadow-lg">
                  <Image
                    src="/aboutme.png"
                    alt="About Me"
                    width={300}
                    height={400}
                    className="rounded-full object-cover"
                    priority
                  />
                </div>
              </div>

          </div>

          {/* Info Cards */}
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-gradient-to-br from-emerald-900/70 to-emerald-800/40 
                            p-6 border border-emerald-500/20 transition transform hover:-translate-y-1 
                            hover:shadow-emerald-500/30 hover:shadow-lg">
              <h3 className="text-lg font-semibold text-emerald-300">🎓 Education</h3>
              <p className="mt-2 text-gray-200 text-sm">
                Master’s in Computer Science at WMU (Dec 2025)
              </p>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-emerald-900/70 to-emerald-800/40 
                            p-6 border border-emerald-500/20 transition transform hover:-translate-y-1 
                            hover:shadow-emerald-500/30 hover:shadow-lg">
              <h3 className="text-lg font-semibold text-emerald-300">💼 Current Role</h3>
              <p className="mt-2 text-gray-200 text-sm">
                Building and scaling AI-driven products at Vanly to grow users and revenue.
              </p>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-emerald-900/70 to-emerald-800/40 
                            p-6 border border-emerald-500/20 transition transform hover:-translate-y-1 
                            hover:shadow-emerald-500/30 hover:shadow-lg">
              <h3 className="text-lg font-semibold text-emerald-300">⚡ Specialization</h3>
              <p className="mt-2 text-gray-200 text-sm">
                Specialized in full-stack engineering with AI integration and mobile solutions.
              </p>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-emerald-900/70 to-emerald-800/40 
                            p-6 border border-emerald-500/20 transition transform hover:-translate-y-1 
                            hover:shadow-emerald-500/30 hover:shadow-lg">
              <h3 className="text-lg font-semibold text-emerald-300">🎯 Focus</h3>
              <p className="mt-2 text-gray-200 text-sm">
                Focused on building scalable systems, leading teams, and continuous learning.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* EDUCATION */}
      <section id="education" className="relative py-12 z-10">
        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold mb-4">Education</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-xl bg-gradient-to-br from-slate-900/70 to-slate-800/40 p-6 border border-emerald-500/20">
              <div className="edu-header">
                <div className="edu-school text-emerald-300">Western Michigan University, USA</div>
                <div className="edu-degree text-lg font-semibold">Master of Science, Computer Science</div>
              </div>
              <p className="mt-2 text-gray-300">Jan 2024 – Dec 2025 • GPA: 3.75</p>
              <p className="mt-2 text-gray-300 text-sm">Relevant coursework: Machine Learning, Natural Language Processing, Distributed Systems, Cloud Computing.</p>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-slate-900/70 to-slate-800/40 p-6 border border-emerald-500/20">
              <div className="edu-header">
                <div className="edu-school text-emerald-300">RV College of Engineering, India</div>
                <div className="edu-degree text-lg font-semibold">Bachelor of Engineering, Computer Science</div>
              </div>
              <p className="mt-2 text-gray-300">Aug 2018 – May 2022 • GPA: 3.54</p>
              <p className="mt-2 text-gray-300 text-sm">Undergraduate program focused on software engineering, algorithms, and systems design.</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* SKILLS */}
      <section id="skills" className="relative py-20 z-10">
        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold mb-6">Skills</h2>

          <div className="skills-header mb-6">
            <p className="text-gray-300">Technical skills, tools, and proficiencies grouped by area.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl bg-gradient-to-br from-slate-900/60 to-slate-800/30 p-6 border border-white/6">
              <h3 className="text-lg font-semibold mb-3 text-emerald-300">Languages & Frameworks</h3>
              <div className="flex flex-wrap gap-2">
                {['Python','Java','C','C#','JavaScript/TypeScript','ReactJS','Node.js','SQL','MySQL','MongoDB','HTML','CSS','PHP','Firebase'].map((s) => (
                  <span key={s} className="skill-chip">{s}</span>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-slate-900/60 to-slate-800/30 p-6 border border-white/6">
              <h3 className="text-lg font-semibold mb-3 text-emerald-300">AI / ML & Research</h3>
              <div className="flex flex-wrap gap-2">
                {['LLMs','Whisper','Transformers','scikit-learn','TensorFlow','Stability AI','OpenAI','NLP','Prompt Engineering'].map((s) => (
                  <span key={s} className="skill-chip">{s}</span>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-slate-900/60 to-slate-800/30 p-6 border border-white/6">
              <h3 className="text-lg font-semibold mb-3 text-emerald-300">Cloud, DevOps & Data</h3>
              <div className="flex flex-wrap gap-2">
                {['AWS','Kubernetes','Firebase','Vercel CI/CD','GitHub Actions','BigQuery','Linux','Shell Scripting'].map((s) => (
                  <span key={s} className="skill-chip">{s}</span>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-slate-900/60 to-slate-800/30 p-6 border border-white/6">
              <h3 className="text-lg font-semibold mb-3 text-emerald-300">Tools & Methodologies</h3>
              <div className="flex flex-wrap gap-2">
                {['Git','JIRA','ServiceNow','Cora Sequence','Android Studio','Xcode','Visual Studio','Agile Scrum','CI/CD','API Integration','Secure/Accessible Coding','Shell Scripting'].map((s) => (
                  <span key={s} className="skill-chip">{s}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section id="experience" className="relative py-20 z-10">
        <div className="relative z-10 max-w-6xl mx-auto px-6 space-y-6">
          <h2 className="text-3xl font-bold mb-2">Experience</h2>

          {[
            {
              key: 'vanly',
              title: 'Software Developer Intern',
              meta: 'Vanly — Grand Rapids, MI, USA • May 2025 – Present',
              bullets: [
                'Led full‑stack development for booking & listing features using React, Next.js, Node.js, TypeScript and Firebase; improved modularity and scaled hosts from ~1,500 to 2,730+ in 3 months.',
                'Integrated OpenAI, Stability AI and third‑party APIs (Stripe, Google Maps), supporting 40,000+ downloads and creating new revenue streams.',
                'Engineered dynamic pricing with holiday/weekend overrides to optimize host earnings.',
                'Built dashboards and real‑time alerting with BigQuery, Slack and Twilio; streamlined CI/CD on Vercel.'
              ]
            },
            {
              key: 'genpact_consult',
              title: 'Software Developer Consultant',
              meta: 'Genpact — Bengaluru, India • Jul 2022 – Dec 2023',
              bullets: [
                'Delivered enterprise automation for Bolttech & Penske (.NET, SQL, JavaScript), reducing procurement delays ~40%.',
                'Designed scalable HR/IT/asset workflows with multi-level approvals, cutting manual errors ~60%.',
                'Introduced ServiceNow integrations and automation frameworks; recognized with delivery awards.'
              ]
            },
            {
              key: 'genpact_intern',
              title: 'Software Developer Intern',
              meta: 'Genpact — India • Mar 2022 – Jul 2022',
              bullets: [
                'Trained in Cora Sequence and Cora Ops Manager; developed automation modules to accelerate HR process adoption.',
                'Built an HR placements portal (ASP.NET, SQL, JavaScript), automating onboarding and interviews.'
              ]
            }
            ,
            {
              key: 'cctv_intern',
              title: 'CCTV Research Intern',
              meta: 'RV College of Engineering — India • Sep 2021 – Oct 2021',
              bullets: [
                "Developed a 'Detection and Recognition of Sign Board Readings in Highways' project using YOLOv4, implementing advanced object detection and recognition techniques to enhance real-time traffic management and driver assistance systems.",
                'Demonstrated proficiency in machine learning models and computer vision; contributed to safety enhancements and automated navigation aids for highways.'
              ]
            }
            ,
            {
              key: 'ks_intern',
              title: 'Software Intern',
              meta: 'Knowledge Solutions — India • Jul 2020 – Aug 2020',
              bullets: [
                'Completed a 6-week summer training and internship on Machine Learning with AI using Python, covering supervised, unsupervised, and reinforcement learning techniques.',
                'Conducted a project on sentiment analysis of restaurant reviews using NLP, applying KNN, SVM, and PCA models to analyze and interpret customer feedback.',
                'Enhanced analytical skills and gained practical exposure to real-world data processing, improving proficiency in predictive analytics and ML applications.'
              ]
            }
            ,
            {
              key: 'campus_engagement',
              title: 'Campus Engagement',
              meta: 'Western Michigan University — Kalamazoo, MI • 2024 – Present',
              bullets: [
                'Student Facility Manager at Student Centre — Supervised and trained student employees to ensure efficient daily operations; managed and optimized audio-visual systems for live events and coordinated with maintenance to resolve facility issues quickly.',
                'Student Orientation Leader — Led orientation sessions for 10–15 international students (Fall 2024 & Fall 2025), guided campus tours, and trained on cross-cultural communication to ensure a welcoming transition.',
                'Supervisor at Valley Dining Centre — Promoted to Supervisor within one semester; led dining operations, managed teams, ensured FCC compliance, and drove efficiency and sales improvements.'
              ]
            }
          ].map((role) => (
            <div key={role.key} className="accordion-card">
              <div className="accordion-header">
                <div className="text-left">
                  <div className="text-xl font-semibold">{role.title}</div>
                  <div className="accordion-meta">{role.meta}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleRole(role.key as "vanly" | "genpact_consult" | "genpact_intern" | "campus_engagement" | "cctv_intern" | "ks_intern")}
                  aria-expanded={activeRole === role.key}
                  className={`accordion-chevron ${activeRole === role.key ? 'open' : ''}`}
                  aria-label={activeRole === role.key ? 'Collapse' : 'Expand'}
                >
                  <svg className="w-4 h-4 text-gray-200" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 8L10 13L15 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <div className={`accordion-body ${activeRole === role.key ? 'block' : 'hidden'}`}>
                <ul className="list-disc list-inside space-y-2">
                  {role.key === 'campus_engagement'
                    ? role.bullets.map((b, i) => (
                        <li key={i} className="text-gray-200">
                          {i === 0 && <span className="font-semibold text-emerald-300">Student Facility Manager:</span>}{' '}
                          {i === 1 && <span className="font-semibold text-emerald-300">Student Orientation Leader:</span>}{' '}
                          {i === 2 && <span className="font-semibold text-emerald-300">Supervisor, Valley Dining Centre:</span>}{' '}
                          <span className="text-gray-300">{b.replace(/^[^—]*—\s*/, '')}</span>
                        </li>
                      ))
                    : role.bullets.map((b, i) => (<li key={i}>{b}</li>))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" className="relative py-20 z-10">
        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold mb-6">Projects</h2>
          <div className="project-grid">
            <div id="project-moderation" className="project-card">
              <a className="github-overlay" href="https://github.com/SoundaryaVijayakumar/multimodal-moderation" target="_blank" rel="noreferrer">GitHub</a>
              <Image src="/project-moderation.svg" alt="Multimodal Moderation" width={540} height={220} className="project-image" />
              <div className="project-content">
                <div className="project-title">Multimodal Content Moderation</div>
                <div className="project-meta">AI Research • WMU • Jan 2025 – Apr 2025</div>
                <p className="text-gray-300 mt-2">Real-time text & audio moderation using Whisper, AssemblyAI, ffmpeg, and pydub. Fine-tuned for profanity detection and built GDPR/DSA-compliant pipelines.</p>
                <div className="project-badges">
                  <span className="badge">NLP</span>
                  <span className="badge">Speech</span>
                  <span className="badge">Privacy</span>
                </div>
                <div className={`project-detail ${expandedProject === 'moderation' ? 'block' : 'hidden'}`}>
                  <p className="mt-3 text-gray-300">Expanded: Built pipeline to process audio stream, transcribe with Whisper, normalize transcripts, and apply text-based classifiers. Implemented rate-limited moderation endpoints and admin review workflows.</p>
                </div>
                <button
                  type="button"
                  aria-expanded={expandedProject === 'moderation'}
                  className="read-more"
                  onClick={() => toggleProject('moderation')}
                >
                  {expandedProject === 'moderation' ? '▴ Close' : '▾ Read more'}
                </button>
              </div>
            </div>

            <div id="project-chatbot" className="project-card">
              <a className="github-overlay" href="https://github.com/SoundaryaVijayakumar/emotion-aware-chatbot" target="_blank" rel="noreferrer">GitHub</a>
              <Image src="/project-chatbot.svg" alt="Emotion-Aware Chatbot" width={540} height={220} className="project-image" />
              <div className="project-content">
                <div className="project-title">Emotion-Aware Chatbot for Mental Health</div>
                <div className="project-meta">AI Research • WMU • Jan 2025 – Apr 2025</div>
                <p className="text-gray-300 mt-2">NLP-driven chatbot with RoBERTa + NRC lexicon for emotion detection and logistic regression intent classification, integrated with GPT-3.5 fallback and Streamlit UI.</p>
                <div className="project-badges">
                  <span className="badge">NLP</span>
                  <span className="badge">ML</span>
                  <span className="badge">Accessibility</span>
                </div>
                <div className={`project-detail ${expandedProject === 'chatbot' ? 'block' : 'hidden'}`}>
                  <p className="mt-3 text-gray-300">Expanded: Developed emotion detection pipeline using RoBERTa embeddings and NRC lexicon; integrated fallback to GPT-3.5 for supportive responses and built a Streamlit interface for clinician review.</p>
                </div>
                <button
                  type="button"
                  aria-expanded={expandedProject === 'chatbot'}
                  className="read-more"
                  onClick={() => toggleProject('chatbot')}
                >
                  {expandedProject === 'chatbot' ? '▴ Close' : '▾ Read more'}
                </button>
              </div>
            </div>

            <div id="project-mobilehub" className="project-card">
              <a className="github-overlay" href="https://github.com/SoundaryaVijayakumar/iot-mobile-health-hub" target="_blank" rel="noreferrer">GitHub</a>
              <div className="project-image flex items-center justify-center bg-gradient-to-br from-slate-800/40 to-slate-900/20">
                <div className="text-4xl">🩺</div>
              </div>
              <div className="project-content">
                <div className="project-title">IoT-based Mobile Health Hub</div>
                <div className="project-meta">Minor Project • RVCE • Jan 2021 – May 2021</div>
                <p className="text-gray-300 mt-2">Developed an IoT-based Mobile Health Hub using Raspberry Pi, sensors, Zigbee, and real-time video streaming to transmit patient vitals and live video from emergency vehicles to hospitals.</p>
                <div className="project-badges">
                  <span className="badge">IoT</span>
                  <span className="badge">Raspberry Pi</span>
                  <span className="badge">Computer Vision</span>
                </div>
                <div className={`project-detail ${expandedProject === 'mobile_hub' ? 'block' : 'hidden'}`}>
                  <p className="mt-3 text-gray-300">Engineered a solution leveraging Python, ThinkSpeak Cloud, Zigbee wireless technology, and real-time video to enable pre-hospital monitoring — reducing response times and preparing hospital staff ahead of patient arrival during the COVID-19 pandemic.</p>
                </div>
                <button
                  type="button"
                  aria-expanded={expandedProject === 'mobile_hub'}
                  className="read-more"
                  onClick={() => toggleProject('mobile_hub')}
                >
                  {expandedProject === 'mobile_hub' ? '▴ Close' : '▾ Read more'}
                </button>
              </div>
            </div>

            <div id="project-onlinefood" className="project-card">
              <a className="github-overlay" href="https://github.com/SoundaryaVijayakumar/online-food-ordering" target="_blank" rel="noreferrer">GitHub</a>
              <div className="project-image flex items-center justify-center bg-gradient-to-br from-slate-800/30 to-slate-900/10">
                <div className="placeholder-img">🍔</div>
              </div>
              <div className="project-content">
                <div className="project-title">Online Food Ordering System</div>
                <div className="project-meta">Aug 2020 – Dec 2020</div>
                <p className="text-gray-300 mt-2">Developed an Online Food Ordering System using PHP and MySQL to automate restaurant operations, real-time menu updates, order management, and payment processing. Designed normalized relational schemas up to 3NF to ensure data integrity and optimize query performance.</p>
                <div className="project-badges"><span className="badge">PHP</span><span className="badge">MySQL</span><span className="badge">Web</span></div>
                <div className={`project-detail ${expandedProject === 'online_food' ? 'block' : 'hidden'}`}>
                  <p className="mt-3 text-gray-300">Handled high-volume transactions, implemented user authentication, and built admin dashboards for order/status tracking.</p>
                </div>
                <button type="button" aria-expanded={expandedProject === 'online_food'} className="read-more" onClick={() => toggleProject('online_food')}>{expandedProject === 'online_food' ? '▴ Close' : '▾ Read more'}</button>
              </div>
            </div>

            <div id="project-animaltracker" className="project-card">
              <a className="github-overlay" href="https://github.com/SoundaryaVijayakumar/animal-tracker" target="_blank" rel="noreferrer">GitHub</a>
              <div className="project-image flex items-center justify-center bg-gradient-to-br from-slate-800/30 to-slate-900/10">
                <div className="placeholder-img">🐾</div>
              </div>
              <div className="project-content">
                <div className="project-title">Animal Tracker & Health Monitoring</div>
                <div className="project-meta">Jan 2020 – May 2020</div>
                <p className="text-gray-300 mt-2">Built using LPC2148 microcontroller with temperature, blood-pressure sensors and GPS; integrated with ThinkSpeak for remote data collection and monitoring to enable real-time tracking and health assessments.</p>
                <div className="project-badges"><span className="badge">Embedded</span><span className="badge">IoT</span><span className="badge">ThinkSpeak</span></div>
                <div className={`project-detail ${expandedProject === 'animal_tracker' ? 'block' : 'hidden'}`}>
                  <p className="mt-3 text-gray-300">Implemented sensor data pipelines, GPS tracking, and cloud visualizations for continuous monitoring.</p>
                </div>
                <button type="button" aria-expanded={expandedProject === 'animal_tracker'} className="read-more" onClick={() => toggleProject('animal_tracker')}>{expandedProject === 'animal_tracker' ? '▴ Close' : '▾ Read more'}</button>
              </div>
            </div>

            <div id="project-sentimentdl" className="project-card">
              <a className="github-overlay" href="https://github.com/SoundaryaVijayakumar/sentiment-analysis-dl" target="_blank" rel="noreferrer">GitHub</a>
              <div className="project-image flex items-center justify-center bg-gradient-to-br from-slate-800/30 to-slate-900/10">
                <div className="placeholder-img">🧠</div>
              </div>
              <div className="project-content">
                <div className="project-title">Sentiment Analysis using Deep Learning</div>
                <div className="project-meta">Jan 2021 – May 2021</div>
                <p className="text-gray-300 mt-2">Research project using DNN, CNN, and LSTM on movie reviews. LSTM achieved highest accuracy with minimal overfitting.</p>
                <div className="project-badges"><span className="badge">Deep Learning</span><span className="badge">NLP</span><span className="badge">PyTorch</span></div>
                <div className={`project-detail ${expandedProject === 'sentiment_dl' ? 'block' : 'hidden'}`}>
                  <p className="mt-3 text-gray-300">Performed model evaluation, hyperparameter tuning, and confusion-matrix based error analysis.</p>
                </div>
                <button type="button" aria-expanded={expandedProject === 'sentiment_dl'} className="read-more" onClick={() => toggleProject('sentiment_dl')}>{expandedProject === 'sentiment_dl' ? '▴ Close' : '▾ Read more'}</button>
              </div>
            </div>

            <div id="project-tourguide" className="project-card">
              <a className="github-overlay" href="https://github.com/SoundaryaVijayakumar/tour-guide-app" target="_blank" rel="noreferrer">GitHub</a>
              <div className="project-image flex items-center justify-center bg-gradient-to-br from-slate-800/30 to-slate-900/10">
                <div className="placeholder-img">🗺️</div>
              </div>
              <div className="project-content">
                <div className="project-title">The Tour Guide App</div>
                <div className="project-meta">Jan 2021 – May 2021</div>
                <p className="text-gray-300 mt-2">Android app built during Udacity Nanodegree using MVP architecture, ConstraintLayout, and background image processing for optimized UI/UX.</p>
                <div className="project-badges"><span className="badge">Android</span><span className="badge">MVP</span><span className="badge">UI/UX</span></div>
                <div className={`project-detail ${expandedProject === 'tour_guide' ? 'block' : 'hidden'}`}>
                  <p className="mt-3 text-gray-300">Implemented offline maps, efficient image loading, and responsive layouts to improve user experience.</p>
                </div>
                <button type="button" aria-expanded={expandedProject === 'tour_guide'} className="read-more" onClick={() => toggleProject('tour_guide')}>{expandedProject === 'tour_guide' ? '▴ Close' : '▾ Read more'}</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact (inserted) */}
      <section id="contact" className="relative py-20 z-10">
        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold mb-4">Contact</h2>
          <p className="text-gray-300 mb-6">Prefer email? Use the form to open your mail client with a prefilled message, or try the quick links.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl bg-gradient-to-br from-slate-900/60 to-slate-800/30 p-6 border border-white/6">
              <h3 className="text-lg font-semibold mb-3 text-emerald-300">Quick Links</h3>
              <div className="quick-links">
                <div className="quick-link-row">
                  <div className="ql-icon">✉️</div>
                  <div className="ql-body">
                    <div className="ql-title">Email</div>
                    <div className="ql-desc">Direct email — opens your mail client</div>
                  </div>
                  <div className="ql-actions">
                    <a href="mailto:s.sriramapuravijayakumar@wmich.edu" className="ql-btn-primary">Open</a>
                    <button type="button" onClick={() => copyLink('s.sriramapuravijayakumar@wmich.edu','email')} className={`ql-ghost ${copiedTarget === 'email' ? 'copied' : ''}`}>{copiedTarget === 'email' ? 'Copied' : 'Copy'}</button>
                  </div>
                </div>

                <div className="quick-link-row">
                  <div className="ql-icon">🐙</div>
                  <div className="ql-body">
                    <div className="ql-title">GitHub</div>
                    <div className="ql-desc">Source & projects</div>
                  </div>
                  <div className="ql-actions">
                    <a href="https://github.com/SoundaryaVijayakumar" target="_blank" rel="noreferrer" className="ql-btn-primary">View</a>
                    <button type="button" onClick={() => copyLink('https://github.com/SoundaryaVijayakumar','github')} className={`ql-ghost ${copiedTarget === 'github' ? 'copied' : ''}`}>{copiedTarget === 'github' ? 'Copied' : 'Copy'}</button>
                  </div>
                </div>

                <div className="quick-link-row">
                  <div className="ql-icon">💼</div>
                  <div className="ql-body">
                    <div className="ql-title">LinkedIn</div>
                    <div className="ql-desc">Professional network and resume</div>
                  </div>
                  <div className="ql-actions">
                    <a href="https://www.linkedin.com/in/soundaryasvijayakumar/" target="_blank" rel="noreferrer" className="ql-btn-primary">Open</a>
                    <button type="button" onClick={() => copyLink('https://www.linkedin.com/in/soundaryasvijayakumar/','linkedin')} className={`ql-ghost ${copiedTarget === 'linkedin' ? 'copied' : ''}`}>{copiedTarget === 'linkedin' ? 'Copied' : 'Copy'}</button>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-slate-900/60 to-slate-800/30 p-6 border border-white/6">
              <h3 className="text-lg font-semibold mb-3 text-emerald-300">Send a message</h3>
              <form onSubmit={submitContact} className="space-y-3">
                <div>
                  <label className="block text-sm text-slate-300 mb-1">Name</label>
                  <input value={contactName} onChange={(e) => setContactName(e.target.value)} className="contact-input w-full" placeholder="Your name" />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-1">Email</label>
                  <input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="contact-input w-full" placeholder="you@example.com" />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-1">Message</label>
                  <textarea value={contactMessage} onChange={(e) => setContactMessage(e.target.value)} className="contact-textarea w-full" rows={4} placeholder="Hi — I saw your portfolio and would like to connect..." />
                </div>
                <div className="flex items-center gap-3">
                  <button type="submit" className="px-4 py-2 bg-sky-500 hover:bg-sky-600 rounded">Open Email</button>
                  <span className="text-sm text-slate-400">Opens your mail client with a prefilled message.</span>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

    </main>

    {/* Footer with Resume, GitHub, LinkedIn */}
    <footer className="w-full py-6 mt-10 z-10 relative bg-transparent text-gray-300">
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-sm">© {new Date().getFullYear()} Soundarya</div>

        <div className="flex items-center gap-4">
          {/* Footer action links removed per request */}
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-3 text-sm text-gray-400">
          <a href="mailto:s.sriramapuravijayakumar@wmich.edu" className="hover:underline">✉️ s.sriramapuravijayakumar@wmich.edu</a>
          <a href="tel:+12695500612" className="hover:underline">📞 +1 (269) 550-0612</a>
        </div>
      </div>
    </footer>

    {/* modal removed — inline accordion used for role details */}
    </>
  );
}
