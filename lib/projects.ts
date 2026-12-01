/**
 * All portfolio projects live here. The projects grid and each case-study page
 * (/projects/[slug]) are built from this list, so editing a project here
 * updates both.
 *
 * The order of the array is the order on the site. The first project is the
 * featured card when no filter is selected.
 */

export type ProjectType = "WordPress" | "Fullstack" | "Frontend";

/** What kind of WordPress work it is, so plugins, themes and sites can be filtered apart. */
export type WordPressKind = "Plugin" | "Theme" | "Site";

export type Accent = "orange" | "blue" | "green" | "pink";

/**
 * A screenshot, GIF or short video for the project. Put the files in
 * /public/projects and reference them from the site root:
 *   media: { type: "image", src: "/projects/sabirole.png", alt: "SabiRole intern dashboard" }
 *   media: { type: "video", src: "/projects/sabirole.mp4", poster: "/projects/sabirole.png", alt: "SabiRole walkthrough" }
 * Without media, a generated cover is shown instead.
 */
export type ProjectMedia =
  | { type: "image"; src: string; alt: string }
  | { type: "video"; src: string; alt: string; poster?: string };

export type Project = {
  slug: string;
  title: string;
  /** The first type is the one shown on the card. */
  types: ProjectType[];
  /** Required when `types` includes "WordPress". */
  wordpress?: WordPressKind[];
  year: string;
  /** One or two sentences for the card and the top of the case study. */
  summary: string;
  /** Who it was for, e.g. "Own product" or "Client: …". */
  context: string;
  /** What you personally did. */
  role: string;
  /** Three or four short tags for the card. */
  tags: string[];
  accent: Accent;
  liveUrl?: string;
  repoUrl?: string;
  /** Shown when there is no public repo. */
  codeNote?: string;
  media?: ProjectMedia;
  problem: string;
  built: string[];
  highlights: { title: string; body: string }[];
  stats: { value: string; label: string }[];
  stack: string[];
};

type Filter = {
  /** Used in the address bar: /projects?type=<key>. "" means everything. */
  key: string;
  label: string;
  type?: ProjectType;
  kind?: WordPressKind;
};

/** The main filter row on /projects. */
export const mainFilters: Filter[] = [
  { key: "", label: "All" },
  { key: "wordpress", label: "WordPress", type: "WordPress" },
  { key: "fullstack", label: "Full stack", type: "Fullstack" },
  { key: "frontend", label: "Front-end", type: "Frontend" },
];

/** The second row, shown while a WordPress filter is selected. */
export const wordpressFilters: Filter[] = [
  { key: "wordpress", label: "All WordPress", type: "WordPress" },
  { key: "wordpress-plugins", label: "Plugins", type: "WordPress", kind: "Plugin" },
  { key: "wordpress-themes", label: "Themes", type: "WordPress", kind: "Theme" },
  { key: "wordpress-sites", label: "Websites", type: "WordPress", kind: "Site" },
];

const allFilters = [...mainFilters, ...wordpressFilters];

export function isFilterKey(key: string) {
  return allFilters.some((filter) => filter.key === key);
}

export function filterProjects(key: string) {
  const filter = allFilters.find((item) => item.key === key);
  if (!filter?.type) return projects;

  return projects.filter(
    (project) =>
      project.types.includes(filter.type!) &&
      (!filter.kind || project.wordpress?.includes(filter.kind)),
  );
}

const typeNames: Record<ProjectType, string> = {
  WordPress: "WordPress",
  Fullstack: "Full stack",
  Frontend: "Front-end",
};

/** e.g. ["WordPress theme + site", "Front-end"], for card and page labels. */
export function projectLabels(project: Project) {
  return project.types.map((type) =>
    type === "WordPress" && project.wordpress?.length
      ? `WordPress ${project.wordpress.map((kind) => kind.toLowerCase()).join(" + ")}`
      : typeNames[type],
  );
}

const privateCode =
  "The code is private. I'm happy to walk through it on a call.";

