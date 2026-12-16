export const privacyPolicyHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Privacy Policy — PulseKegel</title>
<meta name="description" content="How PulseKegel collects, uses, stores, and protects your personal information. Minimal data. No selling. No sharing. Your data stays yours." />
<meta name="theme-color" content="#0B0E26" />

<!-- Open Graph -->
<meta property="og:title" content="Privacy Policy — PulseKegel" />
<meta property="og:description" content="Minimal data. No selling. No sharing. Your data stays yours." />
<meta property="og:type" content="website" />
<meta property="og:url" content="https://pulsekegel.com/privacy" />
<link rel="canonical" href="https://pulsekegel.com/privacy" />

<!-- Fonts -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />

<style>
  /* =========================================================
     PULSEKEGEL — PRIVACY POLICY
     Brand system shared with pk-premium-hero-concept-v2.html
     and pk-blog-index.html
     ========================================================= */
  :root {
    --navy-deep: #080A20;
    --navy: #0B0E26;
    --navy-soft: #15183A;
    --teal: #36E7B3;
    --teal-dim: #1E8A6B;
    --white: #F6F7FB;
    --gray: #A8ACC4;
    --gray-dim: #6B6F88;
    --violet: #8B5CF6;
    --line: rgba(255, 255, 255, 0.08);
    --line-strong: rgba(255, 255, 255, 0.14);
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  html { scroll-behavior: smooth; }
  body {
    background: var(--navy-deep);
    color: var(--white);
    font-family: 'Poppins', system-ui, sans-serif;
    font-size: 16px;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }

  a { color: inherit; text-decoration: none; }

  ::selection { background: var(--teal); color: var(--navy-deep); }

  /* ---------- SHARED HUD BRACKETS ---------- */
  .bracket {
    position: absolute;
    width: 28px;
    height: 28px;
    border-color: var(--teal);
    border-style: solid;
    border-width: 0;
    opacity: 0.65;
    pointer-events: none;
  }
  .bracket.tl { top: 18px; left: 18px; border-top-width: 2px; border-left-width: 2px; }
  .bracket.tr { top: 18px; right: 18px; border-top-width: 2px; border-right-width: 2px; }
  .bracket.bl { bottom: 18px; left: 18px; border-bottom-width: 2px; border-left-width: 2px; }
  .bracket.br { bottom: 18px; right: 18px; border-bottom-width: 2px; border-right-width: 2px; }

  /* ---------- SIDE READOUTS (vertical rails) ---------- */
  .rail-left, .rail-right {
    position: absolute;
    top: 50%;
    transform: translateY(-50%) rotate(-90deg);
    transform-origin: center;
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.25em;
    color: var(--gray-dim);
    white-space: nowrap;
    pointer-events: none;
  }
  .rail-left  { left: -40px; }
  .rail-right { right: -64px; color: var(--teal-dim); }
  .rail-right .live {
    color: var(--teal);
    animation: blink 1.6s steps(2, end) infinite;
  }
  @keyframes blink { 50% { opacity: 0.25; } }

  /* ---------- TOP NAV ---------- */
  .site-nav {
    position: sticky;
    top: 0;
    z-index: 50;
    padding: 20px 44px;
    background: rgba(8, 10, 32, 0.88);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--line);
  }
  .nav-inner {
    max-width: 1280px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .wordmark {
    font-family: 'General Sans', 'Poppins', sans-serif;
    font-weight: 800;
    font-size: 20px;
    letter-spacing: -0.01em;
    color: var(--white);
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .wordmark .dot {
    width: 8px;
    height: 8px;
    background: var(--teal);
    border-radius: 50%;
    box-shadow: 0 0 10px var(--teal);
    animation: pulse 1.4s ease-in-out infinite;
  }
  @keyframes pulse {
    0%, 100% { opacity: 0.45; transform: scale(0.85); }
    50%      { opacity: 1;    transform: scale(1.1);  }
  }
  .menu {
    display: flex;
    gap: 28px;
    align-items: center;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--gray);
  }
  .menu a {
    padding-bottom: 2px;
    border-bottom: 1px solid transparent;
    transition: border-color 0.2s, color 0.2s;
  }
  .menu a:hover { color: var(--teal); border-bottom-color: var(--teal); }
  .menu a[aria-current="page"] { color: var(--white); }

  .btn-primary {
    background: var(--teal);
    color: var(--navy-deep);
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    padding: 10px 18px;
    border-radius: 3px;
    transition: transform 0.2s, box-shadow 0.2s, background 0.2s;
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  .btn-primary:hover {
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(54, 231, 179, 0.25);
  }
  .btn-primary .arrow { transition: transform 0.2s; }
  .btn-primary:hover .arrow { transform: translateX(3px); }

  /* ---------- HERO ---------- */
  .privacy-hero {
    position: relative;
    padding: 120px 44px 90px;
    background:
      radial-gradient(ellipse at 28% 60%, rgba(54, 231, 179, 0.10) 0%, transparent 50%),
      linear-gradient(180deg, var(--navy) 0%, var(--navy-deep) 100%);
    border-bottom: 1px solid var(--line);
  }
  .privacy-hero-inner {
    max-width: 1280px;
    margin: 0 auto;
    position: relative;
  }
  .privacy-hero .eyebrow {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.32em;
    text-transform: uppercase;
    color: var(--teal);
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 36px;
  }
  .privacy-hero .eyebrow::before {
    content: '';
    width: 38px;
    height: 1px;
    background: var(--teal);
    opacity: 0.6;
  }
  .privacy-hero h1 {
    font-family: 'General Sans', 'Poppins', sans-serif;
    font-weight: 800;
    font-size: clamp(44px, 6.5vw, 88px);
    line-height: 0.98;
    letter-spacing: -0.025em;
    color: var(--white);
    max-width: 920px;
    margin-bottom: 28px;
  }
  .privacy-hero h1 .accent { color: var(--teal); }
  .privacy-hero .subtitle {
    font-size: clamp(17px, 1.6vw, 20px);
    line-height: 1.55;
    color: var(--gray);
    max-width: 640px;
    margin-bottom: 40px;
  }
  .privacy-hero .meta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 28px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--gray-dim);
    margin-top: 48px;
    padding-top: 24px;
    border-top: 1px dashed var(--line);
  }
  .privacy-hero .meta-row span .k { color: var(--teal); margin-right: 8px; }

  /* ---------- TOC STRIP ---------- */
  .toc-strip {
    position: relative;
    padding: 32px 44px;
    background: var(--navy);
    border-bottom: 1px solid var(--line);
  }
  .toc-inner {
    max-width: 1280px;
    margin: 0 auto;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 20px 26px;
  }
  .toc-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: var(--gray-dim);
  }
  .toc-inner a {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--gray);
    padding: 6px 0;
    border-bottom: 1px solid transparent;
    transition: color 0.2s, border-color 0.2s;
  }
  .toc-inner a:hover {
    color: var(--teal);
    border-bottom-color: var(--teal);
  }

  /* ---------- SHARED SECTION SHELL ---------- */
  .privacy-section {
    position: relative;
    padding: 90px 44px 70px;
    border-bottom: 1px solid var(--line);
  }
  .privacy-section:nth-of-type(even) {
    background:
      radial-gradient(ellipse at 78% 30%, rgba(54, 231, 179, 0.04) 0%, transparent 55%),
      var(--navy-deep);
  }
  .section-inner {
    max-width: 1100px;
    margin: 0 auto;
  }
  .section-divider {
    border-top: 1px dashed var(--line);
    padding-top: 14px;
    display: flex;
    justify-content: space-between;
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.28em;
    color: var(--gray-dim);
    text-transform: uppercase;
    margin-bottom: 40px;
  }
  .section-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 24px;
    margin-bottom: 40px;
  }
  .section-head h2 {
    font-family: 'General Sans', 'Poppins', sans-serif;
    font-weight: 800;
    font-size: clamp(30px, 3.6vw, 48px);
    line-height: 1.02;
    letter-spacing: -0.02em;
    color: var(--white);
    max-width: 780px;
  }
  .section-head h2 .accent { color: var(--teal); }
  .section-head .head-note {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--gray);
    max-width: 280px;
    text-align: right;
  }
  .section-head .head-note .k { color: var(--teal); }

  /* ---------- BODY COPY ---------- */
  .body-copy {
    font-size: 17px;
    line-height: 1.7;
    color: var(--gray);
    max-width: 760px;
  }
  .body-copy + .body-copy { margin-top: 18px; }
  .body-copy strong { color: var(--white); font-weight: 600; }
  .body-copy a {
    color: var(--teal);
    border-bottom: 1px solid rgba(54, 231, 179, 0.3);
    transition: border-color 0.2s;
  }
  .body-copy a:hover { border-bottom-color: var(--teal); }

  /* ---------- DATA LIST ---------- */
  .data-list {
    list-style: none;
    margin-top: 28px;
    max-width: 800px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .data-list li {
    display: grid;
    grid-template-columns: 180px 1fr;
    gap: 24px;
    padding: 18px 0;
    border-bottom: 1px dashed var(--line);
  }
  .data-list li:last-child { border-bottom: none; }
  .data-list .k {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--teal);
    padding-top: 3px;
  }
  .data-list .v {
    font-size: 16px;
    line-height: 1.6;
    color: var(--white);
  }
  .data-list .v .note {
    display: block;
    color: var(--gray);
    font-size: 14px;
    margin-top: 4px;
  }

  /* ---------- BULLETS ---------- */
  .use-list {
    list-style: none;
    margin-top: 22px;
    max-width: 760px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .use-list li {
    display: flex;
    gap: 16px;
    font-size: 16px;
    line-height: 1.55;
    color: var(--white);
  }
  .use-list li::before {
    content: '●';
    color: var(--teal);
    font-size: 10px;
    line-height: 1.7;
    flex-shrink: 0;
  }

  /* ---------- RIGHTS GRID ---------- */
  .rights-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    margin-top: 12px;
  }
  .right-card {
    position: relative;
    padding: 28px 26px;
    background: var(--navy);
    border: 1px solid var(--line);
    border-radius: 4px;
    transition: border-color 0.2s, transform 0.2s;
  }
  .right-card:hover {
    border-color: var(--teal);
    transform: translateY(-2px);
  }
  .right-card .num {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.22em;
    color: var(--teal);
    margin-bottom: 14px;
  }
  .right-card h3 {
    font-family: 'General Sans', 'Poppins', sans-serif;
    font-weight: 700;
    font-size: 20px;
    line-height: 1.2;
    color: var(--white);
    margin-bottom: 10px;
  }
  .right-card p {
    font-size: 14px;
    line-height: 1.55;
    color: var(--gray);
  }

  /* ---------- CALLOUT ---------- */
  .callout {
    margin-top: 32px;
    padding: 28px 28px;
    background: linear-gradient(90deg, rgba(54, 231, 179, 0.06) 0%, rgba(54, 231, 179, 0) 100%);
    border-left: 2px solid var(--teal);
    border-radius: 0 4px 4px 0;
    max-width: 800px;
  }
  .callout .k {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.28em;
    text-transform: uppercase;
    color: var(--teal);
    margin-bottom: 10px;
    display: block;
  }
  .callout p {
    font-size: 15px;
    line-height: 1.6;
    color: var(--white);
  }

  /* ---------- CONTACT BLOCK ---------- */
  .contact-block {
    position: relative;
    padding: 110px 44px 120px;
    background:
      radial-gradient(ellipse at 50% 50%, rgba(54, 231, 179, 0.08) 0%, transparent 55%),
      var(--navy);
    border-bottom: 1px solid var(--line);
    text-align: center;
  }
  .contact-block .eyebrow {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.32em;
    text-transform: uppercase;
    color: var(--teal);
    margin-bottom: 26px;
    display: inline-flex;
    align-items: center;
    gap: 14px;
  }
  .contact-block .eyebrow::before,
  .contact-block .eyebrow::after {
    content: '';
    width: 28px;
    height: 1px;
    background: var(--teal);
    opacity: 0.6;
  }
  .contact-block h2 {
    font-family: 'General Sans', 'Poppins', sans-serif;
    font-weight: 800;
    font-size: clamp(34px, 4.4vw, 56px);
    line-height: 1.04;
    letter-spacing: -0.02em;
    color: var(--white);
    max-width: 780px;
    margin: 0 auto 20px;
  }
  .contact-block h2 .accent { color: var(--teal); }
  .contact-block p {
    font-size: 17px;
    line-height: 1.6;
    color: var(--gray);
    max-width: 560px;
    margin: 0 auto 36px;
  }
  .contact-email {
    display: inline-flex;
    align-items: center;
    gap: 14px;
    padding: 18px 28px;
    background: var(--navy-deep);
    border: 1px solid var(--line-strong);
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 15px;
    font-weight: 500;
    color: var(--white);
    letter-spacing: 0.04em;
    transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
  }
  .contact-email:hover {
    border-color: var(--teal);
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(54, 231, 179, 0.2);
  }
  .contact-email .k {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.28em;
    text-transform: uppercase;
    color: var(--teal);
  }
  .contact-email .sep {
    width: 1px;
    height: 18px;
    background: var(--line-strong);
  }

  /* ---------- FOOTER ---------- */
  .page-footer {
    position: relative;
    padding: 70px 44px 32px;
    background: var(--navy-deep);
  }
  .page-footer::before {
    content: '';
    position: absolute;
    top: 0; left: 50%;
    transform: translateX(-50%);
    width: 48px;
    height: 2px;
    background: var(--teal);
    box-shadow: 0 0 12px rgba(54, 231, 179, 0.6);
  }
  .footer-main {
    max-width: 1280px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: 1.4fr 1fr 1fr 1fr;
    gap: 56px;
    padding-bottom: 48px;
    border-bottom: 1px dashed var(--line);
  }
  .footer-col h4 {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.28em;
    text-transform: uppercase;
    color: var(--gray-dim);
    margin-bottom: 18px;
  }
  .footer-col .wordmark { margin-bottom: 14px; }
  .footer-col p.tag {
    font-size: 14px;
    line-height: 1.55;
    color: var(--gray);
    max-width: 280px;
  }
  .footer-col ul {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .footer-col li a {
    color: var(--gray);
    font-size: 14px;
    transition: color 0.2s;
  }
  .footer-col li a:hover { color: var(--teal); }
  .footer-col li a[aria-current="page"] { color: var(--white); }
  .footer-col .social-row {
    display: flex;
    gap: 14px;
  }
  .footer-col .social-row a {
    width: 34px;
    height: 34px;
    border: 1px solid var(--line);
    border-radius: 3px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--gray);
    transition: color 0.2s, border-color 0.2s;
  }
  .footer-col .social-row a:hover {
    color: var(--teal);
    border-color: var(--teal);
  }
  .footer-col .social-row svg {
    width: 16px;
    height: 16px;
    fill: currentColor;
  }
  .footer-bottom {
    max-width: 1280px;
    margin: 0 auto;
    padding-top: 28px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.22em;
    color: var(--gray-dim);
    text-transform: uppercase;
  }
  .footer-bottom .left span { color: var(--teal); }

  /* ---------- RESPONSIVE ---------- */
  @media (max-width: 1100px) {
    .rights-grid { grid-template-columns: repeat(2, 1fr); }
    .rail-left, .rail-right { display: none; }
  }
  @media (max-width: 900px) {
    .site-nav { padding: 16px 32px; }
    .privacy-hero { padding: 90px 32px 70px; }
    .toc-strip { padding: 28px 32px; }
    .privacy-section { padding: 70px 32px 56px; }
    .contact-block { padding: 90px 32px; }
    .data-list li { grid-template-columns: 1fr; gap: 6px; }
    .footer-main { grid-template-columns: 1fr 1fr; gap: 40px; }
    .footer-main .brand-col { grid-column: 1 / -1; }
    .page-footer { padding: 60px 32px 28px; }
  }
  @media (max-width: 600px) {
    .menu .nav-link { display: none; }
    .menu { gap: 14px; }
    .site-nav { padding: 14px 20px; }
    .privacy-hero { padding: 80px 20px 60px; }
    .toc-strip { padding: 24px 20px; }
    .privacy-section { padding: 60px 20px 48px; }
    .rights-grid { grid-template-columns: 1fr; }
    .contact-block { padding: 80px 20px; }
    .contact-block .eyebrow::before,
    .contact-block .eyebrow::after { width: 22px; }
    .contact-email {
      flex-wrap: wrap;
      justify-content: center;
      font-size: 14px;
    }
    .section-head { flex-direction: column; align-items: flex-start; }
    .section-head .head-note { text-align: left; }
    .page-footer { padding: 48px 20px 24px; }
    .footer-main {
      grid-template-columns: 1fr;
      gap: 32px;
      padding-bottom: 32px;
    }
    .footer-bottom {
      flex-direction: column;
      align-items: flex-start;
      font-size: 9px;
    }
  }

  /* ---------- SCROLL REVEALS ---------- */
  @keyframes reveal-up {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .reveal {
    opacity: 0;
    transform: translateY(16px);
  }
  .reveal.in-view {
    opacity: 1;
    transform: translateY(0);
    animation: reveal-up 0.6s cubic-bezier(0.22, 0.7, 0.2, 1) backwards;
  }
  .reveal-stagger > * {
    opacity: 0;
    transform: translateY(16px);
  }
  .reveal-stagger.in-view > * {
    opacity: 1;
    transform: translateY(0);
    animation: reveal-up 0.55s ease-out backwards;
  }
  .reveal-stagger.in-view > *:nth-child(1) { animation-delay:  40ms; }
  .reveal-stagger.in-view > *:nth-child(2) { animation-delay: 110ms; }
  .reveal-stagger.in-view > *:nth-child(3) { animation-delay: 180ms; }
  .reveal-stagger.in-view > *:nth-child(4) { animation-delay: 250ms; }
  .reveal-stagger.in-view > *:nth-child(5) { animation-delay: 320ms; }
  .reveal-stagger.in-view > *:nth-child(6) { animation-delay: 390ms; }

  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    .reveal, .reveal-stagger > * {
      opacity: 1 !important;
      transform: none !important;
      animation: none !important;
    }
  }
