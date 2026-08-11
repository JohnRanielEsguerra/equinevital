const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("index.html", "utf8");
const shopSource = fs.readFileSync("shop-links.js", "utf8");
const productSource = fs.readFileSync("product-data.js", "utf8");

test("premium partnership section and guide preserve flows and compliance content", () => {
  const section = html.match(/<section id="partner"[\s\S]*?<\/section>/)?.[0] || "";
  assert.match(section, /class="partner-background"/);
  assert.match(section, /href="#contact">Apply to Become a Partner/);
  assert.match(section, /href="\/professional-partner\/">See How Partnership Works/);
  assert.match(section, /href="#contact">Speak With Our Team/);
  assert.match(html, /id="partner-modal"[\s\S]*role="dialog"[\s\S]*aria-modal="true"/);
  assert.equal((html.match(/class="partner-step__number">0[1-6]/g) || []).length, 6);
  for (const text of ["Nine Current Ways to Earn", "Income is not guaranteed", "BV is not cash", "should not be presented as replacing veterinary diagnosis"]) assert.match(html, new RegExp(text));
  for (const name of ["Retail Profit", "Customer Premiums", "Product Introduction Bonus", "Level Earnings Bonus", "Binary Bonus", "Mentor Matching Bonus", "Business Launch Bonus", "Breakthrough Incentive", "Quarterly Leadership Pool"]) assert.match(html, new RegExp(name));
  assert.doesNotMatch(html, /guaranteed (?:recurring|residual|commission|income)|passive income|financial freedom/i);
  const visitorLifeWaveLinks = [...html.matchAll(/href="(https?:\/\/[^\"]*(?:lifewave\.com|sanity\.io)[^\"]*)"/gi)].map((match) => match[1]);
  assert.ok(visitorLifeWaveLinks.length > 0);
  assert.ok(visitorLifeWaveLinks.every((url) => url === "https://lifewave.com/joannawhittaker/store/products"));
});

test("professional partner page uses simple, compliant copy and Joanna's route only", () => {
  const page = fs.readFileSync("professional-partner/index.html", "utf8");
  for (const heading of ["Bring More Value to Your Equine Business", "Why Partner With EquineVital?", "Built for the Equine Community", "You&rsquo;re Not Building Alone", "A Simple Way to Get Started", "Start the Conversation", "Keep Growing", "Useful Resources, Clearly Connected", "How Can a Brand Partner Earn?", "Success Can Look Different for Every Partner", "Could Partnership Be Right for You?", "Build Something Valuable for Your Equine Community"]) assert.ok(page.includes(heading), heading);
  assert.equal((page.match(/class="partner-journey__number">0[1-5]<\/span>/g) || []).length, 5);
  assert.doesNotMatch(page, /awaiting approved content|partner story awaiting|No approved EquineVital partner stories/);
  for (const layout of ["partner-editorial", "partner-audience__grid", "partner-community__grid", "partner-tools__layout", "partner-success__layout"]) assert.match(page, new RegExp(layout));
  assert.match(page, /Know What to Expect/);
  assert.match(page, />Start Your Partnership</);
  assert.match(page, /Income is not guaranteed/i);
  assert.doesNotMatch(page, /financial freedom|passive income|guaranteed monthly income|organisational activity|qualification architecture|monetisation|ecosystem/i);
  const lifeWaveLinks = [...page.matchAll(/href="(https?:\/\/[^\"]*lifewave\.com[^\"]*)"/gi)].map((match) => match[1]);
  assert.ok(lifeWaveLinks.length >= 2);
  assert.ok(lifeWaveLinks.every((url) => url === "https://lifewave.com/joannawhittaker/store/products"));
});

test("sections appear in the required order", () => {
  const ids = ["home","who-we-help","investment","challenges","benefits","products","horses","riders","resources","partner","science","testimonials","faq","final-cta","contact"];
  const positions = ids.map((id) => html.indexOf(`id="${id}"`));
  assert.ok(positions.every((position) => position >= 0));
  assert.deepEqual([...positions].sort((a, b) => a - b), positions);
});