export const projects: Project[] = [
  {
    slug: "ai-website-doctor",
    title: "AI Website Doctor",
    types: ["Fullstack", "WordPress"],
    wordpress: ["Plugin"],
    year: "2026",
    summary:
      "A control panel that watches WordPress sites from the outside and the inside, explains what is wrong, and applies only approved, reversible fixes through its own plugin.",
    context: "Own product",
    role: "Product design, full-stack app and WordPress plugin",
    tags: ["Next.js", "PHP plugin", "Postgres", "Claude API"],
    accent: "orange",
    repoUrl: "https://github.com/thomasvictosin/websitedoctor",
    problem:
      "Agencies that look after many WordPress sites usually hear about hacks, broken layouts and expiring domains from their clients. Fixing things means FTP, shell access and guesswork, and an AI that just \"fixes it\" on a live site is a risk nobody should accept.",
    built: [
      "A Next.js and Postgres dashboard that scales to many sites, with tabs for issues, repairs, cleanup, protection, performance, renewals, backups and history.",
      "Outside checks: a probe that compares what visitors, Googlebot and search visitors are served (catching cloaked SEO spam), Playwright and axe-core browser checks at desktop, tablet and phone widths, Core Web Vitals, SSL and domain expiry, and Wordfence vulnerability matching.",
      "A dependency-free WordPress plugin that runs core and plugin integrity scans and malware checks, hardens the site, and applies approved fixes with automatic rollback.",
      "AI diagnosis with Claude that can only choose from evidence-backed issues and allowlisted repairs, with a local model and plain rules as fallbacks.",
      "A remote MCP server with 33 tools, so the whole service can be driven from an AI assistant.",
    ],
    highlights: [
      {
        title: "A signed, replay-proof plugin protocol",
        body: "Sites pair with a one-time code that is only stored as a hash. Every request is HMAC-SHA256 signed over the method, path, timestamp, nonce and body hash, expires after five minutes and can only be used once. The plugin calls out; the only way in is a wake-up ping that carries no data.",
      },
      {
        title: "Every fix can be undone",
        body: "Before changing anything, the plugin saves an undo record of the exact value it is about to replace, and refuses to make the change if it can't. Rollback only runs if nothing else has edited the file since. A shutdown guard puts things back if PHP dies halfway through a fix.",
      },
      {
        title: "Safe when two things happen at once",
        body: "Approvals and repairs are serialised per site with Postgres advisory locks. Database tests race one-time approvals against each other and inject a failure mid-transaction to prove the whole batch rolls back.",
      },
      {
        title: "Tested against broken WordPress, not mocks",
        body: "A Docker test stack runs real WordPress, MariaDB and WP-CLI with deliberately broken plugins to test conflicts, rollback and tenant isolation. The plugin's CI runs on PHP 7.2, 7.4, 8.0, 8.2 and 8.4.",
      },
    ],
    stats: [
      { value: "67", label: "API routes" },
      { value: "39", label: "Data models" },
      { value: "33", label: "MCP tools" },
      { value: "170+", label: "Automated tests" },
    ],
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Prisma",
      "PostgreSQL",
      "PHP",
      "WordPress plugin API",
      "Playwright",
      "axe-core",
      "Claude API",
      "MCP",
      "Docker",
      "GitHub Actions",
      "Vercel",
    ],
  },
  {
    slug: "sabirole",
    title: "SabiRole",
    types: ["Fullstack", "Frontend"],
    year: "2026",
    summary:
      "A virtual-internship and learning platform for Africa's next generation, with AI-graded tasks, in-browser coding labs, mentor chat and certificates anyone can verify.",
    context: "Ed-tech platform, formerly Grouh Academy",
    role: "Architecture, database, front end and integrations",
    tags: ["Next.js", "Prisma", "Supabase", "Paystack"],
    accent: "green",
    liveUrl: "https://sabirole.com",
    codeNote: privateCode,
    media: {
      type: "image",
      src: "/projects/sabirole.png",
      alt: "SabiRole home page: Get work experience with our virtual internship",
    },
    problem:
      "Young people are told to get experience before anyone will give them experience. SabiRole gives them structured, graded work across nine tracks, from front-end and WordPress to digital marketing and cybersecurity, with mentors and a certificate an employer can check.",
    built: [
      "The full internship journey: application, assessment, Paystack payment, onboarding, cohorts, levels and graded tasks.",
      "Separate workspaces for students, interns, mentors, instructors, admins and support staff, with role and permission checks on every route.",
      "Practice labs for web, React, backend, WordPress, ads, social and automation work. The backend lab runs an intern's Express code in QuickJS (WebAssembly) and their SQL in sql.js, inside a worker that can be stopped if it hangs.",
      "\"Office Life\", a four-day simulated job at a fictional Lagos agency. It uses the browser's own speech features so it costs nothing to run, and only the finished work is sent for AI grading.",
      "AI grading with Claude and fallback providers, AI video mock interviews, realtime mentor and group chat, PDF certificates with a public verification page, and admin tools for follow-ups, payment reconciliation and reports.",
    ],
    highlights: [
      {
        title: "Access control in layers",
        body: "The request proxy enforces sign-in and two-factor authentication before a page loads. Roles and permissions are loaded once per request, and every admin API route starts with its own guard, so one missed check doesn't open the door.",
      },
      {
        title: "Cutting auth traffic at the source",
        body: "Session tokens are verified locally against Supabase's public key instead of calling Supabase Auth on every request. Those calls had been more than 90% of the project's Supabase log volume. Admin sessions are still checked live.",
      },
      {
        title: "Secure by default",
        body: "A strict Content Security Policy and HSTS, payment webhooks verified with HMAC-SHA512 and a constant-time comparison, realtime channel names that can't be guessed, and short-lived signed links for private videos.",
      },
      {
        title: "Built to be found and installed",
        body: "Page metadata, structured data and a generated sitemap for search, plus an installable app limited to the logged-in area so the marketing pages stay light.",
      },
    ],
    stats: [
      { value: "190+", label: "Pages" },
      { value: "170+", label: "API routes" },
      { value: "100+", label: "Data models" },
      { value: "6", label: "User roles" },
    ],
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS 4",
      "Prisma",
      "PostgreSQL",
      "Supabase Auth & Realtime",
      "Paystack",
      "Resend",
      "Cloudflare R2",
      "Claude API",
      "WebAssembly",
      "Vercel",
    ],
  },
  {
    slug: "arctekton",
    title: "Arctekton",
    types: ["WordPress", "Frontend"],
    wordpress: ["Theme", "Site"],
    year: "2026",
    summary:
      "A custom WordPress theme and plugin for a Nigerian design-build firm, with a restyled WooCommerce shop and an on-page editor that lets staff change the live site without opening wp-admin.",
    context: "Client: Arctekton Global Integrated",
    role: "Custom theme, companion plugin, WooCommerce and migration",
    tags: ["Custom theme", "WooCommerce", "Elementor widgets", "PHP"],
    accent: "blue",
    liveUrl: "https://arctekton.com",
    codeNote: privateCode,
    media: {
      type: "image",
      src: "/projects/arctekton.png",
      alt: "Arctekton home page in dark blueprint mode: We Design, We Build, You Grow",
    },
    problem:
      "Arctekton's site ran on an off-the-shelf theme held together with add-on plugins. It looked like many other sites, was awkward for staff to update, and the shop, which sells furniture, lighting and building materials, didn't feel like part of the brand. They needed a new look without re-entering their content.",
    built: [
      "A classic PHP theme with a dark \"blueprint\" mode and a light \"whiteprint\" mode, self-hosted fonts and no jQuery.",
      "A companion plugin with 22 custom Elementor widgets, Portfolio and Service post types, and a contact form protected by a honeypot, a minimum fill-in time and rate limiting.",
      "A WooCommerce restyle done almost entirely through hooks (only two templates overridden), with a filter drawer, product badges, an AJAX cart drawer and restyled cart, checkout and account pages.",
      "Quick Edit: logged-in editors click text, images, prices or galleries on the live page and save them in place.",
      "A migration tool that rebuilt 12 pages from JSON layouts while keeping their IDs and URLs, backed up the old layouts with one-click restore, and imported 325 portfolio images in batches.",
    ],
    highlights: [
      {
        title: "The browser only proposes",
        body: "Quick Edit never trusts the page. Every save is permission-checked and sanitised on the server for its target type, with an HTML allowlist for text, URL cleaning for links and the right capability for posts or theme settings.",
      },
      {
        title: "Undo for every change",
        body: "A custom edit-log table records who changed what, when, and the before and after values. Staff can undo a single change or a whole batch, and undo warns them if the item has been edited again since. Changes made in wp-admin are logged too.",
      },
      {
        title: "Fast by taking things away",
        body: "Block editor CSS is removed on Elementor pages, WooCommerce's stylesheet is replaced rather than overridden, above-the-fold fonts are preloaded, scripts are deferred, and the colour mode is set before the first paint so there is no flash.",
      },
      {
        title: "Motion that stays accessible",
        body: "Reveal, parallax, magnetic and tilt effects are switched on with data attributes, with View Transitions between pages and colour modes. All of it respects reduced-motion settings, alongside a skip link, visible focus and keyboard-friendly tabs.",
      },
    ],
    stats: [
      { value: "22", label: "Custom widgets" },
      { value: "12", label: "Pages migrated" },
      { value: "325", label: "Images imported" },
      { value: "2", label: "Woo templates overridden" },
    ],
    stack: [
      "WordPress",
      "PHP",
      "WooCommerce",
      "Elementor widget API",
      "WP REST API",
      "Abilities API",
      "Vanilla JavaScript",
      "CSS",
      "View Transitions",
    ],
  },
  {
    slug: "monitor",
    title: "Monitor",
    types: ["Fullstack", "WordPress"],
    wordpress: ["Plugin"],
    year: "2026",
    summary:
      "An internal dashboard that tracks every client website a web agency looks after (renewals, uptime, SSL, performance, incidents and WordPress security), plus a read-only connector plugin.",
    context: "Internal tool at Raven & Macaw",
    role: "Full-stack app and WordPress connector plugin",
    tags: ["Next.js", "Supabase", "PHP plugin", "Security"],
    accent: "pink",
    repoUrl: "https://github.com/tosin-rm/monitor-connector-plugin",
    codeNote:
      "The dashboard is a private company tool. The connector plugin's code is public.",
    problem:
      "An agency running dozens of client sites can't afford a lapsed domain, an expired SSL certificate or a vulnerable plugin nobody noticed. That information was spread across registrars, hosts and inboxes.",
    built: [
      "An inventory of clients, websites and assets with renewal history, a renewals calendar and an incident timeline.",
      "Expiry reminders sent through a retrying notification queue by email and Telegram.",
      "A background worker for uptime, SSL checks and PageSpeed with real-user Core Web Vitals, plus domain expiry lookups.",
      "Monthly maintenance reports as a print page and a PDF, made with a PDF generator written from scratch, then emailed to the client.",
      "Team roles (owner, admin, member), invitations and approval-based sign-up.",
      "Monitor Connector, a WordPress plugin that reports plugin versions and updates, checks core and plugin files against WordPress.org checksums, and scans for common backdoor patterns, without ever sending file contents.",
    ],
    highlights: [
      {
        title: "A connector you can trust on client sites",
        body: "Pairing codes are single-use and stored as hashes, and shared secrets are encrypted at rest. Every report is HMAC-signed and checked in constant time, expires after five minutes, can't be replayed, is rate-limited per site, size-capped and schema-validated.",
      },
      {
        title: "Hardened against server-side request forgery",
        body: "Any URL a user adds is only fetched over standard web ports, every DNS answer is validated, the connection is pinned to the checked address and every redirect is checked again.",
      },
      {
        title: "Multi-tenancy enforced by the database",
        body: "All 25 tables use Postgres row-level security, and background jobs claim work with row locks and leases so two workers never send the same reminder.",
      },
      {
        title: "Never shows \"unknown\" as \"safe\"",
        body: "If a check can't run, the plugin says why instead of reporting a clean result. The vulnerability feed is marked stale after two hours, and plugins it doesn't cover are listed separately.",
      },
    ],
    stats: [
      { value: "25", label: "Tables with row-level security" },
      { value: "37", label: "Server actions" },
      { value: "70+", label: "Tests" },
      { value: "PHP 7.4+", label: "Connector support" },
    ],
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS 4",
      "Supabase",
      "PostgreSQL",
      "Resend",
      "Telegram Bot API",
      "Vitest",
      "GitHub Actions",
      "PHP",
      "WordPress plugin API",
    ],
  },
  {
    slug: "pms-booking-plugin",
    title: "PMS Booking Plugin",
    types: ["WordPress"],
    wordpress: ["Plugin"],
    year: "2026",
    summary:
      "A WordPress booking plugin that shows live availability from an optician's practice-management system and books appointments straight into it, so staff never re-type a booking.",
    context: "Client project at Raven & Macaw",
    role: "Built and maintain the plugin, from first version to today",
    tags: ["Plugin", "External API", "PHP", "jQuery"],
    accent: "blue",
    codeNote: privateCode,
    problem:
      "The practice's diary lives in its practice-management system, and patients needed to book online without staff copying appointments across by hand. Bookings had to respect the real diary, so the website could never offer a slot that was already taken.",
    built: [
      "A booking shortcode that drops into any page or Elementor layout.",
      "An availability calendar that loads a whole month of free days from the practice system and refreshes when the visitor changes month, then shows the open time slots for the chosen day.",
      "A services list loaded live from the practice system.",
      "UK postcode address lookup with a manual-address fallback and screen-reader status messages.",
      "An admin settings page for the practice system's address and API keys, protected by a nonce and an administrator check.",
    ],
    highlights: [
      {
        title: "The browser never sees the keys",
        body: "Early versions called the practice system from the visitor's browser. I moved every call behind a server-side WordPress proxy, so the API address and keys stay in the database and visitors only ever talk to WordPress.",
      },
      {
        title: "Only clean data reaches the practice system",
        body: "Before a booking is forwarded, the server keeps only the booking fields, drops anything else the browser sent, sanitises every value and checks the email address.",
      },
      {
        title: "A form that doesn't freeze",
        body: "Earlier versions used blocking requests and looked up addresses on every keystroke. The rebuild loads availability a month at a time in the background and only looks up an address when the visitor asks for it.",
      },
    ],
    stats: [
      { value: "5", label: "Server-side endpoints" },
      { value: "2", label: "External APIs" },
      { value: "0", label: "Keys in the page" },
    ],
    stack: [
      "WordPress",
      "PHP",
      "admin-ajax",
      "WordPress HTTP API",
      "jQuery UI",
      "External REST API",
    ],
  },
  {
    slug: "grouh",
    title: "Grouh",
    types: ["WordPress", "Frontend"],
    wordpress: ["Theme", "Site"],
    year: "2026",
    summary:
      "A custom WordPress theme for a digital marketing agency, with a click-to-edit front-end editor, full change history with undo, built-in translations and a canvas hero, all without a page builder.",
    context: "Client: Grouh, digital marketing agency",
    role: "Custom theme, companion plugin, front-end editor and deploys",
    tags: ["Custom theme", "REST API", "Inline editor", "Canvas"],
    accent: "green",
    liveUrl: "https://grouhmarketing.com",
    codeNote: privateCode,
    media: {
      type: "image",
      src: "/projects/grouh.png",
      alt: "Grouh home page: Reach Paying Customers",
    },
    problem:
      "The first version of Grouh's site was built on a page builder. The team wanted something lighter and safer: change copy, links and images straight on the page, in more than one language, without any risk of breaking the layout.",
    built: [
      "A classic PHP theme with 10 page templates (one template drives all six service pages), light and dark modes and WebP images.",
      "A companion plugin with its own content and history tables, a REST API, contact and newsletter forms with CSV export, and WP-CLI commands for setup, history and restore.",
      "A click-to-edit editor for admins: edit text in place (Enter saves, Esc cancels), with a side panel for every language, links, images from the media library and list items that can be reordered, duplicated or removed.",
      "Translations with a fallback chain: the chosen language, then the default language, then the built-in text.",
      "A canvas \"orbit\" hero animation with real motion blur, which admins can tune with sliders in the editor.",
    ],
    highlights: [
      {
        title: "Pages that can't be left empty",
        body: "Every editable element has a key and a default in the template, so pages render fully with an empty database, and the theme still works if the plugin is switched off.",
      },
      {
        title: "Every edit can be undone",
        body: "Each save logs the old and new values and shows an Undo button. Restores are logged too, so a restore can itself be undone, and there is a history for each element as well as a site-wide log.",
      },
      {
        title: "A locked-down editing API",
        body: "Every REST route is permission-checked and nonce-protected, and each field type has its own sanitiser: allowed URL schemes for links, an allowlist for CSS classes and shape checks for lists.",
      },
      {
        title: "Deploys that roll themselves back",
        body: "The deploy script backs up the live theme, swaps folders in one step, checks seven live pages and puts the old version back automatically if any of them fail.",
      },
    ],
    stats: [
      { value: "10", label: "Page templates" },
      { value: "6", label: "REST endpoints" },
      { value: "7", label: "Pages checked per deploy" },
      { value: "0", label: "Page builders" },
    ],
    stack: [
      "WordPress",
      "PHP",
      "WP REST API",
      "WP-CLI",
      "Custom database tables",
      "Vanilla JavaScript",
      "Canvas API",
      "Sass",
      "esbuild",
      "WordPress Playground",
    ],
  },
  {
    slug: "aku-optics",
    title: "Aku Optics",
    types: ["Frontend"],
    year: "2026",
    summary:
      "The marketing site for AI-native practice-management software for independent UK opticians, with an animated hero drawn in code and an SEO system that builds every page's metadata from one list.",
    context: "Optical practice-management software, UK",
    role: "Front-end build, design system, animation and SEO architecture",
    tags: ["Next.js", "Canvas", "SEO", "Accessibility"],
    accent: "orange",
    liveUrl: "https://akuoptics.co.uk",
    codeNote: privateCode,
    problem:
      "Opticians choosing new software compare a lot of vendors. The site had to explain a broad product (diary, clinical records, dispensing, recalls and an AI front desk), rank for comparison searches and still feel calm and quick.",
    built: [
      "24 page types, including feature pages, pricing, a switching guide, eight competitor comparison pages, guides and a blog.",
      "An interactive practice audit that estimates the revenue a practice is missing.",
      "A lead form endpoint with input validation.",
      "A two-theme design system with shared tokens and building blocks.",
    ],
    highlights: [
      {
        title: "One source of truth for SEO",
        body: "A single page list generates titles, descriptions, breadcrumbs, the HTML sitemap and sitemap.xml. Comparison, guide and blog pages are generated at build time from content files, with structured data for articles and FAQs.",
      },
      {
        title: "A hero film drawn in code",
        body: "A 1,400-line canvas animation, drawn as a function of time so it can pause and resume without drifting. It loads after the page, pauses when off-screen or in a background tab, uses fewer particles on slower devices and becomes a still image on phones.",
      },
      {
        title: "Motion that respects people",
        body: "A site-wide \"Pause motion\" control, full reduced-motion support, a screen-reader description of the hero, a skip link and no flash of the wrong theme on load.",
      },
    ],
    stats: [
      { value: "24", label: "Page types" },
      { value: "8", label: "Comparison pages" },
      { value: "0", label: "Animation libraries" },
    ],
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS 4",
      "Canvas API",
      "JSON-LD",
    ],
  },
  {
    slug: "grouh-management",
    title: "Grouh Management",
    types: ["Fullstack"],
    year: "2026",
    summary:
      "An internal operations app for a growing team: org chart, roles, tasks, KPIs, a time clock, a sales CRM that reads leads from WhatsApp screenshots, and a content calendar.",
    context: "Internal tool for Grouh",
    role: "Full-stack build",
    tags: ["Next.js", "Prisma", "Supabase", "Claude API"],
    accent: "green",
    codeNote: privateCode,
    problem:
      "Staff, tasks, sales leads and content plans lived in different chats and spreadsheets. Managers had no single view of who does what, how targets were tracking or which leads needed a follow-up.",
    built: [
      "An org chart built from a role hierarchy, where each role is marked as human or human + AI.",
      "Staff, task and KPI management, with KPI report forms.",
      "Clock-in and clock-out time tracking.",
      "A sales CRM with leads, interaction history and screenshot uploads.",
      "A monthly content calendar with planned slots.",
    ],
    highlights: [
      {
        title: "Leads straight from a screenshot",
        body: "Staff upload a WhatsApp chat screenshot and Claude returns the lead's name, phone number, a summary, their interest level and the next action as structured data, ready to save.",
      },
      {
        title: "An org chart with AI teammates",
        body: "Roles reference each other to form the hierarchy, and each one is flagged as human or human + AI, so the structure shows where AI does part of a job.",
      },
      {
        title: "Sessions handled in Next.js 16's proxy",
        body: "The new request proxy refreshes Supabase session cookies on every request and sends signed-out and signed-in visitors to the right place before a page renders.",
      },
    ],
    stats: [
      { value: "12", label: "Data models" },
      { value: "14", label: "Pages" },
      { value: "12", label: "API routes" },
    ],
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS 4",
      "Prisma",
      "PostgreSQL",
      "Supabase Auth",
      "Claude API",
    ],
  },
  {
    slug: "raven-and-macaw",
    title: "Raven & Macaw",
    types: ["Frontend"],
    year: "2026",
    summary:
      "The website for a digital marketing, branding and web development agency, with a cinematic video hero, an animated headline, case studies and an enquiry form that qualifies leads.",
    context: "Raven & Macaw, digital agency, Abuja",
    role: "Front-end design and build",
    tags: ["Next.js", "Video hero", "Animation", "Lead capture"],
    accent: "pink",
    liveUrl: "https://ravenandmacaw.com",
    codeNote: privateCode,
    media: {
      type: "image",
      src: "/projects/raven-and-macaw.png",
      alt: "Raven & Macaw home page: Digital Excellence Delivered",
    },
    problem:
      "An agency that sells websites is judged by its own. Raven & Macaw needed a site that felt premium from the first second and turned visitors into enquiries the team could act on.",
    built: [
      "A full-screen video hero with a rotating animated headline and a loading sequence.",
      "Service pages for web development (including e-commerce), branding and marketing, plus a free growth audit offer.",
      "A services carousel, a case-study grid, an FAQ and a blog.",
      "A contact page with a \"book a call\" option, an embedded map and an enquiry form that asks for company, service and budget.",
    ],
    highlights: [
      {
        title: "A first impression that sells",
        body: "The loading sequence, looping video and animated headline set the tone before a visitor scrolls, which matters for an agency whose own site is its strongest pitch.",
      },
      {
        title: "Enquiries the team can act on",
        body: "The form asks for the service and budget up front, so the team can prioritise and reply with the right offer instead of starting every conversation from zero.",
      },
      {
        title: "Light on the network",
        body: "Images are served through Next.js image optimisation at the right size for each screen, with Cloudflare in front of the site.",
      },
    ],
    stats: [],
    stack: ["Next.js", "React", "Next.js Image", "Cloudflare"],
  },
  {
    slug: "databliz",
    title: "Databliz",
    types: ["Frontend"],
    year: "2026",
    summary:
      "The website for a process intelligence consultancy, with an animated orbit hero, scroll-reveal sections, a blog powered by WordPress and a spam-protected contact form.",
    context: "Databliz, process intelligence consultancy",
    role: "Built the site end to end, including the contact API and the WordPress blog",
    tags: ["Next.js", "Headless WordPress", "Tailwind", "SEO"],
    accent: "blue",
    codeNote: privateCode,
    media: {
      type: "image",
      src: "/projects/databliz.png",
      alt: "Databliz home page with service icons orbiting a glowing hand",
    },
    problem:
      "Databliz helps organisations find out where work slows down, then fixes it with process analysis, simulation and automation. That is hard to picture, so the site had to explain it simply, earn trust with real client names and turn visitors into consultation bookings. The team also wanted to keep writing articles in WordPress, which they already knew.",
    built: [
      "Home, About, Solutions and Contact pages, including a client logo strip and the five-step method: Discover, Diagnose, Design & Simulate, Implement and Monitor.",
      "A hero where four service icons orbit a glowing hand, positioned with JavaScript so the orbit stays on the orb on phones, tablets and desktops.",
      "A blog that pulls posts, featured images, authors and categories from WordPress through its REST API, with numbered pagination.",
      "A contact form backed by a Next.js API route that emails the team through Resend, with replies going straight to the sender.",
      "A branded loading animation, scroll-reveal sections, a Chatbase AI assistant and Google Analytics.",
      "SEO groundwork: metadata for each page, Organization and WebSite structured data, and generated sitemap and robots files.",
    ],
    highlights: [
      {
        title: "Spam protection without a captcha",
        body: "The contact route pairs a hidden honeypot field with a rate limit stored in Upstash Redis: one message every 10 seconds and five an hour per visitor. Without Redis, as in local development, it falls back to an in-memory limiter.",
      },
      {
        title: "A blog that fails gracefully",
        body: "Every WordPress request reports whether it worked, found no posts, or couldn't reach the server, and the blog shows a matching message instead of breaking. A page number that doesn't exist sends the visitor back to page one.",
      },
      {
        title: "An orbit that fits every screen",
        body: "The hero waits for the artwork to load, measures it, then sets the orbit's centre and radius from the image itself. A ResizeObserver repeats this when the layout changes, and the fixed background is limited to large screens so phones and tablets scroll smoothly.",
      },
      {
        title: "Third-party scripts kept out of the way",
        body: "The Chatbase assistant only loads after the page has finished loading, and any calls made before then are queued. The loader also shortens itself for visitors who have asked for reduced motion.",
      },
    ],
    stats: [],
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "WordPress REST API",
      "Resend",
      "Upstash Redis",
    ],
  },
  {
    slug: "site-fixer-mcp",
    title: "Site Fixer MCP",
    types: ["WordPress"],
    wordpress: ["Plugin"],
    year: "2026",
    summary:
      "A small WordPress 6.9 plugin that lets an AI assistant read a site's error log and safely edit, back up and restore its custom CSS over MCP, using the new Abilities API.",
    context: "Own plugin",
    role: "Plugin design and build",
    tags: ["Abilities API", "MCP", "PHP", "WP-CLI"],
    accent: "green",
    codeNote: "Code available on request.",
    problem:
      "Getting an AI assistant to help debug a WordPress site usually means pasting logs by hand or handing over FTP access. WordPress 6.9's Abilities API makes it possible to expose a few narrow, permission-checked actions instead.",
    built: [
      "Six abilities: read site info, read the error log, get and update custom CSS, and list and restore CSS backups.",
      "A JSON input schema for each ability, plus MCP hints marking it read-only, destructive or safe to repeat.",
      "Works over WP-CLI or over HTTP with Application Passwords through the official MCP Adapter.",
    ],
    highlights: [
      {
        title: "Permission-gated",
        body: "Every ability needs an administrator, and writing CSS also needs the edit_css capability, which some multisite networks remove.",
      },
      {
        title: "Undo built in",
        body: "A backup is taken before every write and the last 20 are kept. A restore backs itself up first so it can be undone too, and a backup from a different theme is refused.",
      },
      {
        title: "Careful with input and output",
        body: "CSS that could break out of its style tag, has unbalanced braces or is over 300 KB is rejected. Large logs are read backwards in 8 KB chunks, the full server path is never revealed, and older WordPress versions get a notice instead of an error.",
      },
    ],
    stats: [
      { value: "6", label: "Abilities" },
      { value: "20", label: "Backups kept" },
      { value: "6.9+", label: "WordPress" },
    ],
    stack: [
      "PHP",
      "WordPress Abilities API",
      "MCP Adapter",
      "WP-CLI",
      "Application Passwords",
    ],
  },
  {
    slug: "quill-creative",
    title: "quill&co.",
    types: ["WordPress"],
    wordpress: ["Site"],
    year: "2026",
    summary:
      "A bold, pattern-led website for a multidisciplinary creative agency in branding, photography, video and social media, built in WordPress so the team can publish their own work.",
    context: "Client: quill&co., creative agency, Abuja",
    role: "WordPress site design and build",
    tags: ["WordPress", "Elementor", "Portfolio", "Branding"],
    accent: "orange",
    liveUrl: "https://quillcreative.io",
    codeNote: "Built with WordPress and Elementor.",
    media: {
      type: "image",
      src: "/projects/quill-creative.png",
      alt: "quill&co. home page with the agency's geometric brand pattern",
    },
    problem:
      "A creative agency's website is its portfolio. quill&co. needed a site that looked as considered as their brand work, and that the team could keep up to date with new projects without a developer.",
    built: [
      "Home, about, portfolio and contact pages in WordPress with Elementor.",
      "A portfolio the team adds to as normal WordPress posts.",
      "An animated typed headline and the agency's geometric pattern system carried through the layout.",
      "A featured project story on the about page.",
    ],
    highlights: [
      {
        title: "The team owns the content",
        body: "Portfolio entries are ordinary WordPress posts, so publishing a new project takes minutes and needs no developer.",
      },
      {
        title: "Built from the brand",
        body: "The layout borrows the agency's own geometric patterns and colours, so the site reads as part of their identity rather than a template.",
      },
    ],
    stats: [],
    stack: ["WordPress", "Elementor", "Hello Elementor", "Royal Elementor Addons"],
  },
  {
    slug: "easystart-nigeria",
    title: "EasyStart Nigeria",
    types: ["Frontend"],
    year: "2026",
    summary:
      "A bilingual English and Chinese landing page for a consultancy that helps foreign investors set up in Nigeria, with custom canvas globe and light effects.",
    context: "Agency project at Raven & Macaw",
    role: "Front-end build",
    tags: ["Next.js", "i18n", "Canvas", "Static export"],
    accent: "pink",
    liveUrl: "https://easystartnig.com",
    codeNote: privateCode,
    media: {
      type: "image",
      src: "/projects/easystart-nigeria.png",
      alt: "EasyStart Nigeria home page: Your business. New market. Easy start.",
    },
    problem:
      "Investors coming from abroad, including Chinese-speaking clients, need to trust a firm before handing over company registration, compliance and expatriate paperwork. The page had to make that case clearly in two languages.",
    built: [
      "English and Simplified Chinese versions built from one typed content file and one shared layout, with hreflang links between them.",
      "Sections for services, mission, team, why us and contact.",
      "A static export that can be hosted anywhere.",
    ],
    highlights: [
      {
        title: "Translation without a library",
        body: "Each language is a typed content record, so TypeScript flags any string that is missing from one language before it ships.",
      },
      {
        title: "Canvas effects that behave",
        body: "A 3D orbiting globe and a particle light effect capped at 700 sparks. Both stay sharp on high-density screens, resize cleanly, stop when off-screen and respect reduced motion.",
      },
    ],
    stats: [
      { value: "2", label: "Languages" },
      { value: "1", label: "Shared layout" },
    ],
    stack: [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "Tailwind CSS 4",
      "Canvas API",
    ],
  },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