</style>
  <!-- Privacy-friendly analytics by Plausible -->
  <script async src="https://plausible.io/js/pa-R6DrrA_T3Ucr4LAudvptX.js"></script>
  <script>
    window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};
    plausible.init()
  </script>
</head>

<body>

<!-- =========================================================
     TOP NAV
     ========================================================= -->
<header class="site-nav">
  <div class="nav-inner">
    <a class="wordmark" href="https://pulsekegel.com/" aria-label="PulseKegel home">
      <span class="dot" aria-hidden="true"></span>
      PulseKegel
    </a>
    <nav class="menu" aria-label="Primary">
      <a class="nav-link" href="https://pulsekegel.com/">Home</a>
      <a class="nav-link" href="https://pulsekegel.com/blog/">Blog</a>
      <a id="cta-privacy-nav" class="btn-primary" href="https://apps.apple.com/us/app/pulsekegel/id6758308054" target="_blank" rel="noopener">
        Start Training
        <span class="arrow" aria-hidden="true">→</span>
      </a>
    </nav>
  </div>
</header>

<!-- =========================================================
     HERO
     ========================================================= -->
<section class="privacy-hero" aria-labelledby="privacy-title">
  <span class="bracket tl" aria-hidden="true"></span>
  <span class="bracket tr" aria-hidden="true"></span>
  <span class="bracket bl" aria-hidden="true"></span>
  <span class="bracket br" aria-hidden="true"></span>

  <span class="rail-left" aria-hidden="true">PRIVACY ▸ VAULT STATUS</span>
  <span class="rail-right" aria-hidden="true">CRYPTO <span class="live">●</span> SEALED · v1.0</span>

  <div class="privacy-hero-inner">
    <div class="eyebrow reveal">Privacy Policy</div>
    <h1 id="privacy-title" class="reveal">
      Your data.<br />
      <span class="accent">Your call.</span>
    </h1>
    <p class="subtitle reveal">
      Short version: we collect the minimum, we don't sell it, we don't share it, and you can delete it anytime. Here's the full story — plainly, with no legal hand-waving.
    </p>

    <div class="meta-row reveal">
      <span><span class="k">●</span>Effective&nbsp;·&nbsp;Jan 29, 2026</span>
      <span><span class="k">●</span>Last updated&nbsp;·&nbsp;Jan 29, 2026</span>
      <span><span class="k">●</span>8 sections</span>
      <span><span class="k">●</span>Plain language</span>
    </div>
  </div>