test("early homepage separates positioning, everyday use, featured products and product matching", () => {
  const ids = ["home", "start-here", "products-in-use", "featured-products", "products"];
  const positions = ids.map((id) => html.indexOf(`id="${id}"`));
  assert.ok(positions.every((position) => position >= 0));
  assert.deepEqual([...positions].sort((a, b) => a - b), positions);
  const story = html.match(/<section id="products-in-use"[\s\S]*?<\/section>/)?.[0] || "";
  assert.match(story, /See Wellness in Everyday Life/);
  assert.match(story, /From everyday horse care to riding, training and personal wellness/);
  assert.equal((story.match(/<article class="[^"]*product-use-photo(?:\s|")/g) || []).length, 4);
  for (const label of ["Wellness That Fits Their Routine", "Support That Moves With You", "From Training to Everyday Care", "Simple to Wear\. Easy to Add to Your Day\."]) assert.match(story, new RegExp(label));
  assert.match(story, /Small patches\. Simple routines\./);
  assert.match(story, /AI-generated lifestyle imagery is illustrative/);
  assert.match(story, /href="#products">Explore Products/);
  assert.match(story, /href="#placement">See Placement Guides/);
  assert.equal((story.match(/<picture>/g) || []).length, 4);
  assert.equal((story.match(/loading="lazy"/g) || []).length, 4);
  assert.doesNotMatch(story, /<button|verified-use-method|data-product-details|data-video-id|Photo needed/i);
  const everydayAssets = JSON.parse(fs.readFileSync("data/everyday-use-assets.json", "utf8"));
  assert.equal(everydayAssets.assets.length, 4);
  assert.ok(everydayAssets.assets.every((asset) => asset.aiGenerated && asset.optimized.length === 3 && asset.optimized.every((file) => fs.existsSync(file))));
  const research = JSON.parse(fs.readFileSync("data/product-asset-research.json", "utf8"));
  assert.equal(research.products.length, 12);
  assert.ok(research.products.every((item) => Number.isInteger(item.permissionUnclear) && Array.isArray(item.existingApprovedLocalAssets)));
  const photography = JSON.parse(fs.readFileSync("data/product-photography-needed.json", "utf8"));
  assert.equal(photography.shots.length, 10);
  assert.ok(photography.shots.every((shot) => shot.product && shot.brief && Number.isInteger(shot.priority)));
});

test("knowledge hub uses structured searchable FAQ data and connected actions", () => {
  const faqs = JSON.parse(fs.readFileSync("data/faqs.json", "utf8"));
  assert.equal(faqs.length, 42);
  for (const item of faqs) {
    for (const field of ["id", "question", "answer", "category", "audience", "keywords", "source", "sourceUrl", "lastVerified"]) assert.ok(item[field], `${item.id || "FAQ"}: ${field}`);
    assert.ok(Array.isArray(item.audience));
    assert.ok(Array.isArray(item.keywords));
  }
  const context = {};
  vm.createContext(context);
  vm.runInContext(fs.readFileSync("faq-search.js", "utf8"), context);
  const faqSearch = context.EquineVitalFaqSearch;
  for (const term of ["X39", "IceWave", "placement", "where do I place patches", "horse", "equine", "rider", "buy", "order", "partner", "brand partner", "science", "phototherapy", "returns", "commission", "account", "login"]) {
    assert.ok(faqSearch.search(faqs, term).length > 0, term);
  }
  assert.ok(faqSearch.search(faqs, "placement", "horses").length > 0);
  assert.ok(faqSearch.search(faqs, "partner", "partnership").length > 0);
  assert.match(html, /data-faq-root/);
  assert.match(html, /id="faq-search"/);
  assert.equal((html.match(/data-faq-toggle/g) || []).length, 7);
  assert.doesNotMatch(html, /Loading answers/);
  assert.match(fs.readFileSync("faq-knowledge.js", "utf8"), /root\.addEventListener\("click"/);
  assert.match(html, /EquineVital Knowledge Hub/);
  assert.match(fs.readFileSync("contact-form.js", "utf8"), /URLSearchParams/);
});

test("solution finder is isolated from legacy goal-card grids and remains responsive", () => {
  const script = fs.readFileSync("script.js", "utf8");
  const css = fs.readFileSync("styles.css", "utf8");
  assert.match(html, /class="solution-finder"/);
  assert.match(html, /<p class="eyebrow">Find Your Match<\/p>/);
  assert.match(script, /querySelector\("\.solution-finder"\)/);
  assert.doesNotMatch(script, /querySelector\("\.goal-showcase"\)/);
  for (const goal of ["Comfort", "Recovery", "Energy", "Rest", "Performance Routine", "Everyday Wellness"]) assert.ok(script.includes(`"${goal}"`));
  assert.match(css, /\.solution-finder\{display:grid;grid-template-columns:minmax\(220px,260px\) minmax\(0,1fr\)/);
  assert.match(css, /repeat\(auto-fit,minmax\(min\(230px,100%\),1fr\)\)/);
  assert.match(css, /\.solution-product__image\{[^}]*min-height:190px/);
  assert.match(css, /@media\(max-width:520px\)[^{]*\{\.solution-finder\{gap:1rem\}/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});

test("contact controls have labels and consent", () => {
  for (const id of ["full-name","email","phone","country","role","help","message","consent"]) {
    assert.match(html, new RegExp(`for="${id}"`));
  }
  const contact = html.match(/<section id="contact"[\s\S]*?<\/section>/)?.[0] || "";
  assert.match(contact, /id="equinevital-contact-form"/);
  assert.match(contact, /data-contact-form-link/);
  assert.doesNotMatch(contact, /mailto:|details pending/);
  assert.match(contact, /https:\/\/m\.me\/equinevitalhorsehealth/);
  assert.match(contact, /https:\/\/wa\.me\/639708284526\?text=/);
  assert.match(contact, /https:\/\/www\.facebook\.com\/equinevitalhorsehealth/);
  assert.match(contact, /href="tel:\+639708284526"/);
  assert.match(contact, /id="message-count"[^>]+aria-live="polite"/);
});

test("claims disclaimer is present", () => {
  assert.match(html, /not intended to diagnose, treat, cure or prevent disease/i);
});

test("Why EquineVital presents four accessible value propositions without unsupported claims", () => {
  const section = html.match(/<section id="benefits"[\s\S]*?<\/section>/)?.[0] || "";
  assert.equal((section.match(/class="why-equinevital__card"/g) || []).length, 4);
  assert.equal((section.match(/class="why-equinevital__points"/g) || []).length, 4);
  assert.equal((section.match(/<svg[^>]+aria-hidden="true"/g) || []).length, 4);
  assert.match(section, /Practical, non-invasive wellness products supported by clear guidance/);
  assert.match(section, /appropriate professional advice where needed/);
  assert.doesNotMatch(section, /clinically proven|veterinarian approved|trusted by thousands|guaranteed performance/i);
});

test("trusted experiences are sourced, separated from research, and claim-limited", () => {
  const source = fs.readFileSync("experiences-data.js", "utf8");
  const context = { window: {} };
  vm.runInNewContext(source, context);
  const experiences = context.window.equineExperiences;
  assert.equal(experiences.length, 21);
  assert.equal(experiences[0].name, "Martha Josey");
  assert.equal(experiences[0].featured, true);
  assert.ok(experiences.every((item) => item.sourceUrl.startsWith("https://")));
  assert.ok(experiences.every((item) => item.originalSourceUrl.startsWith("https://")));
  assert.ok(experiences.every((item) => item.summary.split(/\s+/).length >= 35));
  assert.ok(experiences.every((item) => item.summary.split(/\s+/).length <= 75));
  assert.ok(experiences.every((item) => typeof item.credentials === "string"));
  const publicExperiences = experiences.filter((item) => item.verificationStatus !== "EXCLUDED");
  assert.ok(publicExperiences.every((item) => item.imageVerified && item.image?.src));
  assert.ok(publicExperiences.every((item) => !/^https?:/.test(item.image.src)));
  assert.ok(publicExperiences.every((item) => typeof item.image.isPersonSpecific === "boolean"));
  const personSpecific = publicExperiences.filter((item) => item.image.isPersonSpecific);
  assert.equal(personSpecific.length, 1);
  assert.equal(personSpecific[0].id, "roy-cooper");
  assert.match(personSpecific[0].imageUrl, /^assets\/images\/testimonials\/people\/roy-cooper-\d+\.webp$/);
  assert.equal(personSpecific[0].photoIdentityVerified, true);
  assert.equal(personSpecific[0].photoReuseAuthorised, true);
  assert.match(personSpecific[0].imageLicence, /public domain/i);
  assert.ok(publicExperiences.filter((item) => !item.image.isPersonSpecific).every((item) => !/portrait of/i.test(item.image.alt)));
  assert.equal(experiences.filter((item) => item.verificationStatus === "EXCLUDED").length, 3);
  assert.equal(experiences.filter((item) => item.featured && item.verificationStatus !== "EXCLUDED").length, 8);
  assert.doesNotMatch(source, /clinically proven|guaranteed|veterinarian approved|trusted by thousands/i);
  const sciencePosition = html.indexOf('id="science"');
  const experiencesPosition = html.indexOf('id="testimonials"');
  const faqPosition = html.indexOf('id="faq"');
  assert.ok(sciencePosition < experiencesPosition && experiencesPosition < faqPosition);
  assert.match(html, /not scientific evidence or guarantees of similar results/i);
});

test("science and research is one compact, sourced experience", () => {
  const science = html.match(/<section id="science"[\s\S]*?<\/section>/)?.[0] || "";
  assert.doesNotMatch(html, /<section id="research-library"/);
  for (const copy of ["Science &amp; Research","Explore the Science Behind the Products","Phototherapy","Acupressure","Light Science","Explore Research","Search studies","All Studies","Download Research Guide"]) assert.match(science, new RegExp(copy));
  assert.doesNotMatch(science, /Scientific Foundation|Scientific Research Library|Research population|Evidence Strength/);
  assert.doesNotMatch(science, /\bscientifically proven\b|\bclinically proven\b|\bguaranteed\b|\btreats\b|\bcures\b/i);
  const images = [...science.matchAll(/<img\b[^>]+>/g)].map((match) => match[0]);
  assert.equal(images.length, 3);
  for (const image of images) {
    assert.match(image, /\balt="[^"]{15,}"/);
    assert.match(image, /\bwidth="\d+"/);
    assert.match(image, /\bheight="\d+"/);
    assert.match(image, /\bloading="lazy"/);
  }
  assert.match(html, /href="#science" data-nav-section="science">Science and Research/);
});

test("structured research data is sourced and conservatively classified", () => {
  const studies = JSON.parse(fs.readFileSync("data/research-studies.json", "utf8"));
  assert.equal(studies.length, 14);
  for (const study of studies) {
    for (const key of ["id","product","title","authors","studyType","evidenceLevel","population","sourceType","sourceUrl","summary","findings","limitations","keywords"]) assert.ok(study[key], `${study.id || "study"} missing ${key}`);
    assert.ok(["Higher","Moderate","Preliminary"].includes(study.evidenceLevel));
    assert.match(study.sourceUrl, /^(https:\/\/|downloads\/)/);
  }
  const registered = studies.find((study) => study.id === "x39-registered-ghk-trial");
  assert.match(registered.findings, /No published results/);
  assert.ok(studies.some((study) => /no clinically significant effect/i.test(study.findings)));
  assert.ok(studies.some((study) => study.population === "Equine"));
  assert.ok(studies.some((study) => study.population === "Human"));
});

test("research links are secure, protected, and the local guide exists", () => {
  const research = html.match(/<dialog id="research-dialog"[\s\S]*?<\/dialog>/)?.[0] || "";
  const externalLinks = [...research.matchAll(/<a\b[^>]+href="(https:\/\/[^"]+)"[^>]*>/g)];
  assert.ok(externalLinks.length >= 9);
  for (const [tag, url] of externalLinks) {
    assert.match(url, /^https:\/\//);
    assert.match(tag, /target="_blank"/);
    assert.match(tag, /rel="noopener noreferrer"/);
    assert.doesNotMatch(tag, /\bdownload(?:=|\s|>)/);
  }
  assert.match(research, /href="downloads\/equine-phototherapy-research-guide\.html" download/);
  assert.ok(fs.existsSync("downloads/equine-phototherapy-research-guide.html"));
  assert.ok(fs.existsSync("downloads/research-guide.css"));
  assert.ok(fs.existsSync("assets/images/science/horse-leg-examination-barbara-olsen.webp"));
  assert.ok(fs.existsSync("assets/images/science/usda-equine-thermography-calibration.jpg"));
  assert.ok(fs.existsSync("PUBLIC_ASSET_CREDITS.md"));
});

test("all product packaging is local and AcuLife appears throughout the showcase", () => {
  assert.ok((html.match(/src="assets\/products\//g) || []).length >= 12);
  assert.ok((html.match(/src="assets\/products\/aculife\.webp"/g) || []).length >= 2);
  assert.doesNotMatch(html, /<img[^>]+src="https?:\/\//);
});

test("Who We Work With uses ten local photographic cards", () => {
  assert.equal((html.match(/src="assets\/audiences\//g) || []).length, 10);
  assert.equal((html.match(/class="audience-card"/g) || []).length, 10);
});

test("investment collage uses four accessible local photographic cards", () => {
  assert.equal((html.match(/class="investment-card"/g) || []).length, 4);

  const collage = html.match(/<div class="collage"[\s\S]*?<\/div>/)?.[0] || "";
  assert.equal((collage.match(/src="assets\/investment\//g) || []).length, 4);
  assert.equal((collage.match(/loading="lazy"/g) || []).length, 4);
  assert.equal((collage.match(/alt="[^"]+"/g) || []).length, 4);
  assert.equal((collage.match(/width="\d+" height="\d+"/g) || []).length, 4);
});

test("hero carousel has three accessible slides and optimized local images", () => {
  const hero = html.match(/<section id="home"[\s\S]*?<\/section>/)?.[0] || "";
  assert.equal((hero.match(/class="hero-slide(?: is-active)?"/g) || []).length, 3);
  assert.equal((hero.match(/aria-roledescription="slide"/g) || []).length, 3);
  assert.equal((hero.match(/class="hero-carousel__indicator(?: is-active)?"/g) || []).length, 3);
  assert.match(hero, /aria-roledescription="carousel"/);
  assert.doesNotMatch(hero, /data-autoplay/);
  assert.match(hero, /class="hero-persistent-actions"><a href="\/professional-partner\/" class="button button--partner">Be Our Partner<\/a>/);
  assert.equal((hero.match(/class="hero-persistent-actions"/g) || []).length, 1);
  assert.equal((hero.match(/class="hero-slide__actions"/g) || []).length, 3);
  assert.match(fs.readFileSync("script.js", "utf8"), /const HERO_AUTOPLAY_MS = 6000;/);
  assert.match(hero, /aria-label="Previous hero slide"/);
  assert.match(hero, /aria-label="Next hero slide"/);
  assert.match(html, /rel="preload" as="image" href="assets\/hero\/equinevital-editorial-hero\.png"/);
  assert.match(hero, /<img src="assets\/hero\/equinevital-editorial-hero\.png"[^>]+fetchpriority="high"/);
  assert.equal((hero.match(/loading="lazy"/g) || []).length, 2);
  for (const target of ["#start-here", "#placement", "#contact"]) assert.match(hero, new RegExp(`href="${target}"`));
  assert.doesNotMatch(html, /Approved competition imagery required/);
});

test("official EquineVital logo is used consistently in branding and metadata", () => {
  for (const file of ["equinevital-logo-full.png", "equinevital-logo-full.webp", "equinevital-logo-header.png", "equinevital-logo-header.webp", "equinevital-logo-mark.png"]) {
    assert.ok(fs.existsSync(`assets/images/brand/${file}`), file);
  }
  assert.match(html, /class="site-brand__logo"[^>]+equinevital-logo-header\.webp/);
  assert.match(html, /class="footer-brand__logo"[^>]+equinevital-logo-full\.webp/);
  assert.match(html, /property="og:image" content="assets\/images\/brand\/equinevital-logo-full\.png"/);
  assert.match(html, /name="twitter:image" content="assets\/images\/brand\/equinevital-logo-full\.png"/);
  assert.match(html, /"logo": "assets\/images\/brand\/equinevital-logo-full\.png"/);
  assert.doesNotMatch(html, /src="assets\/images\/brand\/equinevital-logo\.jpeg"/);
  assert.doesNotMatch(html, /class="brand-mark"/);
});

test("all shop buttons use the central Joanna Whittaker configuration", () => {
  const shopContext = {};
  vm.createContext(shopContext);
  vm.runInContext(`${shopSource};globalThis.__shopLinks=shopLinks;globalThis.__joanna=JOANNA_LIFEWAVE`, shopContext);
  const configured = shopContext.__shopLinks;
  const required = ["storefront","aculife","icewave","x39","x49","energyEnhancer","aeon","glutathione","carnosine","alavida","sp6Complete","cellergizeMorning","cellergizeEvening"];
  assert.deepEqual([...Object.keys(configured)], required);
  assert.equal(Object.keys(shopContext.__joanna).length, 1);
  assert.equal(configured.aculife, configured.storefront);
  assert.equal(configured.cellergizeMorning, configured.storefront);
  assert.equal(configured.cellergizeEvening, configured.storefront);

  const shopTags = [...html.matchAll(/<a\b[^>]*\bdata-shop-product="([^"]+)"[^>]*>/g)];
  assert.ok(shopTags.length >= 18);
  for (const [, key] of shopTags) assert.ok(configured[key], `missing configuration for ${key}`);
  for (const [tag] of shopTags) {
    assert.match(tag, /href="https:\/\/lifewave\.com\/joannawhittaker\/[^"]+"/);
    assert.match(tag, /target="_blank"/);
    assert.match(tag, /rel="noopener noreferrer"/);
    assert.doesNotMatch(tag, /lifewaveinc|javascript:void|href="#"|href=""/);
  }
});

test("product audiences, rider badges and unified filters are consistent", () => {
  const audiences = Object.fromEntries(
    [...shopSource.matchAll(/^\s*(\w+):\s*"(horses|humans|riders-and-horses)"/gm)]
      .map((match) => [match[1], match[2]])
  );
  assert.deepEqual(audiences, {
    aculife: "horses",
    icewave: "riders-and-horses",
    x39: "humans",
    x49: "humans",
    energyEnhancer: "humans",
    aeon: "humans",
    glutathione: "humans",
    carnosine: "humans",
    alavida: "humans",
    sp6Complete: "humans",
    cellergizeMorning: "humans",
    cellergizeEvening: "humans"
  });

  const script = fs.readFileSync("script.js", "utf8");
  assert.match(script, /FOR RIDERS|publicBadge/);
  assert.match(script, /card\.hidden = !isVisible/);
  assert.match(script, /allowedIds\.has\(card\.dataset\.productId\)/);
  assert.match(script, /button\.setAttribute\("aria-pressed"/);
});

test("all twelve product records feed the reusable details drawer", () => {
  const context = {};
  vm.createContext(context);
  vm.runInContext(`${shopSource};globalThis.__shopLinks=shopLinks`, context);
  vm.runInContext(`${productSource};globalThis.__productDetails=productDetails`, context);
  const products = context.__productDetails;
  const canonicalIds = ["aculife","icewave","x39","x49","energy-enhancer","aeon","glutathione","carnosine","alavida","sp6-complete","cellergize-morning","cellergize-evening"];
  assert.equal(Object.keys(products).length, 12);
  assert.deepEqual(Object.values(products).map((product) => product.id), canonicalIds);
  assert.match(html, /id="product-drawer"[^>]+role="dialog"[^>]+aria-modal="true"/);
  assert.match(html, /id="product-drawer-backdrop"/);

  for (const [key, product] of Object.entries(products)) {
    assert.equal(product.audience, key === "aculife" ? "horses" : key === "icewave" ? "riders-and-horses" : "humans");
    assert.match(product.shopUrl, /^https:\/\/lifewave\.com\/joannawhittaker/);
    assert.ok(product.faqs.length >= 5);
    assert.ok(product.quickFacts.length >= 4);
    assert.ok(product.resources.every(([, url]) => /^https:\/\/(www\.)?lifewave\.com\//.test(url)));
  }

  const script = fs.readFileSync("script.js", "utf8");
  assert.match(script, /productDrawerBackdrop\.addEventListener\("click", closeProductDrawer\)/);
  assert.match(script, /event\.key === "Escape"/);
  assert.match(script, /productDrawerReturnFocus\?\.focus\(\)/);
  assert.match(script, /event\.clientY - drawerTouchStartY > 80/);
});

test("final product matrix stores every supplied point without coordinates", () => {
  const context = {};
  vm.createContext(context);
  vm.runInContext(`${shopSource};${productSource};globalThis.__productDetails=productDetails`, context);
  const products = context.__productDetails;
  const expectedPoints = { aculife:2, icewave:11, x39:2, x49:4, energyEnhancer:3, aeon:3, glutathione:3, carnosine:3, alavida:2, sp6Complete:2, cellergizeMorning:0, cellergizeEvening:0 };
  for (const [key, count] of Object.entries(expectedPoints)) {
    const product = products[key];
    assert.equal(product.placementPoints.length, count);
    for (const point of product.placementPoints) {
      assert.equal(point.markerCoordinateStatus, "awaiting-coordinate-reference");
      assert.equal(point.referenceStatus, "supplied-name");
      assert.ok(point.requiredBodyView);
    }
    assert.equal(product.contact.inquiryType, "Product Guidance");
    assert.match(product.shopUrl, /^https:\/\/lifewave\.com\/joannawhittaker/);
  }
  for (const key of ["cellergizeMorning","cellergizeEvening"]) {
    const guide = products[key].placementArtwork;
    assert.equal(guide.status, "verified");
    assert.ok(guide.views.length);
    assert.ok(guide.views.every((view) => fs.existsSync(view.imageSrc)));
  }
});

test("public drawer renders verified temporary guidance and contact fallback is wired", () => {
  const script = fs.readFileSync("script.js", "utf8");
  assert.match(script, /\["verified", "approved"\]\.includes/);
  assert.match(script, /View Current Official Guidance/);
  assert.match(script, /data-drawer-contact/);
  assert.match(script, /productInterest\.value = product\.name/);
  assert.match(script, /if \(!message\.value\.trim\(\)\)/);
  assert.match(html, /id="product-interest" name="product" type="hidden"/);
  assert.match(html, /id="drawer-navigation-status"[^>]+aria-live="polite"/);
});

test("drawers expose static authorized-artwork states without interactive placement controls", () => {
  const context = {};
  vm.createContext(context);
  vm.runInContext(`${shopSource};${productSource};globalThis.__productDetails=productDetails`, context);
  const products = context.__productDetails;
  const script = fs.readFileSync("script.js", "utf8");
  assert.match(script, /Placement artwork pending approved anatomical reference/);
  assert.match(script, /Exact marker positions are not published until reviewer-approved/);
  assert.match(script, /IceWave for Riders/);
  assert.match(script, /IceWave for Horses/);
  assert.match(script, /View Current Official Guidance/);
  assert.match(script, /data-drawer-contact/);
});

test("all twelve products have local packaging, rider labels, goal coverage and drawer CTAs", () => {
  const context = {};
  vm.createContext(context);
  vm.runInContext(`${shopSource};${productSource};globalThis.__productDetails=productDetails`, context);
  const products = context.__productDetails;
  const script = fs.readFileSync("script.js", "utf8");
  for (const [key, product] of Object.entries(products)) {
    assert.ok(product.image, `${key} missing packaging data`);
    assert.ok(fs.existsSync(product.image[0]), `${key} missing local packaging file`);
    if (product.audience === "humans") assert.equal(product.publicBadge, "FOR RIDERS");
    assert.match(script, new RegExp(`data-product-details="\\$\\{key\\}"|data-product-details="\\$\\{key\\}"`));
    assert.ok(script.includes(`"${key}"`) || script.includes(`'${key}'`), `${key} missing from generated UI`);
  }
  assert.doesNotMatch(productSource + script, /FOR HUMANS|Human Wellness Products|For Humans/);
  for (const goal of ["Comfort","Recovery","Energy","Rest","Performance Routine","Everyday Wellness"]) {
    assert.ok(script.includes(goal), `missing goal ${goal}`);
  }
});

test("For Riders is the single filtered rider catalog", () => {
  const script = fs.readFileSync("script.js", "utf8");
  const allFilter = script.match(/all:\s*\{[\s\S]*?productIds:\s*\[([^\]]+)\]/)?.[1] || "";
  const expectedProducts = ["x39","x49","energy-enhancer","icewave","aeon","glutathione","carnosine","alavida","sp6-complete","cellergize-morning","cellergize-evening"];
  for (const key of expectedProducts) assert.ok(allFilter.includes(`"${key}"`), `missing rider product ${key}`);
  assert.ok(!allFilter.includes('"aculife"'));
  for (const filter of ["All Products","Energy & Endurance","Performance","Recovery & Comfort","Travel & Stress","Healthy Aging","Daily Wellness"]) assert.ok(script.includes(filter));
  assert.match(script, /data-rider-filter/);
  assert.match(script, /renderInteractiveProductCard\(product, product\.drawerKey, "riders"/);
  assert.match(script, /data-product-card data-product-key=/);
  assert.match(script, /rider-filter-status/);
  assert.match(script, /card\.hidden = !isVisible/);
  assert.match(script, /renderInteractiveProductCard\(product, product\.drawerKey, "riders"/);
  assert.match(script, /data-product-details="\$\{productKey\}"/);
  assert.match(script, /No rider products are currently available for this wellness goal/);
  assert.match(script, /View All Products/);
  assert.match(script, /id="rider-filter-title"/);
  assert.match(script, /id="rider-filter-description"/);
  assert.match(script, /id="rider-filter-announcement"[^>]+aria-live="polite"/);
  for (const description of [
    "Explore the complete rider wellness range",
    "For early mornings, long stable days",
    "For active routines focused on training preparation",
    "For post-activity wellness, muscle comfort",
    "For busy travel days, changing routines",
    "For long-term wellness, mobility",
    "For everyday routines beyond riding"
  ]) assert.ok(script.includes(description));
  assert.match(script, /card\.setAttribute\("aria-hidden", String\(!isVisible\)\)/);
  assert.match(script, /element\.setAttribute\("tabindex", "-1"\)/);

  const riderHtml = html.match(/<section id="riders"[\s\S]*?<section id="resources"/)?.[0] || "";
  assert.doesNotMatch(riderHtml, /section-shop-actions|Shop X49|Shop Morning/);
  assert.match(riderHtml, /Supporting riders through training, travel, competition, recovery and everyday wellness routines/);

  const css = fs.readFileSync("drawer-guidance.css", "utf8");
  assert.match(css, /grid-template-columns: repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css, /grid-template-columns: repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(css, /\.rider-product-card\[hidden\]\s*\{\s*display: none !important/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test("Horse Wellness Hub connects products, routines, placement and verified videos", () => {
  const script = fs.readFileSync("script.js", "utf8");
  const css = fs.readFileSync("styles.css", "utf8");
  const horseSection = html.match(/<section id="horses"[\s\S]*?<section id="videos"/)?.[0] || "";

  assert.match(html, /<h2>Horse Wellness Hub<\/h2>/);
  assert.match(html, /Explore EquineVital's horse wellness solutions, routine guidance, placement references and educational resources in one place/);
  assert.match(script, /\["aculife", "icewave"\]/);
  assert.match(script, /\$\{audienceLabel\.toUpperCase\(\)\}<\/span>/);

  for (const routine of ["Before Training", "After Training", "Competition Day", "Travel", "Rest Days", "Routine Wellness"]) assert.match(horseSection, new RegExp(`>${routine}<`));
  assert.equal((horseSection.match(/data-routine="/g) || []).length, 6);
  assert.match(horseSection, /data-routine-detail/);
  assert.match(horseSection, /data-product-details="aculife"/);
  assert.match(script, /data-product-details="\$\{key\}"/);
  assert.match(html, /id="placement"/);
  const placementGuides = JSON.parse(fs.readFileSync("data/placement-guides.json", "utf8"));
  assert.equal(placementGuides.products.length, 10);
  assert.match(script, /data-drawer-target="placement"/);
  assert.match(html, /id="video-guides-title">Helpful Videos/);
  assert.doesNotMatch(horseSection, /Coming Soon/);
  assert.doesNotMatch(horseSection, /href="#"/);
  assert.match(html, /id="video-modal"[^>]+role="dialog"[^>]+aria-modal="true"/);
  assert.match(script, /class VideoModal/);
  assert.match(script, /this\.iframe\.src = ""/);
  const videos = JSON.parse(fs.readFileSync("data/video-guides.json", "utf8"));
  assert.equal(videos.length, 2);
  assert.deepEqual(videos.map(({ videoId }) => videoId), ["447980354", "723111100"]);
  assert.ok(videos.every(({ publicUrl }) => publicUrl.startsWith("https://vimeo.com/")));
  assert.ok(videos.every(({ provider }) => provider === "vimeo"));
  assert.ok(videos.every(({ thumbnail }) => thumbnail.startsWith("assets/videos/")));
  assert.match(html, /https:\/\/www\.youtube\.com\/@LifeWaveHealth/);

  assert.match(script, /data-drawer-section="placement"/);
  assert.match(script, /trigger\.dataset\.drawerTarget === "placement"/);
  assert.match(css, /\.routine-explorer/);
});
