
const PAGE_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n  <meta name=\"description\" content=\"A thoughtful cleaning experience for homes and workplaces.\">\n  <meta name=\"theme-color\" content=\"#103b2d\">\n  <title>Northstar Cleaning Co. | A Cleaner Space</title>\n  <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n  <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>\n  <link href=\"https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap\" rel=\"stylesheet\">\n  <link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n  <header class=\"header\">\n    <a href=\"#home\" class=\"logo\">✦ NORTHSTAR</a>\n    <nav class=\"nav\" id=\"navigation\">\n      <a href=\"#services\">Services</a>\n      <a href=\"#approach\">Our approach</a>\n      <a href=\"#about\">About</a>\n      <a href=\"#contact\">Contact</a>\n    </nav>\n    <a href=\"#contact\" class=\"header-btn\">Request a quote</a>\n    <button class=\"menu-toggle\" id=\"menuToggle\" aria-label=\"Toggle navigation\" aria-expanded=\"false\">☰</button>\n  </header>\n  <main>\n    <section class=\"hero\" id=\"home\">\n      <div class=\"hero-content\">\n        <span class=\"eyebrow\">A FRESH APPROACH TO CLEAN</span>\n        <h1>A cleaner space.<br>A cleaner mind.</h1>\n        <p>Thoughtful, reliable cleaning for homes and workplaces. We take care of the details, so you can focus on what matters.</p>\n        <div class=\"hero-actions\">\n          <a href=\"#contact\" class=\"primary-btn\">Get your free estimate</a>\n          <a href=\"#services\" class=\"secondary-btn\">Explore our services →</a>\n        </div>\n        <div class=\"hero-note\">Residential care · Commercial cleaning · Reliable service</div>\n      </div>\n      <div class=\"hero-image\">\n        <img src=\"https://lirp.cdn-website.com/cc3eda1f/dms3rep/multi/opt/d9680856-5e74-4d81-8bf2-28fb07249c8d-1920w.jpg\" alt=\"Professional cleaning team working in a bright modern space\">\n        <div class=\"image-caption\"><strong>CARE IN EVERY DETAIL</strong><span>A cleaner space starts here.</span></div>\n      </div>\n    </section>\n    <section class=\"trust-strip\">\n      <div><strong>CLEANER SPACES. BETTER DAYS.</strong><p>Considerate people. Thoughtful service. Results you can feel.</p></div>\n      <span>RESIDENTIAL CARE</span><span>COMMERCIAL CLEANING</span><span>ATTENTION TO DETAIL</span>\n    </section>\n    <section class=\"services section\" id=\"services\">\n      <div class=\"section-heading\">\n        <span class=\"eyebrow\">WHAT WE DO</span>\n        <h2>A thoughtful clean,<br>for every kind of space.</h2>\n        <p>Choose the care that fits your space and your standards.</p>\n      </div>\n      <div class=\"service-grid\">\n        <article class=\"service-card\">\n          <img src=\"https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800\" alt=\"Clean and welcoming modern home\">\n          <div class=\"service-card-content\"><h3>Home cleaning</h3><p>Thoughtful cleaning that makes your home feel fresh, comfortable and welcoming.</p><a href=\"#contact\">Explore service →</a></div>\n        </article>\n        <article class=\"service-card\">\n          <img src=\"https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800\" alt=\"Bright and organised office workspace\">\n          <div class=\"service-card-content\"><h3>Office cleaning</h3><p>Clean, organised workspaces designed to help your team feel their best.</p><a href=\"#contact\">Explore service →</a></div>\n        </article>\n        <article class=\"service-card\">\n          <img src=\"https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800\" alt=\"Fresh and clean modern kitchen\">\n          <div class=\"service-card-content\"><h3>Deep cleaning</h3><p>Detailed attention for the spaces that need a little extra care.</p><a href=\"#contact\">Explore service →</a></div>\n        </article>\n      </div>\n      <p class=\"services-note\">Every detail is planned around your space and your priorities.</p>\n    </section>\n    <section class=\"approach section\" id=\"approach\">\n      <div class=\"approach-intro\">\n        <span class=\"eyebrow\">THE NORTHSTAR DIFFERENCE</span>\n        <h2>Reliable by design.<br>Thoughtful by nature.</h2>\n        <p>Great cleaning is more than a checklist. It is thoughtful, consistent care and attention to every little detail.</p>\n      </div>\n      <div class=\"approach-points\">\n        <article><span>01</span><div><h3>Understand your space</h3><p>We listen first, so the service fits your needs.</p></div></article>\n        <article><span>02</span><div><h3>Plan with care</h3><p>A clear service plan built around what matters.</p></div></article>\n        <article><span>03</span><div><h3>Deliver consistently</h3><p>A considered finish, visit after visit.</p></div></article>\n      </div>\n    </section>\n    <section class=\"about section\" id=\"about\">\n      <div class=\"about-image\"><img src=\"https://irp.cdn-website.com/md/dmaiip/ea841189-9d6f-4bbf-8f6a-303db624939c.jpg\" alt=\"Professional team working together\"></div>\n      <div class=\"about-content\">\n        <span class=\"eyebrow\">A LITTLE ABOUT US</span>\n        <h2>A dependable team,<br>with a personal touch.</h2>\n        <p>Northstar Cleaning Co. is a portfolio concept exploring a more thoughtful approach to cleaning. The idea is simple: reliable service, considered details and spaces that feel cared for.</p>\n        <div class=\"about-tags\"><span>THOUGHTFUL SERVICE</span><span>CARE & CONSIDERATION</span><span>CONSISTENT CARE</span></div>\n      </div>\n    </section>\n    <section class=\"contact section\" id=\"contact\">\n      <span class=\"eyebrow\">READY FOR A FRESH START?</span>\n      <h2>Let's make your space<br>feel its best.</h2>\n      <p>Share a few details about your space and the cleaning service you are considering.</p>\n      <form id=\"enquiryForm\" class=\"enquiry-form\">\n        <div class=\"form-row\">\n          <label>Full name\n            <input name=\"name\" type=\"text\" autocomplete=\"name\" maxlength=\"100\" required>\n          </label>\n          <label>Email address\n            <input name=\"email\" type=\"email\" autocomplete=\"email\" maxlength=\"254\" required>\n          </label>\n        </div>\n        <div class=\"form-row\">\n          <label>Phone number <span>(optional)</span>\n            <input name=\"phone\" type=\"tel\" autocomplete=\"tel\" maxlength=\"32\">\n          </label>\n          <label>Service required\n            <select name=\"service\" required>\n              <option value=\"\">Choose a service</option>\n              <option value=\"Home cleaning\">Home cleaning</option>\n              <option value=\"Office cleaning\">Office cleaning</option>\n              <option value=\"Deep cleaning\">Deep cleaning</option>\n              <option value=\"Other\">Other / not sure yet</option>\n            </select>\n          </label>\n        </div>\n        <div class=\"form-row\">\n          <label>Property type <span>(optional)</span>\n            <input name=\"property\" type=\"text\" maxlength=\"120\" placeholder=\"e.g. apartment, house, office\">\n          </label>\n          <label>Preferred date <span>(optional)</span>\n            <input name=\"preferredDate\" type=\"date\">\n          </label>\n        </div>\n        <label>How can we help?\n          <textarea name=\"details\" rows=\"5\" minlength=\"10\" maxlength=\"2000\" required placeholder=\"Tell us a little about the space and the service you need.\"></textarea>\n        </label>\n        <div class=\"form-trap\" aria-hidden=\"true\">\n          <label>Leave this field empty\n            <input name=\"website\" type=\"text\" tabindex=\"-1\" autocomplete=\"off\">\n          </label>\n        </div>\n        <button class=\"primary-btn form-submit\" type=\"submit\">Send enquiry</button>\n        <p id=\"formStatus\" class=\"form-status\" role=\"status\" aria-live=\"polite\"></p>\n      </form>\n      <small>Development preview only. Use fictional test details; this form is not for real cleaning bookings.</small>\n    </section>\n  </main>\n  <footer class=\"footer\">\n    <div class=\"footer-brand\"><a href=\"#home\" class=\"logo\">✦ NORTHSTAR</a><p>A cleaner space. A clearer mind.</p></div>\n    <div class=\"footer-links\"><a href=\"#services\">Services</a><a href=\"#about\">About</a><a href=\"#contact\">Contact</a></div>\n    <p class=\"footer-disclaimer\">PORTFOLIO CONCEPT — NOT A REAL CLEANING BUSINESS</p>\n  </footer>\n  <script src=\"script.js\"></script>\n</body>\n</html>";
const PAGE_CSS = ":root {\n  --forest: #103b2d; --forest-deep: #0b3025; --sage: #dcebe1; --mint: #edf4ee;\n  --lime: #d7e85a; --ink: #18362d; --muted: #718078; --paper: #fbfcf8; --white: #fff;\n}\n* { margin:0; padding:0; box-sizing:border-box; }\nhtml { scroll-behavior:smooth; scroll-padding-top:90px; }\nbody { font-family:\"DM Sans\",Arial,sans-serif; color:var(--ink); background:var(--paper); line-height:1.6; }\na { color:inherit; text-decoration:none; }\nimg { display:block; width:100%; }\n.header { min-height:76px; padding:14px 8%; display:flex; align-items:center; justify-content:space-between; gap:28px; background:#fff; position:sticky; top:0; z-index:100; border-bottom:1px solid #edf0eb; }\n.logo { color:var(--forest); font-size:16px; font-weight:800; letter-spacing:1.2px; white-space:nowrap; }\n.nav { display:flex; align-items:center; gap:30px; font-size:12px; font-weight:600; }\n.nav a { transition:color .2s; }\n.nav a:hover,.footer-links a:hover { color:#86a83b; }\n.header-btn,.primary-btn { display:inline-flex; align-items:center; justify-content:center; border:0; cursor:pointer; background:var(--forest); color:#fff; padding:12px 20px; border-radius:4px; font-size:12px; font-weight:700; transition:background .2s,transform .2s; }\n.header-btn:hover,.primary-btn:hover { background:#245d48; transform:translateY(-1px); }\n.menu-toggle { display:none; border:0; background:none; color:var(--forest); font-size:27px; cursor:pointer; }\n.hero { padding:76px 8% 68px; display:grid; grid-template-columns:1fr 1.05fr; align-items:center; gap:7%; background:#f4f7f1; }\n.eyebrow { display:block; color:#718d4c; font-size:9px; font-weight:800; letter-spacing:1.4px; }\n.hero h1 { color:var(--forest); font-size:clamp(38px,4.3vw,62px); line-height:1.08; letter-spacing:-2.2px; margin:17px 0; }\n.hero-content>p,.approach-intro>p,.about-content>p,.contact>p { max-width:460px; color:var(--muted); font-size:13px; line-height:1.8; }\n.hero-actions { display:flex; align-items:center; flex-wrap:wrap; gap:20px; margin-top:24px; }\n.secondary-btn { font-size:11px; font-weight:700; }\n.hero-note { margin-top:29px; color:#78857c; font-size:9px; }\n.hero-image { position:relative; min-width:0; }\n.hero-image>img { height:350px; object-fit:cover; border-radius:7px; }\n.image-caption { position:absolute; right:16px; bottom:16px; display:flex; flex-direction:column; gap:3px; background:#fff; padding:12px 15px; border-radius:4px; box-shadow:0 5px 20px #102c2018; }\n.image-caption strong { font-size:8px; letter-spacing:1px; }\n.image-caption span { font-size:10px; color:var(--muted); }\n.trust-strip { padding:20px 8%; display:flex; align-items:center; justify-content:space-between; gap:20px; background:#fff; border-bottom:1px solid #edf0eb; }\n.trust-strip>div { max-width:330px; }\n.trust-strip strong { font-size:9px; letter-spacing:.7px; }\n.trust-strip p { color:var(--muted); font-size:10px; }\n.trust-strip>span { color:#77847b; font-size:8px; font-weight:700; letter-spacing:.7px; }\n.section { padding:76px 8%; }\n.services { background:var(--paper); }\n.section-heading { max-width:600px; margin:0 auto 35px; }\n.section-heading h2,.about h2,.contact h2,.approach h2 { color:var(--forest); font-size:clamp(29px,3.2vw,42px); line-height:1.15; letter-spacing:-1.3px; margin:12px 0; }\n.section-heading p { color:var(--muted); font-size:12px; }\n.service-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:20px; }\n.service-card { overflow:hidden; background:#fff; border:1px solid #e9eee8; border-radius:6px; transition:transform .2s,box-shadow .2s; }\n.service-card:hover { transform:translateY(-4px); box-shadow:0 12px 28px #173b2c12; }\n.service-card>img { height:145px; object-fit:cover; }\n.service-card-content { padding:17px 18px 20px; }\n.service-card h3 { color:var(--forest); font-size:15px; margin-bottom:7px; }\n.service-card p { min-height:55px; color:var(--muted); font-size:10px; line-height:1.7; }\n.service-card a { display:inline-block; margin-top:12px; color:#688647; font-size:9px; font-weight:800; }\n.services-note { margin-top:22px; color:#879187; text-align:center; font-size:9px; }\n.approach { display:grid; grid-template-columns:1fr 1fr; align-items:center; gap:10%; background:var(--forest); color:#fff; }\n.approach .eyebrow { color:var(--lime); }\n.approach h2 { color:#fff; }\n.approach-intro>p { color:#c4d5ca; }\n.approach-points { display:grid; gap:0; }\n.approach-points article { display:flex; align-items:flex-start; gap:17px; padding:16px 0; border-bottom:1px solid #ffffff20; }\n.approach-points article:last-child { border-bottom:0; }\n.approach-points article>span { display:grid; place-items:center; flex:0 0 27px; height:27px; border-radius:50%; background:var(--lime); color:var(--forest); font-size:9px; font-weight:800; }\n.approach-points h3 { font-size:13px; margin-bottom:3px; }\n.approach-points p { color:#c4d5ca; font-size:10px; }\n.about { display:grid; grid-template-columns:1fr 1fr; align-items:center; gap:7%; background:#fff; }\n.about-image img { height:285px; object-fit:cover; border-radius:6px; }\n.about-content h2 { font-size:clamp(27px,3vw,38px); }\n.about-content>p { font-size:11px; }\n.about-tags { display:flex; flex-wrap:wrap; gap:8px 14px; margin-top:19px; }\n.about-tags span { color:#6d806f; font-size:8px; font-weight:800; letter-spacing:.5px; }\n.contact { background:#e1eee4; }\n.contact h2 { margin-top:12px; }\n.contact>p { margin-bottom:20px; }\n.enquiry-form { max-width:720px; display:grid; gap:15px; margin-top:24px; }\n.form-row { display:grid; grid-template-columns:1fr 1fr; gap:14px; }\n.enquiry-form label { display:grid; gap:6px; color:var(--forest); font-size:11px; font-weight:700; }\n.enquiry-form label span { color:var(--muted); font-weight:400; }\n.enquiry-form input,.enquiry-form select,.enquiry-form textarea { width:100%; min-width:0; padding:12px; border:1px solid #cbd9ce; border-radius:4px; background:#fff; color:var(--ink); font:inherit; font-size:13px; }\n.enquiry-form input:focus,.enquiry-form select:focus,.enquiry-form textarea:focus { outline:2px solid #789a68; outline-offset:1px; }\n.enquiry-form textarea { resize:vertical; }\n.form-submit { justify-self:start; min-width:150px; }\n.form-status { min-height:22px; color:var(--forest); font-size:12px; }\n.form-status.error { color:#9b2c2c; }\n.form-trap { position:absolute; left:-10000px; width:1px; height:1px; overflow:hidden; }\n.contact small { display:block; margin-top:13px; color:#718078; font-size:9px; }\n.footer { position:relative; display:flex; align-items:flex-start; justify-content:space-between; flex-wrap:wrap; gap:25px; padding:35px 8% 55px; background:var(--forest); color:#fff; }\n.footer .logo { color:#fff; }\n.footer-brand p { color:#c5d5ca; font-size:10px; margin-top:5px; }\n.footer-links { display:flex; gap:22px; color:#e0e9e2; font-size:10px; }\n.footer-disclaimer { position:absolute; left:8%; bottom:17px; color:#b9cbbd; font-size:8px; letter-spacing:.8px; }\n@media(max-width:760px) {\n .header { min-height:66px; padding:12px 6%; }\n .logo { font-size:14px; }\n .header-btn { display:none; }\n .menu-toggle { display:block; }\n .nav { display:none; position:absolute; top:66px; left:0; width:100%; padding:22px 6%; flex-direction:column; align-items:flex-start; gap:17px; background:#fff; box-shadow:0 10px 20px #102c2012; }\n .nav.active { display:flex; }\n .hero { grid-template-columns:1fr; padding:48px 6% 42px; gap:28px; }\n .hero h1 { font-size:42px; }\n .hero-image>img { height:260px; }\n .trust-strip { padding:18px 6%; display:grid; grid-template-columns:1fr 1fr; gap:12px; }\n .trust-strip>div { grid-column:1/-1; }\n .trust-strip>span { font-size:7px; }\n .section { padding:55px 6%; }\n .section-heading { margin-bottom:25px; }\n .service-grid { grid-template-columns:1fr; gap:15px; }\n .service-card { display:grid; grid-template-columns:112px 1fr; }\n .service-card>img { height:100%; min-height:150px; }\n .service-card-content { padding:13px; }\n .service-card p { min-height:0; }\n .approach { grid-template-columns:1fr; gap:20px; }\n .about { grid-template-columns:1fr; gap:23px; }\n .about-image img { height:245px; }\n .contact h2 { font-size:34px; }\n .form-row { grid-template-columns:1fr; }\n .enquiry-form input,.enquiry-form select,.enquiry-form textarea { font-size:16px; }\n .footer { padding:30px 6% 58px; }\n .footer-disclaimer { left:6%; bottom:17px; }\n}\n@media(max-width:380px) {\n .hero h1 { font-size:36px; }\n .hero-actions { align-items:flex-start; flex-direction:column; gap:15px; }\n .service-card { grid-template-columns:95px 1fr; }\n .service-card>img { min-height:165px; }\n .footer-links { width:100%; }\n}";
const PAGE_JS = "const menuToggle = document.getElementById(\"menuToggle\");\nconst navigation = document.getElementById(\"navigation\");\n\nif (menuToggle && navigation) {\n  menuToggle.addEventListener(\"click\", () => {\n    const isOpen = navigation.classList.toggle(\"active\");\n    menuToggle.setAttribute(\"aria-expanded\", String(isOpen));\n    menuToggle.textContent = isOpen ? \"✕\" : \"☰\";\n  });\n\n  navigation.querySelectorAll(\"a\").forEach((link) => {\n    link.addEventListener(\"click\", () => {\n      navigation.classList.remove(\"active\");\n      menuToggle.setAttribute(\"aria-expanded\", \"false\");\n      menuToggle.textContent = \"☰\";\n    });\n  });\n}\n\nconst enquiryForm = document.getElementById(\"enquiryForm\");\nconst formStatus = document.getElementById(\"formStatus\");\n\nif (enquiryForm && formStatus) {\n  enquiryForm.addEventListener(\"submit\", async (event) => {\n    event.preventDefault();\n    if (!enquiryForm.reportValidity()) return;\n\n    const submitButton = enquiryForm.querySelector('button[type=\"submit\"]');\n    const formData = new FormData(enquiryForm);\n    const payload = Object.fromEntries(formData.entries());\n\n    payload.preferredDate = payload.preferredDate || null;\n    submitButton.disabled = true;\n    submitButton.textContent = \"Sending…\";\n    formStatus.classList.remove(\"error\");\n    formStatus.textContent = \"Sending your enquiry…\";\n\n    try {\n      const response = await fetch(\"/api/enquiries\", {\n        method: \"POST\",\n        headers: { \"Content-Type\": \"application/json\" },\n        body: JSON.stringify(payload)\n      });\n      const result = await response.json().catch(() => ({}));\n\n      if (!response.ok) {\n        throw new Error(result.error || \"We could not send your enquiry. Please try again.\");\n      }\n\n      enquiryForm.reset();\n      formStatus.textContent = result.message || \"Thank you. Your enquiry has been received.\";\n    } catch (error) {\n      formStatus.classList.add(\"error\");\n      formStatus.textContent = error.message || \"A connection problem occurred. Please try again.\";\n    } finally {\n      submitButton.disabled = false;\n      submitButton.textContent = \"Send enquiry\";\n    }\n  });\n}\n";
const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function cleanText(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function isValidDate(value) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

async function hashIp(ip) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function handleEnquiry(request, env) {
  const requestId = request.headers.get("CF-Ray") || crypto.randomUUID();
  console.log("enquiry.request_started", {
    requestId,
    method: request.method,
    contentType: request.headers.get("Content-Type") || "missing"
  });

  if (request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) {
    return json({ error: "Request origin not allowed." }, 403);
  }

  if (!(request.headers.get("Content-Type") || "").toLowerCase().includes("application/json")) {
    return json({ error: "Please submit the form using the website." }, 415);
  }

  let rawBody;
  let body;
  try {
    rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 8192) {
      return json({ error: "The submitted form is too large." }, 413);
    }
    body = JSON.parse(rawBody);
  } catch {
    return json({ error: "Please submit a valid form." }, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "Invalid form submission." }, 400);
  }

  if (cleanText(body.website, 200)) {
    console.warn("enquiry.honeypot_triggered", { requestId });
    if (env.APP_ENV === "development") {
      return json({ error: "The hidden anti-spam field was filled. Leave it empty and try again." }, 400);
    }
    return json({ message: "Thank you. Your enquiry has been received." });
  }

  console.log("enquiry.validation_started", { requestId });

  const name = cleanText(body.name, 100);
  const email = cleanText(body.email, 254).toLowerCase();
  const phone = cleanText(body.phone, 32);
  const service = cleanText(body.service, 60);
  const property = cleanText(body.property, 120);
  const preferredDate = cleanText(body.preferredDate, 10);
  const details = cleanText(body.details, 2000);
  const allowedServices = new Set(["Home cleaning", "Office cleaning", "Deep cleaning", "Other"]);

  if (name.length < 2) return json({ error: "Please enter your full name." }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Please enter a valid email address." }, 400);
  if (!allowedServices.has(service)) return json({ error: "Please choose a service." }, 400);
  if (!isValidDate(preferredDate)) return json({ error: "Please choose a valid preferred date." }, 400);
  if (details.length < 10) return json({ error: "Please add a little more detail about the service you need." }, 400);

  if (!env.DB) {
    console.error("enquiry.database_binding_missing", { requestId });
    return json({ error: "The enquiry service is not configured yet. Please try again later." }, 503);
  }

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const ipHash = await hashIp(ip);
  const now = Math.floor(Date.now() / 1000);

  try {
    console.log("enquiry.rate_limit_check_started", { requestId });
    await env.DB.prepare(
      `INSERT INTO submission_rate_limits (ip_hash, window_start, request_count)
       VALUES (?, ?, 1)
       ON CONFLICT(ip_hash) DO UPDATE SET
         window_start = CASE WHEN ? - window_start >= 3600 THEN ? ELSE window_start END,
         request_count = CASE WHEN ? - window_start >= 3600 THEN 1 ELSE request_count + 1 END`
    ).bind(ipHash, now, now, now, now).run();

    const limit = await env.DB.prepare(
      "SELECT request_count FROM submission_rate_limits WHERE ip_hash = ?"
    ).bind(ipHash).first();

    if (!limit || limit.request_count > 5) {
      return json({ error: "Too many attempts. Please wait before sending another enquiry." }, 429);
    }

    console.log("enquiry.database_insert_started", { requestId });
    const insertResult = await env.DB.prepare(
      `INSERT INTO enquiries (name, email, phone, service, property, preferred_date, details)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind(name, email, phone, service, property, preferredDate || null, details).run();

    console.log("enquiry.saved", {
      requestId,
      success: insertResult.success,
      changes: insertResult.meta?.changes ?? null
    });
    return json({ message: "Thank you. Your enquiry has been received." }, 201);
  } catch (error) {
    console.error("enquiry.database_operation_failed", {
      requestId,
      errorName: error?.name || "Error",
      errorMessage: String(error?.message || "Unknown database error").slice(0, 300)
    });
    return json({ error: "We could not save your enquiry just now. Please try again later." }, 500);
  }
}


async function handleRequest(request, env) {
  const url = new URL(request.url);
  if (url.pathname === "/api/enquiries") return handleEnquiry(request, env);
  if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", {status:405});
  const headers = {
    "X-Content-Type-Options":"nosniff",
    "Referrer-Policy":"strict-origin-when-cross-origin",
    "X-Frame-Options":"DENY",
    "Permissions-Policy":"camera=(), microphone=(), geolocation=()"
  };
  if (url.pathname === "/" || url.pathname === "/index.html") return new Response(request.method === "HEAD" ? null : PAGE_HTML,{headers:{...headers,"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}});
  if (url.pathname === "/style.css") return new Response(request.method === "HEAD" ? null : PAGE_CSS,{headers:{...headers,"Content-Type":"text/css; charset=utf-8","Cache-Control":"no-cache"}});
  if (url.pathname === "/script.js") return new Response(request.method === "HEAD" ? null : PAGE_JS,{headers:{...headers,"Content-Type":"text/javascript; charset=utf-8","Cache-Control":"no-cache"}});
  if (url.pathname === "/favicon.ico") return new Response(null,{status:204});
  return new Response("Not found",{status:404,headers});
}
export default { fetch: handleRequest };