</section>

<!-- =========================================================
     TABLE OF CONTENTS STRIP
     ========================================================= -->
<nav class="toc-strip" aria-label="Policy sections">
  <div class="toc-inner">
    <span class="toc-label">Jump to</span>
    <a href="#what-we-collect">01 · What we collect</a>
    <a href="#how-we-use">02 · How we use it</a>
    <a href="#storage">03 · Storage & security</a>
    <a href="#your-rights">04 · Your rights</a>
    <a href="#retention">05 · Retention</a>
    <a href="#children">06 · Children's privacy</a>
    <a href="#changes">07 · Policy changes</a>
    <a href="#contact">08 · Contact</a>
  </div>
</nav>

<!-- =========================================================
     01 · WHAT WE COLLECT
     ========================================================= -->
<section class="privacy-section" id="what-we-collect" aria-labelledby="s1-title">
  <div class="section-inner">
    <div class="section-divider">
      <span>01 / COLLECTION ▸ DATA INPUTS</span>
      <span>STATUS ● ACTIVE · v1.0</span>
    </div>

    <div class="section-head reveal">
      <h2 id="s1-title">What we <span class="accent">collect</span>.</h2>
      <div class="head-note"><span class="k">●</span>The minimum needed to make the app work for you.</div>
    </div>

    <p class="body-copy reveal">
      PulseKegel is designed to gather <strong>as little personal data as possible</strong>. We only collect what's directly required to personalize your training and keep the app running. Here's the complete list.
    </p>

    <ul class="data-list reveal-stagger">
      <li>
        <span class="k">First name</span>
        <span class="v">
          Used for personalization inside the app — greetings, progress screens, and session headers.
          <span class="note">Not required if you'd rather stay anonymous. You can use any name you like.</span>
        </span>
      </li>
      <li>
        <span class="k">Anatomy type</span>
        <span class="v">
          Used to tailor exercises, cues, and progress targets to your body.
          <span class="note">This is the only clinically relevant input — it shapes what the app recommends.</span>
        </span>
      </li>
      <li>
        <span class="k">App usage data</span>
        <span class="v">
          Session counts, streaks, and completion state — stored so your progress follows you across devices.
          <span class="note">Aggregated, never tied to ads or third-party profiling.</span>
        </span>
      </li>
    </ul>

    <div class="callout reveal">
      <span class="k">What we don't collect</span>
      <p>We don't ask for your last name, birthdate, address, phone number, medical history, or payment details beyond what Apple handles on its side. We don't track your location. We don't read your contacts. We don't use fingerprinting or advertising identifiers.</p>
    </div>
  </div>
</section>

<!-- =========================================================
     02 · HOW WE USE IT
     ========================================================= -->
<section class="privacy-section" id="how-we-use" aria-labelledby="s2-title">
  <div class="section-inner">
    <div class="section-divider">
      <span>02 / USAGE ▸ INTENDED PURPOSE</span>
      <span>SCOPE ● NARROW · v1.0</span>
    </div>

    <div class="section-head reveal">
      <h2 id="s2-title">How we <span class="accent">use</span> it.</h2>
      <div class="head-note"><span class="k">●</span>Training the app. Nothing else.</div>
    </div>

    <p class="body-copy reveal">
      Your data has one job: making the app work better for <em>you</em>. We use the information we collect <strong>solely</strong> for:
    </p>

    <ul class="use-list reveal-stagger">
      <li>Personalizing your app experience — greetings, streaks, and progress displays</li>
      <li>Providing relevant content and features based on your anatomy type</li>
      <li>Improving app functionality, fixing bugs, and refining recommendations over time</li>
      <li>Sending service messages if something material changes (rare, and always relevant)</li>
    </ul>

    <div class="callout reveal">
      <span class="k">We do not</span>
      <p>Sell your information. Rent it. Share it with data brokers. Use it to train third-party advertising models. Package it for analytics resale. Combine it with data from other apps. Send it anywhere it doesn't need to go.</p>
    </div>
  </div>
</section>

<!-- =========================================================
     03 · STORAGE & SECURITY
     ========================================================= -->
<section class="privacy-section" id="storage" aria-labelledby="s3-title">
  <div class="section-inner">
    <div class="section-divider">
      <span>03 / STORAGE ▸ SECURITY POSTURE</span>
      <span>CRYPTO ● SEALED · v1.0</span>
    </div>

    <div class="section-head reveal">
      <h2 id="s3-title">Storage &amp; <span class="accent">security</span>.</h2>
      <div class="head-note"><span class="k">●</span>Encrypted at rest. Encrypted in transit.</div>
    </div>

    <p class="body-copy reveal">
      Your data is stored securely — on your device and on our servers — using <strong>industry-standard security measures</strong>: encryption at rest, encrypted transport (TLS), strict access controls, and infrastructure hosted with reputable cloud providers that meet modern compliance baselines.
    </p>

    <p class="body-copy reveal">
      We <strong>do not share, sell, or distribute</strong> your personal information to third parties. Service providers that help us run the app (e.g. hosting) only handle data under contract, only for the purpose of providing that service, and never for their own purposes.
    </p>

    <div class="callout reveal">
      <span class="k">Breach honesty</span>
      <p>No system is perfectly secure. If something ever happens that affects your data, we'll tell you quickly and clearly — not weeks later, not buried in legalese.</p>
    </div>
  </div>
</section>

<!-- =========================================================
     04 · YOUR RIGHTS
     ========================================================= -->
<section class="privacy-section" id="your-rights" aria-labelledby="s4-title">
  <div class="section-inner">
    <div class="section-divider">
      <span>04 / RIGHTS ▸ CONTROL VECTORS</span>
      <span>ACCESS ● GRANTED · v1.0</span>
    </div>

    <div class="section-head reveal">
      <h2 id="s4-title">Your <span class="accent">rights</span>.</h2>
      <div class="head-note"><span class="k">●</span>Four levers, always available.</div>
    </div>

    <p class="body-copy reveal">
      Your data belongs to you. You can use any of the following at any time — no questions, no friction.
    </p>

    <div class="rights-grid reveal-stagger" role="list">
      <div class="right-card" role="listitem">
        <div class="num">● RIGHT 01</div>
        <h3>Delete anytime</h3>
        <p>Wipe your data from inside the app in a few taps. Deletion is permanent and propagates to our servers.</p>
      </div>
      <div class="right-card" role="listitem">
        <div class="num">● RIGHT 02</div>
        <h3>Access your info</h3>
        <p>Request a copy of everything we have on file. We'll send it back in a readable format, not a wall of JSON.</p>
      </div>
      <div class="right-card" role="listitem">
        <div class="num">● RIGHT 03</div>
        <h3>Portable export</h3>
        <p>Want to take your data elsewhere? We'll provide it in a standard, machine-readable format you can actually use.</p>
      </div>
      <div class="right-card" role="listitem">
        <div class="num">● RIGHT 04</div>
        <h3>Correct or restrict</h3>
        <p>Fix anything that's wrong, pause processing, or tell us to stop — we'll honor it and confirm in writing.</p>
      </div>
    </div>
  </div>
</section>

<!-- =========================================================
     05 · RETENTION
     ========================================================= -->
<section class="privacy-section" id="retention" aria-labelledby="s5-title">
  <div class="section-inner">
    <div class="section-divider">
      <span>05 / RETENTION ▸ LIFECYCLE</span>
      <span>PURGE ● ON-DEMAND · v1.0</span>
    </div>

    <div class="section-head reveal">
      <h2 id="s5-title">Data <span class="accent">retention</span>.</h2>
      <div class="head-note"><span class="k">●</span>Only as long as we need to.</div>
    </div>

    <p class="body-copy reveal">
      We retain your information <strong>only as long as necessary</strong> to provide the service — which, in practice, means as long as you have an active account.
    </p>

    <p class="body-copy reveal">
      When you delete your data (or your account), it's <strong>permanently removed</strong> from our systems. Backups roll off on a scheduled cadence so old snapshots don't linger indefinitely.
    </p>
  </div>
</section>

<!-- =========================================================
     06 · CHILDREN'S PRIVACY
     ========================================================= -->
<section class="privacy-section" id="children" aria-labelledby="s6-title">
  <div class="section-inner">
    <div class="section-divider">
      <span>06 / MINORS ▸ AGE GATE</span>
      <span>POLICY ● ENFORCED · v1.0</span>
    </div>

    <div class="section-head reveal">
      <h2 id="s6-title">Children's <span class="accent">privacy</span>.</h2>
      <div class="head-note"><span class="k">●</span>Not built for kids. Full stop.</div>
    </div>

    <p class="body-copy reveal">
      PulseKegel is not intended for children under <strong>13</strong>. We do not knowingly collect personal information from minors. If we learn we've received data from a child, we'll delete it promptly.
    </p>

    <p class="body-copy reveal">
      If you're a parent or guardian and believe your child has given us information, email <a href="mailto:info@pulsekegel.com">info@pulsekegel.com</a> — we'll take care of it.
    </p>
  </div>
</section>

<!-- =========================================================
     07 · POLICY CHANGES
     ========================================================= -->
<section class="privacy-section" id="changes" aria-labelledby="s7-title">
  <div class="section-inner">
    <div class="section-divider">
      <span>07 / CHANGES ▸ VERSION CONTROL</span>
      <span>CHANGELOG ● PUBLIC · v1.0</span>
    </div>

    <div class="section-head reveal">
      <h2 id="s7-title">Changes to <span class="accent">this policy</span>.</h2>
      <div class="head-note"><span class="k">●</span>Material changes, clear heads-up.</div>
    </div>

    <p class="body-copy reveal">
      We may update this policy as the app evolves or as regulations change. When we do, we'll bump the <strong>Last updated</strong> date at the top of this page.
    </p>

    <p class="body-copy reveal">
      If a change is <strong>material</strong> — anything that meaningfully affects how your data is handled — we'll notify you directly, through the app or by email, before it takes effect. You'll always have the option to review and opt out.
    </p>
  </div>
</section>

<!-- =========================================================
     08 · CONTACT
     ========================================================= -->
<section class="contact-block" id="contact" aria-labelledby="contact-title">
  <span class="bracket tl" aria-hidden="true"></span>
  <span class="bracket tr" aria-hidden="true"></span>
  <span class="bracket bl" aria-hidden="true"></span>
  <span class="bracket br" aria-hidden="true"></span>

  <div class="eyebrow reveal">08 · Contact</div>
  <h2 id="contact-title" class="reveal">
    Questions?<br />
    <span class="accent">We actually read these.</span>
  </h2>
  <p class="reveal">
    If anything in this policy is unclear, or you want to exercise any of the rights above, write to us. A real person will get back to you.
  </p>
  <a class="contact-email reveal" href="mailto:info@pulsekegel.com" aria-label="Email info@pulsekegel.com">
    <span class="k">WRITE TO</span>
    <span class="sep" aria-hidden="true"></span>
    <span>info@pulsekegel.com</span>
  </a>
</section>

<!-- =========================================================
     FOOTER
     ========================================================= -->
<footer class="page-footer">
  <div class="footer-main">
    <div class="footer-col brand-col">
      <a class="wordmark" href="https://pulsekegel.com/" aria-label="PulseKegel home">
        <span class="dot" aria-hidden="true"></span>
        PulseKegel
      </a>
      <p class="tag">Private, evidence-based pelvic floor training. Built for the one muscle nobody talks about.</p>
    </div>

    <div class="footer-col">
      <h4>Navigate</h4>
      <ul>
        <li><a href="https://pulsekegel.com/">Home</a></li>
        <li><a href="https://pulsekegel.com/blog/">Blog</a></li>
        <li><a href="https://pulsekegel.com/about">About</a></li>
        <li><a href="https://pulsekegel.com/privacy" aria-current="page">Privacy</a></li>
      </ul>
    </div>

    <div class="footer-col">
      <h4>Get the App</h4>
      <ul>
        <li><a href="https://apps.apple.com/us/app/pulsekegel/id6758308054" target="_blank" rel="noopener">App Store</a></li>
        <li><a href="https://play.google.com/store/apps/details?id=com.pulsekegel.app&pcampaignid=web_share" target="_blank" rel="noopener">Google Play</a></li>
      </ul>
    </div>

    <div class="footer-col">
      <h4>Follow</h4>
      <div class="social-row">
        <a href="https://www.facebook.com/profile.php?id=61570994844642" target="_blank" rel="noopener" aria-label="Facebook">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12A10 10 0 1 0 10.5 21.9v-7H8v-3h2.5V9.3c0-2.5 1.5-3.9 3.7-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.7l-.4 3h-2.3v7A10 10 0 0 0 22 12z"/></svg>
        </a>
        <a href="https://www.instagram.com/pulsekegel/" target="_blank" rel="noopener" aria-label="Instagram">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2 0 1.8.3 2.3.4.6.2 1 .5 1.4.9.4.4.7.9.9 1.4.2.5.4 1.1.4 2.3.1 1.3.1 1.7.1 4.8s0 3.6-.1 4.8c0 1.2-.3 1.8-.4 2.3-.2.6-.5 1-.9 1.4-.4.4-.9.7-1.4.9-.5.2-1.1.4-2.3.4-1.3.1-1.7.1-4.8.1s-3.6 0-4.8-.1c-1.2 0-1.8-.3-2.3-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.9-.9-1.4-.2-.5-.4-1.1-.4-2.3C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c0-1.2.3-1.8.4-2.3.2-.6.5-1 .9-1.4.4-.4.9-.7 1.4-.9.5-.2 1.1-.4 2.3-.4 1.3-.1 1.7-.1 4.8-.1m0-2.2C8.7 0 8.3 0 7 .1c-1.3.1-2.2.3-3 .6-.8.3-1.6.8-2.3 1.5C1 2.9.6 3.7.3 4.5c-.3.8-.5 1.7-.6 3C-.4 8.7-.4 9.1-.4 12.4s0 3.7.1 5c.1 1.3.3 2.2.6 3 .3.8.8 1.6 1.5 2.3.7.7 1.5 1.1 2.3 1.5.8.3 1.7.5 3 .6 1.3.1 1.7.1 5 .1s3.7 0 5-.1c1.3-.1 2.2-.3 3-.6.8-.3 1.6-.8 2.3-1.5.7-.7 1.1-1.5 1.5-2.3.3-.8.5-1.7.6-3 .1-1.3.1-1.7.1-5s0-3.7-.1-5c-.1-1.3-.3-2.2-.6-3-.3-.8-.8-1.6-1.5-2.3C21.1 1 20.3.6 19.5.3c-.8-.3-1.7-.5-3-.6C15.2 0 14.8 0 11.6 0h.4zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.5-11.9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>
        </a>
        <a href="https://www.threads.com/@pulsekegel" target="_blank" rel="noopener" aria-label="Threads">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.6 11.2c-.1 0-.1 0 0 0-.1-2.4-1.5-3.9-3.6-4-.1 0-.2 0-.3 0-1.4 0-2.5.6-3.2 1.6l1.2.8c.5-.7 1.2-1 2-1h.2c.7 0 1.3.2 1.7.6.3.3.5.7.6 1.2-.7-.1-1.5-.2-2.3-.1-2.3.1-3.8 1.4-3.7 3.3 0 1 .5 1.9 1.4 2.4.7.4 1.6.7 2.7.6 1.4-.1 2.4-.6 3.1-1.6.5-.7.8-1.7.9-2.9.6.4 1.1 1 1.3 1.7.5 1.2.5 3.1-1.1 4.7-1.4 1.4-3 2-5.5 2.1-2.7-.1-4.8-1-6.2-2.7-1.3-1.6-2-3.9-2-6.8 0-2.9.7-5.2 2-6.8C6.9 2.5 9 1.6 11.7 1.5c2.7.1 4.9 1 6.3 2.7.7.8 1.2 1.8 1.6 3l1.4-.4c-.4-1.4-1.1-2.6-1.9-3.6C17.3.8 14.7-.3 11.6-.3 8.5-.3 6 .8 4.2 2.9 2.6 4.8 1.8 7.6 1.8 11v.1C1.8 14.5 2.6 17.2 4.2 19.1c1.7 2.1 4.3 3.1 7.4 3.2h.1c2.8 0 4.7-.7 6.3-2.4 2.1-2.1 2.1-4.8 1.3-6.6-.5-1.1-1.3-1.9-2.2-2.4 0 .1.3.1.5.3z"/></svg>
        </a>
        <a href="https://www.tiktok.com/@pulsekegel" target="_blank" rel="noopener" aria-label="TikTok">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.3 6.5a5.9 5.9 0 0 1-3.5-1.1 5.9 5.9 0 0 1-2.4-4.3h-3.6v14a3 3 0 1 1-2.1-2.9V8.5A6.7 6.7 0 1 0 13.5 15V9.3a9.4 9.4 0 0 0 5.8 2z"/></svg>
        </a>
        <a href="https://www.youtube.com/@PulseKegel" target="_blank" rel="noopener" aria-label="YouTube">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7s-.3-2-1.2-2.8c-1.1-1.2-2.4-1.2-3-1.3C16.1 2.8 12 2.8 12 2.8s-4.1 0-6.8.2c-.6 0-1.9.1-3 1.3C1.3 5 1 7 1 7S.7 9.1.7 11.3v2c0 2.2.3 4.3.3 4.3s.3 2 1.2 2.8c1.1 1.2 2.6 1.1 3.3 1.2C7.2 21.8 12 21.8 12 21.8s4.1 0 6.8-.3c.6 0-1.9-.1 3-1.3.9-.8 1.2-2.8 1.2-2.8s.3-2.1.3-4.3v-2C23.3 9.1 23 7 23 7zm-13.4 8.6V8.4l8.1 3.6-8.1 3.6z"/></svg>
        </a>
      </div>
    </div>
  </div>

  <div class="footer-bottom">
    <div class="left">
      <span>●</span> © 2026 PulseKegel. All rights reserved. · Founded by <a href="https://ashley-mason.com/">Ashley Mason</a>
    </div>
    <div class="right">v1.0 · VAULT STATUS</div>
  </div>
</footer>

<script>
  /* One-shot reveals on scroll — same IntersectionObserver pattern
     used on the home page and blog index. */
  (function setupReveals() {
    const targets = document.querySelectorAll('.reveal, .reveal-stagger');
    if (!('IntersectionObserver' in window) || !targets.length) {
      targets.forEach(el => el.classList.add('in-view'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
    targets.forEach(el => io.observe(el));
  })();
</script>

<script>
(function(){var A='https://play.google.com/store/apps/details?id=com.pulsekegel.app&pcampaignid=web_share';if(!/android/i.test(navigator.userAgent))return;var e=document.getElementById('cta-privacy-nav');if(e)e.href=A;})();
</script>
</body>
</html>
`;

export const aboutPageHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>About — PulseKegel</title>
<meta name="description" content="PulseKegel is an iOS and Android app that guides men and women through daily pelvic floor (Kegel) workouts. General fitness guidance, not medical advice." />
<meta name="theme-color" content="#0B0E26" />

<!-- Open Graph -->
<meta property="og:title" content="About — PulseKegel" />
<meta property="og:description" content="PulseKegel is an iOS and Android app that guides men and women through daily pelvic floor (Kegel) workouts. General fitness guidance, not medical advice." />
<meta property="og:type" content="website" />
<meta property="og:url" content="https://pulsekegel.com/about" />
<link rel="canonical" href="https://pulsekegel.com/about" />

<!-- Fonts -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />

<style>
  /* =========================================================
     PULSEKEGEL — ABOUT
     Brand system shared with pk-premium-hero-concept-v2.html
     and pk-blog-index.html
     ========================================================= */
  :root {
    --navy-deep: #080A20;
    --navy: #0B0E26;
    --navy-soft: #15183A;
    --teal: #36E7B3;
    --teal-dim: #1E8A6B;
    --white: #F6F7FB;
    --gray: #A8ACC4;
    --gray-dim: #6B6F88;
    --violet: #8B5CF6;
    --line: rgba(255, 255, 255, 0.08);
    --line-strong: rgba(255, 255, 255, 0.14);
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  html { scroll-behavior: smooth; }
  body {
    background: var(--navy-deep);
    color: var(--white);
    font-family: 'Poppins', system-ui, sans-serif;
    font-size: 16px;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }

  a { color: inherit; text-decoration: none; }

  ::selection { background: var(--teal); color: var(--navy-deep); }

  /* ---------- SHARED HUD BRACKETS ---------- */
  .bracket {
    position: absolute;
    width: 28px;
    height: 28px;
    border-color: var(--teal);
    border-style: solid;
    border-width: 0;
    opacity: 0.65;
    pointer-events: none;
  }
  .bracket.tl { top: 18px; left: 18px; border-top-width: 2px; border-left-width: 2px; }
  .bracket.tr { top: 18px; right: 18px; border-top-width: 2px; border-right-width: 2px; }
  .bracket.bl { bottom: 18px; left: 18px; border-bottom-width: 2px; border-left-width: 2px; }
  .bracket.br { bottom: 18px; right: 18px; border-bottom-width: 2px; border-right-width: 2px; }

  /* ---------- SIDE READOUTS (vertical rails) ---------- */
  .rail-left, .rail-right {
    position: absolute;
    top: 50%;
    transform: translateY(-50%) rotate(-90deg);
    transform-origin: center;
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.25em;
    color: var(--gray-dim);
    white-space: nowrap;
    pointer-events: none;
  }
  .rail-left  { left: -40px; }
  .rail-right { right: -64px; color: var(--teal-dim); }
  .rail-right .live {
    color: var(--teal);
    animation: blink 1.6s steps(2, end) infinite;
  }
  @keyframes blink { 50% { opacity: 0.25; } }

  /* ---------- TOP NAV ---------- */
  .site-nav {
    position: sticky;
    top: 0;
    z-index: 50;
    padding: 20px 44px;
    background: rgba(8, 10, 32, 0.88);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--line);
  }
  .nav-inner {
    max-width: 1280px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .wordmark {
    font-family: 'General Sans', 'Poppins', sans-serif;
    font-weight: 800;
    font-size: 20px;
    letter-spacing: -0.01em;
    color: var(--white);
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .wordmark .dot {
    width: 8px;
    height: 8px;
    background: var(--teal);
    border-radius: 50%;
    box-shadow: 0 0 10px var(--teal);
    animation: pulse 1.4s ease-in-out infinite;
  }
  @keyframes pulse {
    0%, 100% { opacity: 0.45; transform: scale(0.85); }
    50%      { opacity: 1;    transform: scale(1.1);  }
  }
  .menu {
    display: flex;
    gap: 28px;
    align-items: center;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--gray);
  }
  .menu a {
    padding-bottom: 2px;
    border-bottom: 1px solid transparent;
    transition: border-color 0.2s, color 0.2s;
  }
  .menu a:hover { color: var(--teal); border-bottom-color: var(--teal); }
  .menu a[aria-current="page"] { color: var(--white); }

  .btn-primary {
    background: var(--teal);
    color: var(--navy-deep);
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    padding: 10px 18px;
    border-radius: 3px;
    transition: transform 0.2s, box-shadow 0.2s, background 0.2s;
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  .btn-primary:hover {
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(54, 231, 179, 0.25);
  }
  .btn-primary .arrow { transition: transform 0.2s; }
  .btn-primary:hover .arrow { transform: translateX(3px); }

  /* ---------- HERO ---------- */
  .privacy-hero {
    position: relative;
    padding: 120px 44px 90px;
    background:
      radial-gradient(ellipse at 28% 60%, rgba(54, 231, 179, 0.10) 0%, transparent 50%),
      linear-gradient(180deg, var(--navy) 0%, var(--navy-deep) 100%);
    border-bottom: 1px solid var(--line);
  }
  .privacy-hero-inner {
    max-width: 1280px;
    margin: 0 auto;
    position: relative;
  }
  .privacy-hero .eyebrow {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.32em;
    text-transform: uppercase;
    color: var(--teal);
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 36px;
  }
  .privacy-hero .eyebrow::before {
    content: '';
    width: 38px;
    height: 1px;
    background: var(--teal);
    opacity: 0.6;
  }
  .privacy-hero h1 {
    font-family: 'General Sans', 'Poppins', sans-serif;
    font-weight: 800;
    font-size: clamp(44px, 6.5vw, 88px);
    line-height: 0.98;
    letter-spacing: -0.025em;
    color: var(--white);
    max-width: 920px;
    margin-bottom: 28px;
  }
  .privacy-hero h1 .accent { color: var(--teal); }
  .privacy-hero .subtitle {
    font-size: clamp(17px, 1.6vw, 20px);
    line-height: 1.55;
    color: var(--gray);
    max-width: 640px;
    margin-bottom: 40px;
  }
  .privacy-hero .meta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 28px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--gray-dim);
    margin-top: 48px;
    padding-top: 24px;
    border-top: 1px dashed var(--line);
  }
  .privacy-hero .meta-row span .k { color: var(--teal); margin-right: 8px; }

  /* ---------- TOC STRIP ---------- */
  .toc-strip {
    position: relative;
    padding: 32px 44px;
    background: var(--navy);
    border-bottom: 1px solid var(--line);
  }
  .toc-inner {
    max-width: 1280px;
    margin: 0 auto;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 20px 26px;
  }
  .toc-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: var(--gray-dim);
  }
  .toc-inner a {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--gray);
    padding: 6px 0;
    border-bottom: 1px solid transparent;
    transition: color 0.2s, border-color 0.2s;
  }
  .toc-inner a:hover {
    color: var(--teal);
    border-bottom-color: var(--teal);
  }

  /* ---------- SHARED SECTION SHELL ---------- */
  .privacy-section {
    position: relative;
    padding: 90px 44px 70px;
    border-bottom: 1px solid var(--line);
  }
  .privacy-section:nth-of-type(even) {
    background:
      radial-gradient(ellipse at 78% 30%, rgba(54, 231, 179, 0.04) 0%, transparent 55%),
      var(--navy-deep);
  }
  .section-inner {
    max-width: 1100px;
    margin: 0 auto;
  }
  .section-divider {
    border-top: 1px dashed var(--line);
    padding-top: 14px;
    display: flex;
    justify-content: space-between;
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.28em;
    color: var(--gray-dim);
    text-transform: uppercase;
    margin-bottom: 40px;
  }
  .section-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 24px;
    margin-bottom: 40px;
  }
  .section-head h2 {
    font-family: 'General Sans', 'Poppins', sans-serif;
    font-weight: 800;
    font-size: clamp(30px, 3.6vw, 48px);
    line-height: 1.02;
    letter-spacing: -0.02em;
    color: var(--white);
    max-width: 780px;
  }
  .section-head h2 .accent { color: var(--teal); }
  .section-head .head-note {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--gray);
    max-width: 280px;
    text-align: right;
  }
  .section-head .head-note .k { color: var(--teal); }

  /* ---------- BODY COPY ---------- */
  .body-copy {
    font-size: 17px;
    line-height: 1.7;
    color: var(--gray);
    max-width: 760px;
  }
  .body-copy + .body-copy { margin-top: 18px; }
  .body-copy strong { color: var(--white); font-weight: 600; }
  .body-copy a {
    color: var(--teal);
    border-bottom: 1px solid rgba(54, 231, 179, 0.3);
    transition: border-color 0.2s;
  }
  .body-copy a:hover { border-bottom-color: var(--teal); }

  /* ---------- DATA LIST ---------- */
  .data-list {
    list-style: none;
    margin-top: 28px;
    max-width: 800px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .data-list li {
    display: grid;
    grid-template-columns: 180px 1fr;
    gap: 24px;
    padding: 18px 0;
    border-bottom: 1px dashed var(--line);
  }
  .data-list li:last-child { border-bottom: none; }
  .data-list .k {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--teal);
    padding-top: 3px;
  }
  .data-list .v {
    font-size: 16px;
    line-height: 1.6;
    color: var(--white);
  }
  .data-list .v .note {
    display: block;
    color: var(--gray);
    font-size: 14px;
    margin-top: 4px;
  }

  /* ---------- BULLETS ---------- */
  .use-list {
    list-style: none;
    margin-top: 22px;
    max-width: 760px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .use-list li {
    display: flex;
    gap: 16px;
    font-size: 16px;
    line-height: 1.55;
    color: var(--white);
  }
  .use-list li::before {
    content: '●';
    color: var(--teal);
    font-size: 10px;
    line-height: 1.7;
    flex-shrink: 0;
  }

  /* ---------- RIGHTS GRID ---------- */
  .rights-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    margin-top: 12px;
  }
  .right-card {
    position: relative;
    padding: 28px 26px;
    background: var(--navy);
    border: 1px solid var(--line);
    border-radius: 4px;
    transition: border-color 0.2s, transform 0.2s;
  }
  .right-card:hover {
    border-color: var(--teal);
    transform: translateY(-2px);
  }
  .right-card .num {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.22em;
    color: var(--teal);
    margin-bottom: 14px;
  }
  .right-card h3 {
    font-family: 'General Sans', 'Poppins', sans-serif;
    font-weight: 700;
    font-size: 20px;
    line-height: 1.2;
    color: var(--white);
    margin-bottom: 10px;
  }
  .right-card p {
    font-size: 14px;
    line-height: 1.55;
    color: var(--gray);
  }

  /* ---------- CALLOUT ---------- */
  .callout {
    margin-top: 32px;
    padding: 28px 28px;
    background: linear-gradient(90deg, rgba(54, 231, 179, 0.06) 0%, rgba(54, 231, 179, 0) 100%);
    border-left: 2px solid var(--teal);
    border-radius: 0 4px 4px 0;
    max-width: 800px;
  }
  .callout .k {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.28em;
    text-transform: uppercase;
    color: var(--teal);
    margin-bottom: 10px;
    display: block;
  }
  .callout p {
    font-size: 15px;
    line-height: 1.6;
    color: var(--white);
  }

  /* ---------- CONTACT BLOCK ---------- */
  .contact-block {
    position: relative;
    padding: 110px 44px 120px;
    background:
      radial-gradient(ellipse at 50% 50%, rgba(54, 231, 179, 0.08) 0%, transparent 55%),
      var(--navy);
    border-bottom: 1px solid var(--line);
    text-align: center;
  }
  .contact-block .eyebrow {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.32em;
    text-transform: uppercase;
    color: var(--teal);
    margin-bottom: 26px;
    display: inline-flex;
    align-items: center;
    gap: 14px;
  }
  .contact-block .eyebrow::before,
  .contact-block .eyebrow::after {
    content: '';
    width: 28px;
    height: 1px;
    background: var(--teal);
    opacity: 0.6;
  }
  .contact-block h2 {
    font-family: 'General Sans', 'Poppins', sans-serif;
    font-weight: 800;
    font-size: clamp(34px, 4.4vw, 56px);
    line-height: 1.04;
    letter-spacing: -0.02em;
    color: var(--white);
    max-width: 780px;
    margin: 0 auto 20px;
  }
  .contact-block h2 .accent { color: var(--teal); }
  .contact-block p {
    font-size: 17px;
    line-height: 1.6;
    color: var(--gray);
    max-width: 560px;
    margin: 0 auto 36px;
  }
  .contact-email {
    display: inline-flex;
    align-items: center;
    gap: 14px;
    padding: 18px 28px;
    background: var(--navy-deep);
    border: 1px solid var(--line-strong);
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 15px;
    font-weight: 500;
    color: var(--white);
    letter-spacing: 0.04em;
    transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
  }
  .contact-email:hover {
    border-color: var(--teal);
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(54, 231, 179, 0.2);
  }
  .contact-email .k {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.28em;
    text-transform: uppercase;
    color: var(--teal);
  }
  .contact-email .sep {
    width: 1px;
    height: 18px;
    background: var(--line-strong);
  }

  /* ---------- FOOTER ---------- */
  .page-footer {
    position: relative;
    padding: 70px 44px 32px;
    background: var(--navy-deep);
  }
  .page-footer::before {
    content: '';
    position: absolute;
    top: 0; left: 50%;
    transform: translateX(-50%);
    width: 48px;
    height: 2px;
    background: var(--teal);
    box-shadow: 0 0 12px rgba(54, 231, 179, 0.6);
  }
  .footer-main {
    max-width: 1280px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: 1.4fr 1fr 1fr 1fr;
    gap: 56px;
    padding-bottom: 48px;
    border-bottom: 1px dashed var(--line);
  }
  .footer-col h4 {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.28em;
    text-transform: uppercase;
    color: var(--gray-dim);
    margin-bottom: 18px;
  }
  .footer-col .wordmark { margin-bottom: 14px; }
  .footer-col p.tag {
    font-size: 14px;
    line-height: 1.55;
    color: var(--gray);
    max-width: 280px;
  }
  .footer-col ul {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .footer-col li a {
    color: var(--gray);
    font-size: 14px;
    transition: color 0.2s;
  }
  .footer-col li a:hover { color: var(--teal); }
  .footer-col li a[aria-current="page"] { color: var(--white); }
  .footer-col .social-row {
    display: flex;
    gap: 14px;
  }
  .footer-col .social-row a {
    width: 34px;
    height: 34px;
    border: 1px solid var(--line);
    border-radius: 3px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--gray);
    transition: color 0.2s, border-color 0.2s;
  }
  .footer-col .social-row a:hover {
    color: var(--teal);
    border-color: var(--teal);
  }
  .footer-col .social-row svg {
    width: 16px;
    height: 16px;
    fill: currentColor;
  }
  .footer-bottom {
    max-width: 1280px;
    margin: 0 auto;
    padding-top: 28px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.22em;
    color: var(--gray-dim);
    text-transform: uppercase;
  }
  .footer-bottom .left span { color: var(--teal); }

  /* ---------- RESPONSIVE ---------- */
  @media (max-width: 1100px) {
    .rights-grid { grid-template-columns: repeat(2, 1fr); }
    .rail-left, .rail-right { display: none; }
  }
  @media (max-width: 900px) {
    .site-nav { padding: 16px 32px; }
    .privacy-hero { padding: 90px 32px 70px; }
    .toc-strip { padding: 28px 32px; }
    .privacy-section { padding: 70px 32px 56px; }
    .contact-block { padding: 90px 32px; }
    .data-list li { grid-template-columns: 1fr; gap: 6px; }
    .footer-main { grid-template-columns: 1fr 1fr; gap: 40px; }
    .footer-main .brand-col { grid-column: 1 / -1; }
    .page-footer { padding: 60px 32px 28px; }
  }
  @media (max-width: 600px) {
    .menu .nav-link { display: none; }
    .menu { gap: 14px; }
    .site-nav { padding: 14px 20px; }
    .privacy-hero { padding: 80px 20px 60px; }
    .toc-strip { padding: 24px 20px; }
    .privacy-section { padding: 60px 20px 48px; }
    .rights-grid { grid-template-columns: 1fr; }
    .contact-block { padding: 80px 20px; }
    .contact-block .eyebrow::before,
    .contact-block .eyebrow::after { width: 22px; }
    .contact-email {
      flex-wrap: wrap;
      justify-content: center;
      font-size: 14px;
    }
    .section-head { flex-direction: column; align-items: flex-start; }
    .section-head .head-note { text-align: left; }
    .page-footer { padding: 48px 20px 24px; }
    .footer-main {
      grid-template-columns: 1fr;
      gap: 32px;
      padding-bottom: 32px;
    }
    .footer-bottom {
      flex-direction: column;
      align-items: flex-start;
      font-size: 9px;
    }
  }

  /* ---------- SCROLL REVEALS ---------- */
  @keyframes reveal-up {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .reveal {
    opacity: 0;
    transform: translateY(16px);
  }
  .reveal.in-view {
    opacity: 1;
    transform: translateY(0);
    animation: reveal-up 0.6s cubic-bezier(0.22, 0.7, 0.2, 1) backwards;
  }
  .reveal-stagger > * {
    opacity: 0;
    transform: translateY(16px);
  }
  .reveal-stagger.in-view > * {
    opacity: 1;
    transform: translateY(0);
    animation: reveal-up 0.55s ease-out backwards;
  }
  .reveal-stagger.in-view > *:nth-child(1) { animation-delay:  40ms; }
  .reveal-stagger.in-view > *:nth-child(2) { animation-delay: 110ms; }
  .reveal-stagger.in-view > *:nth-child(3) { animation-delay: 180ms; }
  .reveal-stagger.in-view > *:nth-child(4) { animation-delay: 250ms; }
  .reveal-stagger.in-view > *:nth-child(5) { animation-delay: 320ms; }
  .reveal-stagger.in-view > *:nth-child(6) { animation-delay: 390ms; }

  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    .reveal, .reveal-stagger > * {
      opacity: 1 !important;
      transform: none !important;
      animation: none !important;
    }
  }
</style>
  <!-- Privacy-friendly analytics by Plausible -->
  <script async src="https://plausible.io/js/pa-R6DrrA_T3Ucr4LAudvptX.js"></script>
  <script>
    window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};
    plausible.init()
  </script>
</head>

<body>

<!-- =========================================================
     TOP NAV
     ========================================================= -->
<header class="site-nav">
  <div class="nav-inner">
    <a class="wordmark" href="https://pulsekegel.com/" aria-label="PulseKegel home">
      <span class="dot" aria-hidden="true"></span>
      PulseKegel
    </a>
    <nav class="menu" aria-label="Primary">
      <a class="nav-link" href="https://pulsekegel.com/">Home</a>
      <a class="nav-link" href="https://pulsekegel.com/blog/">Blog</a>
      <a id="cta-about-nav" class="btn-primary" href="https://apps.apple.com/us/app/pulsekegel/id6758308054" target="_blank" rel="noopener">
        Start Training
        <span class="arrow" aria-hidden="true">→</span>
      </a>
    </nav>
  </div>
</header>

<!-- =========================================================
     HERO
     ========================================================= -->
<section class="privacy-hero" aria-labelledby="about-title">
  <span class="bracket tl" aria-hidden="true"></span>
  <span class="bracket tr" aria-hidden="true"></span>
  <span class="bracket bl" aria-hidden="true"></span>
  <span class="bracket br" aria-hidden="true"></span>

  <span class="rail-left" aria-hidden="true">ABOUT ▸ PULSEKEGEL</span>
  <span class="rail-right" aria-hidden="true">SITE <span class="live">●</span> LIVE · v1.0</span>

  <div class="privacy-hero-inner">
    <div class="eyebrow reveal">About</div>
    <h1 id="about-title" class="reveal">
      About<br />
      <span class="accent">PulseKegel</span>
    </h1>
    <p class="subtitle reveal">
      Private, evidence-based pelvic floor training. Built for the one muscle nobody talks about.
    </p>
  </div>
</section>

<!-- =========================================================
     ABOUT
     ========================================================= -->
<section class="privacy-section" aria-labelledby="about-body-title">
  <div class="section-inner">
    <div class="section-divider reveal">
      <span>01 · The app</span>
      <span>General fitness guidance</span>
    </div>

    <div class="section-head">
      <h2 id="about-body-title" class="reveal">
        General fitness guidance,<br />
        <span class="accent">not medical advice.</span>
      </h2>
    </div>

    <p class="body-copy reveal">
      PulseKegel is an iOS and Android app that guides men and women through daily pelvic floor (Kegel) workouts using a 12-week progressive program, real-time visual cues, and haptic feedback. Workouts take 5–10 minutes a day with no equipment.
    </p>

    <p class="body-copy reveal">
      PulseKegel provides general fitness guidance, not medical advice.
    </p>

    <p class="body-copy reveal">
      Founded by <a href="https://ashley-mason.com/">Ashley Mason</a>.
    </p>

    <p class="body-copy reveal">
      Get the app on the <a href="https://apps.apple.com/us/app/pulsekegel/id6758308054" target="_blank" rel="noopener">App Store</a> or <a href="https://play.google.com/store/apps/details?id=com.pulsekegel.app&pcampaignid=web_share" target="_blank" rel="noopener">Google Play</a>. Read the <a href="https://pulsekegel.com/blog/">blog</a> or the <a href="https://pulsekegel.com/privacy">privacy policy</a>.
    </p>
  </div>
</section>

<!-- =========================================================
     FOOTER
     ========================================================= -->
<footer class="page-footer">
  <div class="footer-main">
    <div class="footer-col brand-col">
      <a class="wordmark" href="https://pulsekegel.com/" aria-label="PulseKegel home">
        <span class="dot" aria-hidden="true"></span>
        PulseKegel
      </a>
      <p class="tag">Private, evidence-based pelvic floor training. Built for the one muscle nobody talks about.</p>
    </div>

    <div class="footer-col">
      <h4>Navigate</h4>
      <ul>
        <li><a href="https://pulsekegel.com/">Home</a></li>
        <li><a href="https://pulsekegel.com/blog/">Blog</a></li>
        <li><a href="https://pulsekegel.com/about" aria-current="page">About</a></li>
        <li><a href="https://pulsekegel.com/privacy">Privacy</a></li>
      </ul>
    </div>

    <div class="footer-col">
      <h4>Get the App</h4>
      <ul>
        <li><a href="https://apps.apple.com/us/app/pulsekegel/id6758308054" target="_blank" rel="noopener">App Store</a></li>
        <li><a href="https://play.google.com/store/apps/details?id=com.pulsekegel.app&pcampaignid=web_share" target="_blank" rel="noopener">Google Play</a></li>
      </ul>
    </div>

    <div class="footer-col">
      <h4>Follow</h4>
      <div class="social-row">
        <a href="https://www.facebook.com/profile.php?id=61570994844642" target="_blank" rel="noopener" aria-label="Facebook">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12A10 10 0 1 0 10.5 21.9v-7H8v-3h2.5V9.3c0-2.5 1.5-3.9 3.7-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.7l-.4 3h-2.3v7A10 10 0 0 0 22 12z"/></svg>
        </a>
        <a href="https://www.instagram.com/pulsekegel/" target="_blank" rel="noopener" aria-label="Instagram">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2 0 1.8.3 2.3.4.6.2 1 .5 1.4.9.4.4.7.9.9 1.4.2.5.4 1.1.4 2.3.1 1.3.1 1.7.1 4.8s0 3.6-.1 4.8c0 1.2-.3 1.8-.4 2.3-.2.6-.5 1-.9 1.4-.4.4-.9.7-1.4.9-.5.2-1.1.4-2.3.4-1.3.1-1.7.1-4.8.1s-3.6 0-4.8-.1c-1.2 0-1.8-.3-2.3-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.9-.9-1.4-.2-.5-.4-1.1-.4-2.3C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c0-1.2.3-1.8.4-2.3.2-.6.5-1 .9-1.4.4-.4.9-.7 1.4-.9.5-.2 1.1-.4 2.3-.4 1.3-.1 1.7-.1 4.8-.1m0-2.2C8.7 0 8.3 0 7 .1c-1.3.1-2.2.3-3 .6-.8.3-1.6.8-2.3 1.5C1 2.9.6 3.7.3 4.5c-.3.8-.5 1.7-.6 3C-.4 8.7-.4 9.1-.4 12.4s0 3.7.1 5c.1 1.3.3 2.2.6 3 .3.8.8 1.6 1.5 2.3.7.7 1.5 1.1 2.3 1.5.8.3 1.7.5 3 .6 1.3.1 1.7.1 5 .1s3.7 0 5-.1c1.3-.1 2.2-.3 3-.6.8-.3 1.6-.8 2.3-1.5.7-.7 1.1-1.5 1.5-2.3.3-.8.5-1.7.6-3 .1-1.3.1-1.7.1-5s0-3.7-.1-5c-.1-1.3-.3-2.2-.6-3-.3-.8-.8-1.6-1.5-2.3C21.1 1 20.3.6 19.5.3c-.8-.3-1.7-.5-3-.6C15.2 0 14.8 0 11.6 0h.4zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.5-11.9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>
        </a>
        <a href="https://www.threads.com/@pulsekegel" target="_blank" rel="noopener" aria-label="Threads">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.6 11.2c-.1 0-.1 0 0 0-.1-2.4-1.5-3.9-3.6-4-.1 0-.2 0-.3 0-1.4 0-2.5.6-3.2 1.6l1.2.8c.5-.7 1.2-1 2-1h.2c.7 0 1.3.2 1.7.6.3.3.5.7.6 1.2-.7-.1-1.5-.2-2.3-.1-2.3.1-3.8 1.4-3.7 3.3 0 1 .5 1.9 1.4 2.4.7.4 1.6.7 2.7.6 1.4-.1 2.4-.6 3.1-1.6.5-.7.8-1.7.9-2.9.6.4 1.1 1 1.3 1.7.5 1.2.5 3.1-1.1 4.7-1.4 1.4-3 2-5.5 2.1-2.7-.1-4.8-1-6.2-2.7-1.3-1.6-2-3.9-2-6.8 0-2.9.7-5.2 2-6.8C6.9 2.5 9 1.6 11.7 1.5c2.7.1 4.9 1 6.3 2.7.7.8 1.2 1.8 1.6 3l1.4-.4c-.4-1.4-1.1-2.6-1.9-3.6C17.3.8 14.7-.3 11.6-.3 8.5-.3 6 .8 4.2 2.9 2.6 4.8 1.8 7.6 1.8 11v.1C1.8 14.5 2.6 17.2 4.2 19.1c1.7 2.1 4.3 3.1 7.4 3.2h.1c2.8 0 4.7-.7 6.3-2.4 2.1-2.1 2.1-4.8 1.3-6.6-.5-1.1-1.3-1.9-2.2-2.4 0 .1.3.1.5.3z"/></svg>
        </a>
        <a href="https://www.tiktok.com/@pulsekegel" target="_blank" rel="noopener" aria-label="TikTok">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.3 6.5a5.9 5.9 0 0 1-3.5-1.1 5.9 5.9 0 0 1-2.4-4.3h-3.6v14a3 3 0 1 1-2.1-2.9V8.5A6.7 6.7 0 1 0 13.5 15V9.3a9.4 9.4 0 0 0 5.8 2z"/></svg>
        </a>
        <a href="https://www.youtube.com/@PulseKegel" target="_blank" rel="noopener" aria-label="YouTube">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7s-.3-2-1.2-2.8c-1.1-1.2-2.4-1.2-3-1.3C16.1 2.8 12 2.8 12 2.8s-4.1 0-6.8.2c-.6 0-1.9.1-3 1.3C1.3 5 1 7 1 7S.7 9.1.7 11.3v2c0 2.2.3 4.3.3 4.3s.3 2 1.2 2.8c1.1 1.2 2.6 1.1 3.3 1.2C7.2 21.8 12 21.8 12 21.8s4.1 0 6.8-.3c.6 0-1.9-.1 3-1.3.9-.8 1.2-2.8 1.2-2.8s.3-2.1.3-4.3v-2C23.3 9.1 23 7 23 7zm-13.4 8.6V8.4l8.1 3.6-8.1 3.6z"/></svg>
        </a>
      </div>
    </div>
  </div>

  <div class="footer-bottom">
    <div class="left">
      <span>●</span> © 2026 PulseKegel. All rights reserved. · Founded by <a href="https://ashley-mason.com/">Ashley Mason</a>
    </div>
    <div class="right">v1.0 · ABOUT</div>
  </div>
</footer>

<script>
  /* One-shot reveals on scroll — same IntersectionObserver pattern
     used on the home page and blog index. */
  (function setupReveals() {
    const targets = document.querySelectorAll('.reveal, .reveal-stagger');
    if (!('IntersectionObserver' in window) || !targets.length) {
      targets.forEach(el => el.classList.add('in-view'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
    targets.forEach(el => io.observe(el));
  })();
</script>

<script>
(function(){var A='https://play.google.com/store/apps/details?id=com.pulsekegel.app&pcampaignid=web_share';if(!/android/i.test(navigator.userAgent))return;var e=document.getElementById('cta-about-nav');if(e)e.href=A;})();
</script>
</body>
</html>
`;

export const appRedirectPageHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Get PulseKegel</title>
<meta name="robots" content="noindex, follow" />
<meta name="description" content="Free to download on iPhone and Android." />
<meta name="theme-color" content="#0B0E26" />

<!-- Open Graph -->
<meta property="og:title" content="Get PulseKegel" />
<meta property="og:description" content="Free to download on iPhone and Android." />
<meta property="og:type" content="website" />
<meta property="og:url" content="https://pulsekegel.com/app" />
<link rel="canonical" href="https://pulsekegel.com/app" />

<!-- Fonts -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />

<style>
  /* =========================================================
     PULSEKEGEL — /app LINK-IN-BIO STORE PAGE
     Brand system shared with the /about page
     ========================================================= */
  :root {
    --navy-deep: #080A20;
    --navy: #0B0E26;
    --navy-soft: #15183A;
    --teal: #36E7B3;
    --teal-dim: #1E8A6B;
    --white: #F6F7FB;
    --gray: #A8ACC4;
    --gray-dim: #6B6F88;
    --line: rgba(255, 255, 255, 0.08);
    --line-strong: rgba(255, 255, 255, 0.14);
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: var(--navy-deep);
    color: var(--white);
    font-family: 'Poppins', system-ui, sans-serif;
    font-size: 16px;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  a { color: inherit; text-decoration: none; }
  ::selection { background: var(--teal); color: var(--navy-deep); }

  .wordmark {
    font-family: 'General Sans', 'Poppins', sans-serif;
    font-weight: 800;
    font-size: 20px;
    letter-spacing: -0.01em;
    color: var(--white);
    display: inline-flex;
    align-items: center;
    gap: 10px;
  }
  .wordmark .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--teal);
    box-shadow: 0 0 12px var(--teal);
  }

  .app-main {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 56px 24px;
  }
  .app-card {
    position: relative;
    width: 100%;
    max-width: 520px;
    padding: 56px 40px;
    background: var(--navy);
    border: 1px solid var(--line);
    border-radius: 6px;
    text-align: center;
  }
  .bracket {
    position: absolute;
    width: 24px;
    height: 24px;
    border-color: var(--teal);
    border-style: solid;
    border-width: 0;
    opacity: 0.65;
    pointer-events: none;
  }
  .bracket.tl { top: 14px; left: 14px; border-top-width: 2px; border-left-width: 2px; }
  .bracket.tr { top: 14px; right: 14px; border-top-width: 2px; border-right-width: 2px; }
  .bracket.bl { bottom: 14px; left: 14px; border-bottom-width: 2px; border-left-width: 2px; }
  .bracket.br { bottom: 14px; right: 14px; border-bottom-width: 2px; border-right-width: 2px; }

  .app-card h1 {
    font-family: 'General Sans', 'Poppins', sans-serif;
    font-weight: 800;
    font-size: clamp(36px, 7vw, 56px);
    line-height: 1.02;
    letter-spacing: -0.025em;
    margin: 28px 0 16px;
  }
  .app-card h1 .accent { color: var(--teal); }
  .app-card .subtitle {
    font-size: 18px;
    color: var(--gray);
    margin-bottom: 36px;
  }

  .store-buttons {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .store-btn {
    display: block;
    padding: 16px 22px;
    border-radius: 4px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    transition: transform 0.2s, box-shadow 0.2s, background 0.2s;
  }
  .store-btn.primary {
    background: var(--teal);
    color: var(--navy-deep);
  }
  .store-btn.secondary {
    background: transparent;
    color: var(--white);
    border: 1px solid var(--line-strong);
  }
  .store-btn:hover, .store-btn:focus-visible {
    transform: translateY(-1px);
    box-shadow: 0 0 18px rgba(54, 231, 179, 0.25);
  }
  .store-btn.secondary:hover, .store-btn.secondary:focus-visible {
    border-color: var(--teal);
    color: var(--teal);
  }

  .app-footer {
    padding: 24px;
    border-top: 1px solid var(--line);
    text-align: center;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--gray-dim);
  }
  .app-footer a { color: var(--gray); }
  .app-footer a:hover { color: var(--teal); }
  .app-footer .sep { margin: 0 12px; color: var(--gray-dim); }

  @media (max-width: 480px) {
    .app-card { padding: 48px 24px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .store-btn { transition: none; }
  }
</style>
  <!-- Privacy-friendly analytics by Plausible -->
  <script async src="https://plausible.io/js/pa-R6DrrA_T3Ucr4LAudvptX.js"></script>
  <script>
    window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};
    plausible.init()
  </script>
  <script>
  /* Link-in-bio: send phones straight to their store, tracking the platform first. */
  (function () {
    var IOS_URL = 'https://apps.apple.com/us/app/pulsekegel/id6758308054?ct=shorts_bio';
    var ANDROID_URL = 'https://play.google.com/store/apps/details?id=com.pulsekegel.app&referrer=utm_source%3Dshorts%26utm_campaign%3Dbio';
    var ua = navigator.userAgent || '';
    var isIOS = /iPhone|iPad|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var isAndroid = /Android/i.test(ua);
    var platform = isIOS ? 'ios' : (isAndroid ? 'android' : null);
    if (!platform) return;
    var dest = platform === 'ios' ? IOS_URL : ANDROID_URL;
    var navigated = false;
    function go() {
      if (navigated) return;
      navigated = true;
      window.location.replace(dest);
    }
    try {
      window.plausible('App Redirect', { props: { platform: platform }, callback: go });
    } catch (e) { /* fall through to the timeout */ }
    setTimeout(go, 800);
  })();
  </script>
</head>

<body>

<main class="app-main">
  <div class="app-card">
    <span class="bracket tl" aria-hidden="true"></span>
    <span class="bracket tr" aria-hidden="true"></span>
    <span class="bracket bl" aria-hidden="true"></span>
    <span class="bracket br" aria-hidden="true"></span>

    <a class="wordmark" href="https://pulsekegel.com/" aria-label="PulseKegel home">
      <span class="dot" aria-hidden="true"></span>
      PulseKegel
    </a>

    <h1>Get <span class="accent">PulseKegel</span></h1>
    <p class="subtitle">Free to download on iPhone and Android.</p>

    <noscript>
      <p class="subtitle">Choose your store below.</p>
    </noscript>

    <div class="store-buttons">
      <a id="badge-ios" class="store-btn primary" href="https://apps.apple.com/us/app/pulsekegel/id6758308054?ct=shorts_bio" rel="noopener">Download on the App Store</a>
      <a id="badge-android" class="store-btn secondary" href="https://play.google.com/store/apps/details?id=com.pulsekegel.app&referrer=utm_source%3Dshorts%26utm_campaign%3Dbio" rel="noopener">Get it on Google Play</a>
    </div>
  </div>
</main>

<footer class="app-footer">
  <a href="https://pulsekegel.com/">Home</a><span class="sep" aria-hidden="true">·</span><a href="/privacy">Privacy</a>
</footer>

<script>
  (function () {
    function track(id, platform) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('click', function () {
        try {
          window.plausible('App Badge Click', { props: { platform: platform } });
        } catch (e) { /* analytics is optional */ }
      });
    }
    track('badge-ios', 'ios');
    track('badge-android', 'android');
  })();
</script>
</body>
</html>
`;
