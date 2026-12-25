export type ToolCategory =
  | "Developer"
  | "Security & Crypto"
  | "PDF"
  | "Image & Design"
  | "Text & Writing"
  | "Converter & Data"
  | "Date, Time & Math";

export interface ToolFaq {
  question: string;
  answer:   string;
}

export interface Tool {
  name:            string;
  slug:            string;
  category:        ToolCategory;
  desc:            string;
  free:            boolean;
  metaTitle:       string;
  metaDescription: string;
  keywords:        string[];
  faqs:            ToolFaq[];
}

export const TOOLS: Tool[] = [

  // ── Developer (16) ────────────────────────────────────────
  {
    name: "URL Shortener", slug: "url-shortener", category: "Developer",
    desc: "Shorten long URLs with custom aliases and QR codes", free: true,
    metaTitle: "URL Shortener Online Free — Custom Short Links & QR Codes | GriffinKit",
    metaDescription: "Shorten long URLs with optional custom aliases and instant QR codes. Free online URL shortener — no sign-up required. — GriffinKit",
    keywords: ["GriffinKit url shortener","url shortener online free","custom short url","link shortener"],
    faqs: [
      { question: "Is the URL shortener free to use?",      answer: "Yes, completely free with no sign-up or account required." },
      { question: "Can I use a custom alias?",               answer: "Yes. You can specify any available 3–32 character alias using letters, numbers, hyphens, or underscores." },
      { question: "Do shortened links include a QR code?",   answer: "Yes. Every shortened link generates an instant downloadable QR code." },
    ],
  },
  {
    name: "QR Generator", slug: "qr-generator", category: "Developer",
    desc: "Generate QR codes for any URL or text", free: true,
    metaTitle: "QR Code Generator Online — Free PNG Download",
    metaDescription: "Generate custom-size QR codes for any URL, text, or link instantly in your browser. 100% free online QR code generator with crisp PNG download.",
    keywords: ["qr code generator","qr generator online free","create qr code","qr code png"],
    faqs: [
      { question: "Is the QR code generated on a server?", answer: "No. QR codes are generated entirely in your browser using JavaScript, so your URLs or text never leave your device." },
      { question: "What sizes can I download?", answer: "You can generate and download crisp PNG QR codes at 128px, 256px, or 512px for web, print, or presentations." },
      { question: "Do the QR codes expire or have scan limits?", answer: "No. Because this tool generates static QR codes encoding your exact URL or text directly, they never expire and have unlimited scans." },
      { question: "Can I use these QR codes commercially?", answer: "Yes. All QR codes generated on GriffinKit are completely free for personal and commercial use with no attribution required." },
    ],
  },
  {
    name: "JSON Formatter", slug: "json-formatter", category: "Developer",
    desc: "Format and validate JSON instantly", free: true,
    metaTitle: "JSON Formatter Online Free — Validate & Beautify JSON | GriffinKit",
    metaDescription: "Format, validate and beautify JSON instantly in your browser. Free JSON formatter and validator — no sign-up, no limits. — GriffinKit",
    keywords: ["GriffinKit json formatter","json formatter online free","format json online","json validator online"],
    faqs: [
      { question: "Is the JSON formatter free to use?",         answer: "Yes, completely free with no sign-up or account required." },
      { question: "Does my JSON data get sent to a server?",    answer: "No. Everything runs entirely in your browser using JavaScript." },
      { question: "Is there a file size limit for JSON input?", answer: "There is no enforced file size limit. The tool runs locally in your browser." },
    ],
  },
  {
    name: "Regex Tester", slug: "regex-tester", category: "Developer",
    desc: "Test regex patterns with live highlighting", free: true,
    metaTitle: "Regex Tester Online Free — Test Regular Expressions | GriffinKit",
    metaDescription: "Test regex patterns with live match highlighting. Free online regex tester — no sign-up, works instantly in your browser. — GriffinKit",
    keywords: ["GriffinKit regex tester","regex tester online free","test regex online","regular expression tester"],
    faqs: [
      { question: "Which regex flags are supported?",          answer: "The tester supports g (global), i (case-insensitive), and m (multiline) flags." },
      { question: "Does the regex tester support lookaheads?", answer: "Yes. It uses the native JavaScript RegExp engine." },
      { question: "Is my test data private?",                  answer: "Completely. Nothing is sent to any server." },
    ],
  },
  {
    name: "Base64 Encoder", slug: "base64-encoder", category: "Developer",
    desc: "Encode and decode Base64 strings", free: true,
    metaTitle: "Base64 Encoder Online Free — Encode & Decode Base64 | GriffinKit",
    metaDescription: "Encode and decode Base64 strings instantly. Free online Base64 encoder and decoder — no sign-up, runs in your browser. — GriffinKit",
    keywords: ["GriffinKit base64 encoder","base64 encoder online free","base64 encode decode online"],
    faqs: [
      { question: "What is Base64 encoding used for?",   answer: "Base64 is used to encode binary data for text-based protocols and data URIs." },
      { question: "Can I decode any Base64 string?",     answer: "Yes, as long as the string is valid Base64." },
      { question: "Does this handle Unicode characters?",answer: "Yes. Unicode characters are handled properly." },
    ],
  },
  {
    name: "URL Encoder", slug: "url-encoder", category: "Developer",
    desc: "Encode and decode URLs safely", free: true,
    metaTitle: "URL Encoder & Decoder Online — Free, Instant, No Signup | GriffinKit",
    metaDescription: "Encode and decode URLs online in 1 second. Free URL encoder/decoder — 100% client-side in your browser, zero uploads. — GriffinKit",
    keywords: ["GriffinKit url encoder","url encoder online free","url encode online","url encode decode online"],
    faqs: [
      { question: "What is URL encoding used for?",                    answer: "URL encoding converts special characters so they can be safely used in URLs." },
      { question: "What is the difference between encode and decode?", answer: "Encoding converts text to URL-safe format; decoding reverses it." },
      { question: "Is my data sent to a server?",                     answer: "No. Everything runs locally in your browser." },
    ],
  },
  {
    name: "UUID Generator", slug: "uuid-generator", category: "Developer",
    desc: "Generate random UUID v4 strings in bulk", free: true,
    metaTitle: "UUID Generator Online Free — Random UUID v4 Creator | GriffinKit",
    metaDescription: "Generate random UUID v4 strings instantly. Bulk generate up to 100 UUIDs free — no sign-up, runs in your browser. — GriffinKit",
    keywords: ["GriffinKit uuid generator","uuid generator online free","random uuid generator","uuid v4 generator"],
    faqs: [
      { question: "What is a UUID?",                               answer: "A UUID (Universally Unique Identifier) is a 128-bit label used to uniquely identify information." },
      { question: "Are the generated UUIDs truly unique?",         answer: "UUID v4 uses cryptographically random values making collisions virtually impossible." },
      { question: "What is the difference between UUID and GUID?", answer: "They are the same thing. GUID is Microsoft's term for UUID." },
    ],
  },
  {
    name: "CSS Minifier", slug: "css-minifier", category: "Developer",
    desc: "Minify and beautify CSS instantly", free: true,
    metaTitle: "CSS Minifier Online Free — Compress & Beautify CSS | GriffinKit",
    metaDescription: "Minify and compress CSS instantly in your browser. Free CSS minifier and beautifier — no sign-up, no limits. — GriffinKit",
    keywords: ["GriffinKit css minifier","css minifier online free","minify css online","css beautifier online"],
    faqs: [
      { question: "How much can CSS be reduced by minifying?",  answer: "Typically 20–40% depending on whitespace and comments." },
      { question: "Does minification affect how my CSS works?", answer: "No. Minification only removes unnecessary characters." },
      { question: "Can I also beautify minified CSS?",          answer: "Yes, use the Beautify button to format minified CSS back into readable code." },
    ],
  },
  {
    name: "Markdown to HTML", slug: "markdown-to-html", category: "Developer",
    desc: "Convert Markdown to HTML with live preview", free: true,
    metaTitle: "Markdown to HTML Online Free — Live Preview | GriffinKit",
    metaDescription: "Convert Markdown to HTML with live preview. Free online Markdown converter — no sign-up, instant results in browser. — GriffinKit",
    keywords: ["GriffinKit markdown to html","markdown to html converter","md to html online"],
    faqs: [
      { question: "Which Markdown flavour is supported?",answer: "Supports CommonMark and GitHub Flavored Markdown (GFM)." },
      { question: "Can I preview the rendered output?",  answer: "Yes, switch between rendered preview and raw HTML source with one click." },
      { question: "Is my Markdown saved?",               answer: "No, content is not saved anywhere." },
    ],
  },
  {
    name: "HTML Formatter & Minifier", slug: "html-formatter", category: "Developer",
    desc: "Format, indent, or minify HTML markup", free: true,
    metaTitle: "HTML Formatter & Minifier Online Free | GriffinKit",
    metaDescription: "Format, beautify, or minify HTML markup instantly in your browser. Free online HTML formatter — no sign-up. — GriffinKit",
    keywords: ["html formatter","html minifier","beautify html online","format html"],
    faqs: [
      { question: "Does this run in my browser?", answer: "Yes, 100% client-side with no server uploads." },
    ],
  },
  {
    name: "SQL Formatter", slug: "sql-formatter", category: "Developer",
    desc: "Beautify and indent SQL queries cleanly", free: true,
    metaTitle: "SQL Formatter Online Free — Beautify SQL Queries | GriffinKit",
    metaDescription: "Format and beautify SQL queries with proper indentation and keyword casing. 100% free and client-side. — GriffinKit",
    keywords: ["sql formatter","beautify sql","format sql online","sql pretty print"],
    faqs: [
      { question: "Are my SQL queries sent to a server?", answer: "No, formatting happens locally in your browser." },
    ],
  },
  {
    name: "Text & JSON Diff", slug: "text-diff", category: "Developer",
    desc: "Compare two texts or JSON blocks line by line", free: true,
    metaTitle: "Text & JSON Diff Checker Online Free | GriffinKit",
    metaDescription: "Compare two blocks of text or JSON side by side and highlight differences instantly. Free and 100% client-side. — GriffinKit",
    keywords: ["text diff","json diff","diff checker online","compare text online"],
    faqs: [
      { question: "Can I compare JSON files?", answer: "Yes, you can format both inputs as JSON before diffing." },
    ],
  },
  {
    name: "URL Parser & Query Builder", slug: "url-parser", category: "Developer",
    desc: "Inspect URL parts and edit query parameters", free: true,
    metaTitle: "URL Parser & Query String Builder Online Free | GriffinKit",
    metaDescription: "Parse URLs into protocol, host, path, and editable query parameters in real time. Free and client-side. — GriffinKit",
    keywords: ["url parser","query string builder","parse url online","url parameters editor"],
    faqs: [
      { question: "Can I add or remove query parameters?", answer: "Yes, edit any parameter and copy the updated URL." },
    ],
  },
  {
    name: "Cron Expression Parser", slug: "cron-parser", category: "Developer",
    desc: "Explain cron schedules and preview next runs", free: true,
    metaTitle: "Cron Expression Parser & Schedule Previewer | GriffinKit",
    metaDescription: "Translate 5-field cron expressions into plain English and preview the next scheduled run times locally. — GriffinKit",
    keywords: ["cron parser","cron expression","crontab generator","cron schedule"],
    faqs: [
      { question: "Which cron format is supported?", answer: "Standard 5-field cron expressions (minute, hour, day, month, weekday)." },
    ],
  },
  {
    name: "HTML Entity Encoder", slug: "html-entity-encoder", category: "Developer",
    desc: "Encode and decode HTML entities safely", free: true,
    metaTitle: "HTML Entity Encoder & Decoder Online Free | GriffinKit",
    metaDescription: "Convert special characters to HTML entities and decode HTML entities back to plain text in your browser. — GriffinKit",
    keywords: ["html entity encoder","html entities decoder","escape html online"],
    faqs: [
      { question: "Does it support named and numeric entities?", answer: "Yes, both named and numeric/hex entities are supported." },
    ],
  },

  // ── Security & Crypto (8) ─────────────────────────────────
  {
    name: "Password Generator", slug: "password-generator", category: "Security & Crypto",
    desc: "Generate strong random passwords instantly", free: true,
    metaTitle: "Password Generator Online Free — Strong Passwords | GriffinKit",
    metaDescription: "Generate strong random passwords instantly. Free password generator — customize length and characters, no sign-up. — GriffinKit",
    keywords: ["GriffinKit password generator","strong password generator","random password generator"],
    faqs: [
      { question: "Are generated passwords stored anywhere?",answer: "No. Passwords are generated locally in your browser." },
    ],
  },
  {
    name: "JWT Decoder & Encoder", slug: "jwt-reader", category: "Security & Crypto",
    desc: "Decode, inspect & verify JWT tokens instantly", free: true,
    metaTitle: "JWT Decoder, Reader & Encoder Online — Free, No Signup | GriffinKit",
    metaDescription: "Free online JWT decoder & token reader — decode and inspect JWT tokens instantly. Runs 100% in your browser, zero uploads. — GriffinKit",
    keywords: ["GriffinKit jwt decoder","jwt reader","token reader","jwt token reader","jwt decode online","jwt decoder online free"],
    faqs: [
      { question: "Is it safe to paste my JWT here?", answer: "Yes. This JWT decoder & reader runs 100% in your browser using JavaScript. Your token is never uploaded or logged anywhere." },
      { question: "What are the three parts of a JWT (Header, Payload, Signature)?", answer: "A JSON Web Token consists of a Header (algorithm & token type), Payload (claims/user data), and Signature (used by the server to verify authenticity), separated by dots." },
      { question: "Can this JWT reader verify the signature?", answer: "No. Signature verification requires your private secret key, which you should never paste into any website. This tool safely decodes the header, payload, and expiry." },
      { question: "How do I check if a JWT token is expired?", answer: "Paste your token above — the reader automatically parses the 'exp' (expiration) claim and shows whether the token is valid or expired." },
    ],
  },
  {
    name: "Hash Generator", slug: "hash-generator", category: "Security & Crypto",
    desc: "Generate SHA-1, SHA-256, SHA-384 & SHA-512 hashes", free: true,
    metaTitle: "Hash Generator Online Free — SHA-256 & SHA-512 | GriffinKit",
    metaDescription: "Compute SHA-1, SHA-256, SHA-384, and SHA-512 cryptographic hashes locally using Web Crypto. — GriffinKit",
    keywords: ["hash generator","sha256 generator","sha512 hash online"],
    faqs: [
      { question: "Are hashes computed locally?", answer: "Yes, using the browser's native Web Crypto API." },
    ],
  },
  {
    name: "HMAC Generator", slug: "hmac-generator", category: "Security & Crypto",
    desc: "Generate keyed HMAC signatures for APIs", free: true,
    metaTitle: "HMAC Generator Online Free — SHA-256 & SHA-512 | GriffinKit",
    metaDescription: "Generate HMAC signatures with a secret key in Hex or Base64 using Web Crypto. 100% client-side. — GriffinKit",
    keywords: ["hmac generator","hmac sha256","api signature generator"],
    faqs: [
      { question: "Is my secret key safe?", answer: "Yes, your key never leaves your browser." },
    ],
  },
  {
    name: "Password Strength Checker", slug: "password-strength", category: "Security & Crypto",
    desc: "Analyze password entropy and crack time", free: true,
    metaTitle: "Password Strength Checker Online Free | GriffinKit",
    metaDescription: "Check password entropy, character pool size, and estimated crack time locally in your browser. — GriffinKit",
    keywords: ["password strength checker","password entropy","test password strength"],
    faqs: [
      { question: "Is my password sent anywhere?", answer: "No. All analysis runs offline in your browser." },
    ],
  },
  {
    name: "AES Text Encryptor", slug: "aes-encryptor", category: "Security & Crypto",
    desc: "Encrypt and decrypt text with AES-256-GCM", free: true,
    metaTitle: "AES-256-GCM Text Encryptor & Decryptor Online | GriffinKit",
    metaDescription: "Encrypt and decrypt sensitive text with a passphrase using AES-256-GCM and PBKDF2 in your browser. — GriffinKit",
    keywords: ["aes encryptor","aes-gcm online","encrypt text online"],
    faqs: [
      { question: "What encryption standard is used?", answer: "AES-256-GCM with PBKDF2 key derivation via Web Crypto." },
    ],
  },
  {
    name: "Token & API Key Generator", slug: "token-generator", category: "Security & Crypto",
    desc: "Generate secure hex, base64url & API tokens", free: true,
    metaTitle: "Random Token & API Key Generator Online Free | GriffinKit",
    metaDescription: "Generate cryptographically secure random tokens and API keys in Hex, Base64URL, or Alphanumeric formats. — GriffinKit",
    keywords: ["token generator","api key generator","random hex token"],
    faqs: [
      { question: "How are tokens generated?", answer: "Using crypto.getRandomValues() for cryptographic randomness." },
    ],
  },
  {
    name: "Passphrase Generator", slug: "passphrase-generator", category: "Security & Crypto",
    desc: "Generate memorable Diceware passphrases", free: true,
    metaTitle: "Diceware Passphrase Generator Online Free | GriffinKit",
    metaDescription: "Create strong, memorable multi-word passphrases locally using cryptographic randomness. — GriffinKit",
    keywords: ["passphrase generator","diceware generator","memorable password"],
    faqs: [
      { question: "Why use a passphrase?", answer: "Multi-word passphrases are both easier to remember and resistant to brute-force attacks." },
    ],
  },

  // ── PDF (10) ──────────────────────────────────────────────
  {
    name: "PDF Compressor", slug: "pdf-compressor", category: "PDF",
    desc: "Compress PDF files online without losing quality", free: true,
    metaTitle: "Compress PDF Online Free — Reduce PDF Size | GriffinKit",
    metaDescription: "Compress PDF files online for free with Low, Medium, or High presets, grayscale mode, and instant size preview. 100% private, runs in your browser.",
    keywords: ["compress pdf online free", "reduce pdf size", "pdf compressor", "GriffinKit pdf compressor"],
    faqs: [
      { question: "Are my PDF files uploaded to a server?", answer: "No. Compression runs 100% locally in your browser using Canvas and pdf-lib." },
      { question: "Which compression preset should I choose?", answer: "Use Medium (110 DPI, 65% quality) for email and web uploads, Low for printing, and High for maximum size reduction." },
    ],
  },
  {
    name: "PDF Merger", slug: "pdf-merger", category: "PDF",
    desc: "Merge multiple PDFs into one file", free: true,
    metaTitle: "PDF Merger Online Free — Combine PDF Files | GriffinKit",
    metaDescription: "Merge multiple PDFs into one instantly. Free online PDF merger — no sign-up, no file size limit, runs in browser. — GriffinKit",
    keywords: ["GriffinKit pdf merger","pdf merger online free","combine pdf files online"],
    faqs: [
      { question: "Are my PDF files uploaded to a server?",answer: "No. Everything runs locally in your browser." },
    ],
  },
  {
    name: "PageTrim", slug: "page-trim", category: "PDF",
    desc: "Remove specific pages from a PDF visually", free: true,
    metaTitle: "PageTrim Online Free — Remove PDF Pages Instantly | GriffinKit",
    metaDescription: "Upload a PDF, preview all pages and remove what you don't need. Free PDF page remover — no sign-up, no limits. — GriffinKit",
    keywords: ["GriffinKit pagetrim","remove pages from pdf online free","delete pdf pages online"],
    faqs: [
      { question: "Does my PDF get uploaded to a server?",answer: "No. Everything runs in your browser." },
    ],
  },
  {
    name: "Images to PDF", slug: "images-to-pdf", category: "PDF",
    desc: "Convert multiple images into a single PDF", free: true,
    metaTitle: "Images to PDF Online Free — JPG PNG to PDF | GriffinKit",
    metaDescription: "Convert multiple images to a PDF instantly. Free JPG and PNG to PDF converter — no sign-up, no limits, in browser. — GriffinKit",
    keywords: ["GriffinKit images to pdf","images to pdf online free","jpg to pdf online free"],
    faqs: [
      { question: "What image formats are supported?", answer: "JPG, PNG and WebP are all supported." },
    ],
  },
  {
    name: "Word to PDF", slug: "word-to-pdf", category: "PDF",
    desc: "Convert DOCX Word documents to PDF in browser", free: true,
    metaTitle: "Word to PDF Online Free — DOCX to PDF Converter | GriffinKit",
    metaDescription: "Convert Word documents to PDF instantly. Free DOCX to PDF converter — no sign-up, no file size limit, in browser. — GriffinKit",
    keywords: ["GriffinKit word to pdf","word to pdf online free","docx to pdf converter"],
    faqs: [
      { question: "Is my document sent to a server?", answer: "No. Everything runs locally in your browser." },
    ],
  },
  {
    name: "PDF Splitter", slug: "pdf-splitter", category: "PDF",
    desc: "Split a PDF by page ranges or individual pages", free: true,
    metaTitle: "PDF Splitter Online Free — Extract PDF Pages | GriffinKit",
    metaDescription: "Split PDF files into individual pages or extract custom page ranges locally in your browser. — GriffinKit",
    keywords: ["pdf splitter","split pdf online","extract pdf pages"],
    faqs: [
      { question: "Are my PDFs uploaded?", answer: "No, splitting happens 100% in your browser." },
    ],
  },
  {
    name: "PDF Page Rotator", slug: "pdf-rotator", category: "PDF",
    desc: "Rotate PDF pages 90°, 180°, or 270°", free: true,
    metaTitle: "PDF Page Rotator Online Free — Rotate PDFs | GriffinKit",
    metaDescription: "Rotate all or specific pages in a PDF document by 90, 180, or 270 degrees locally. — GriffinKit",
    keywords: ["pdf rotator","rotate pdf online","rotate pdf pages"],
    faqs: [
      { question: "Can I rotate specific pages only?", answer: "Yes, specify page ranges or rotate all pages at once." },
    ],
  },
  {
    name: "PDF to Images", slug: "pdf-to-images", category: "PDF",
    desc: "Render PDF pages as PNG or JPG images", free: true,
    metaTitle: "PDF to Images Online Free — PDF to PNG & JPG | GriffinKit",
    metaDescription: "Convert PDF pages into high-resolution PNG or JPG images directly in your browser. — GriffinKit",
    keywords: ["pdf to images","pdf to png","pdf to jpg online"],
    faqs: [
      { question: "What resolution can I export?", answer: "Choose 1x, 1.5x, or 2x scale for crisp images." },
    ],
  },
  {
    name: "PDF Metadata Editor", slug: "pdf-metadata-editor", category: "PDF",
    desc: "View and edit PDF title, author & keywords", free: true,
    metaTitle: "PDF Metadata Editor Online Free | GriffinKit",
    metaDescription: "Inspect and update PDF metadata fields including Title, Author, Subject, and Keywords locally. — GriffinKit",
    keywords: ["pdf metadata editor","edit pdf properties","pdf author editor"],
    faqs: [
      { question: "Does it modify my PDF content?", answer: "No, only the document metadata fields are updated." },
    ],
  },
  {
    name: "PDF Watermark", slug: "pdf-watermark", category: "PDF",
    desc: "Add custom text watermarks to PDF pages", free: true,
    metaTitle: "PDF Watermark Online Free — Stamp Text on PDF | GriffinKit",
    metaDescription: "Add customizable text watermarks with custom opacity, angle, and color to any PDF locally. — GriffinKit",
    keywords: ["pdf watermark","add watermark to pdf","stamp pdf online"],
    faqs: [
      { question: "Can I customize the watermark?", answer: "Yes, adjust text, size, opacity, rotation angle, and color." },
    ],
  },
  {
    name: "PDF Page Numberer", slug: "pdf-page-numbers", category: "PDF",
    desc: "Add page numbers to any PDF document", free: true,
    metaTitle: "PDF Page Numberer Online Free — Number PDF Pages | GriffinKit",
    metaDescription: "Add customizable page numbers to PDFs with position and format options, 100% client-side. — GriffinKit",
    keywords: ["pdf page numbers","add page numbers to pdf","number pdf pages"],
    faqs: [
      { question: "Can I choose where numbers appear?", answer: "Yes, choose from 6 header/footer positions." },
    ],
  },
  {
    name: "PDF Password Remover", slug: "pdf-unlock", category: "PDF",
    desc: "Unlock and remove password protection from PDFs locally", free: true,
    metaTitle: "PDF Password Remover Online Free — Unlock PDF | GriffinKit",
    metaDescription: "Remove password protection and restrictions from PDF files 100% client-side in your browser. No upload, no server, instant download. — GriffinKit",
    keywords: ["pdf password remover","unlock pdf","remove pdf password","decrypt pdf online"],
    faqs: [
      { question: "Are my PDFs uploaded to a server?", answer: "No. Decryption and PDF rebuilding happen 100% locally in your browser." },
      { question: "Can it remove a password without knowing it?", answer: "If a PDF only has owner/editing restrictions, it can often be unlocked without a password. If it requires a user password to open, you must enter the correct password first." },
    ],
  },

  // ── Image & Design (12) ───────────────────────────────────
  {
    name: "Image Compressor", slug: "image-compressor", category: "Image & Design",
    desc: "Compress JPG, PNG and WebP files", free: true,
    metaTitle: "Image Compressor Online — Shrink JPG, PNG & WebP",
    metaDescription: "Compress JPG, PNG, and WebP images up to 80% smaller right in your browser. Batch compress up to 20 files at once — 100% free, private, no uploads.",
    keywords: ["image compressor","compress image online","reduce image size","jpg png webp compressor"],
    faqs: [
      { question: "Does image compression happen on a server?", answer: "No. All compression runs locally in your browser using WebAssembly/Canvas, so your photos and assets are never uploaded." },
      { question: "Which image formats and file sizes are supported?", answer: "You can compress JPG, PNG, and WebP images up to 50MB per file and up to 20 images in a single batch." },
      { question: "Will compressing reduce visual quality?", answer: "You control the quality slider (e.g., 70–85% typically cuts file size by 50–80% with virtually no visible difference) and can preview before downloading." },
      { question: "Is there any daily limit or watermark?", answer: "No. GriffinKit's image compressor is completely free with no watermarks, no sign-up, and no daily limits." },
    ],
  },
  {
    name: "Image to Base64", slug: "image-to-base64", category: "Image & Design",
    desc: "Convert images to Base64 strings and data URIs", free: true,
    metaTitle: "Image to Base64 Online Free — Encode Images | GriffinKit",
    metaDescription: "Convert images to Base64 strings instantly. Get raw Base64, data URI or HTML format free — no sign-up, in browser. — GriffinKit",
    keywords: ["GriffinKit image to base64","image to base64 online free","convert image to base64"],
    faqs: [
      { question: "Does the image get uploaded anywhere?", answer: "No. Conversion uses the browser's FileReader API locally." },
    ],
  },
  {
    name: "Color Picker", slug: "color-picker", category: "Image & Design",
    desc: "Pick colors and convert between formats", free: true,
    metaTitle: "Color Picker Online Free — HEX RGB HSL Converter | GriffinKit",
    metaDescription: "Pick colors and convert between HEX, RGB and HSL instantly. Free online color picker — no sign-up, runs in your browser. — GriffinKit",
    keywords: ["GriffinKit color picker","color picker online free","hex color picker online"],
    faqs: [
      { question: "Can I copy the color values?", answer: "Yes, each format has its own Copy button." },
    ],
  },
  {
    name: "Image Resizer", slug: "image-resizer", category: "Image & Design",
    desc: "Resize images by pixels or percentage", free: true,
    metaTitle: "Image Resizer Online Free — Resize Photos | GriffinKit",
    metaDescription: "Resize JPG, PNG, and WebP images by exact dimensions or percentage with aspect ratio lock. — GriffinKit",
    keywords: ["image resizer","resize image online","photo resizer"],
    faqs: [
      { question: "Is aspect ratio preserved?", answer: "Yes, toggle the aspect ratio lock anytime." },
    ],
  },
  {
    name: "Image Cropper", slug: "image-cropper", category: "Image & Design",
    desc: "Crop images with preset aspect ratios", free: true,
    metaTitle: "Image Cropper Online Free — Crop Photos | GriffinKit",
    metaDescription: "Crop images interactively with 1:1, 16:9, 4:3, or free aspect ratios locally in your browser. — GriffinKit",
    keywords: ["image cropper","crop image online","photo cropper"],
    faqs: [
      { question: "Are my photos uploaded?", answer: "No, cropping runs locally using HTML5 Canvas." },
    ],
  },
  {
    name: "Image Format Converter", slug: "image-converter", category: "Image & Design",
    desc: "Convert between PNG, JPG, and WebP", free: true,
    metaTitle: "Image Format Converter Online Free — PNG JPG WebP | GriffinKit",
    metaDescription: "Convert images between PNG, JPG, and WebP formats instantly in your browser. — GriffinKit",
    keywords: ["image converter","png to jpg","webp to png","jpg to webp"],
    faqs: [
      { question: "Which formats are supported?", answer: "PNG, JPG, and WebP." },
    ],
  },
  {
    name: "Image Filters", slug: "image-filters", category: "Image & Design",
    desc: "Apply grayscale, sepia, blur & brightness", free: true,
    metaTitle: "Image Filters & Adjustments Online Free | GriffinKit",
    metaDescription: "Adjust brightness, contrast, saturation, blur, grayscale, and sepia on images locally. — GriffinKit",
    keywords: ["image filters","photo editor online","grayscale image"],
    faqs: [
      { question: "Can I download the filtered image?", answer: "Yes, download as PNG with one click." },
    ],
  },
  {
    name: "SVG to PNG Converter", slug: "svg-to-png", category: "Image & Design",
    desc: "Render SVG code or files to PNG", free: true,
    metaTitle: "SVG to PNG Converter Online Free | GriffinKit",
    metaDescription: "Convert SVG files or raw SVG markup into high-resolution PNG images at custom scales. — GriffinKit",
    keywords: ["svg to png","convert svg to png","svg renderer"],
    faqs: [
      { question: "Can I paste raw SVG code?", answer: "Yes, upload an SVG file or paste SVG markup directly." },
    ],
  },
  {
    name: "Favicon Generator", slug: "favicon-generator", category: "Image & Design",
    desc: "Generate 16x16 to 512x512 app icons", free: true,
    metaTitle: "Favicon Generator Online Free — Multi-Size Icons | GriffinKit",
    metaDescription: "Generate 16x16, 32x32, 180x180, and 512x512 PNG favicons from any image locally. — GriffinKit",
    keywords: ["favicon generator","app icon generator","png favicon"],
    faqs: [
      { question: "Which sizes are generated?", answer: "16x16, 32x32, 180x180, and 512x512 PNG icons." },
    ],
  },
  {
    name: "CSS Gradient Generator", slug: "gradient-generator", category: "Image & Design",
    desc: "Build linear, radial, and conic CSS gradients", free: true,
    metaTitle: "CSS Gradient Generator Online Free | GriffinKit",
    metaDescription: "Visually design linear, radial, and conic CSS gradients with live preview and copyable CSS. — GriffinKit",
    keywords: ["css gradient generator","linear gradient","gradient maker"],
    faqs: [
      { question: "Can I copy the CSS code?", answer: "Yes, copy the generated background CSS with one click." },
    ],
  },
  {
    name: "CSS Box Shadow Generator", slug: "box-shadow-generator", category: "Image & Design",
    desc: "Design CSS box shadows with live preview", free: true,
    metaTitle: "CSS Box Shadow Generator Online Free | GriffinKit",
    metaDescription: "Customize horizontal, vertical, blur, spread, color, and inset CSS box-shadow properties visually. — GriffinKit",
    keywords: ["css box shadow","box shadow generator","shadow maker"],
    faqs: [
      { question: "Does it support inset shadows?", answer: "Yes, toggle inset shadows and adjust opacity." },
    ],
  },
  {
    name: "Color Contrast Checker", slug: "contrast-checker", category: "Image & Design",
    desc: "Check WCAG AA & AAA color contrast ratios", free: true,
    metaTitle: "WCAG Color Contrast Checker Online Free | GriffinKit",
    metaDescription: "Test foreground and background color combinations against WCAG 2.1 AA and AAA accessibility standards. — GriffinKit",
    keywords: ["contrast checker","wcag contrast","accessibility color checker"],
    faqs: [
      { question: "What ratio is required for WCAG AA?", answer: "4.5:1 for normal text and 3:1 for large text." },
    ],
  },

  // ── Text & Writing (10) ───────────────────────────────────
  {
    name: "Word Counter", slug: "word-counter", category: "Text & Writing",
    desc: "Count words, characters and reading time", free: true,
    metaTitle: "Word Counter Online Free — Character & Word Count | GriffinKit",
    metaDescription: "Count words, characters, sentences and reading time instantly. Free online word counter — no sign-up, in browser. — GriffinKit",
    keywords: ["GriffinKit word counter","word counter online free","character counter online"],
    faqs: [
      { question: "How is reading time calculated?", answer: "Estimated at 200 words per minute." },
    ],
  },
  {
    name: "Case Converter", slug: "case-converter", category: "Text & Writing",
    desc: "Convert text between cases instantly", free: true,
    metaTitle: "Case Converter Online Free — Text Case Changer | GriffinKit",
    metaDescription: "Convert text between uppercase, lowercase, title case and more. Free case converter — no sign-up, instant results. — GriffinKit",
    keywords: ["GriffinKit case converter","case converter online free","text case converter"],
    faqs: [
      { question: "Which case formats are supported?", answer: "UPPERCASE, lowercase, Title Case, Sentence case, camelCase, and snake_case." },
    ],
  },
  {
    name: "Lorem Ipsum Generator", slug: "lorem-ipsum", category: "Text & Writing",
    desc: "Generate placeholder paragraphs, sentences & words", free: true,
    metaTitle: "Lorem Ipsum Generator Online Free | GriffinKit",
    metaDescription: "Generate customizable Lorem Ipsum placeholder text by paragraphs, sentences, or words instantly. — GriffinKit",
    keywords: ["lorem ipsum generator","placeholder text","dummy text generator"],
    faqs: [
      { question: "Can I choose paragraphs or words?", answer: "Yes, switch between paragraphs, sentences, and words." },
    ],
  },
  {
    name: "Slug Generator", slug: "slug-generator", category: "Text & Writing",
    desc: "Convert titles into clean URL-friendly slugs", free: true,
    metaTitle: "URL Slug Generator Online — Clean SEO Slugs",
    metaDescription: "Convert any title, heading, or phrase into a clean, SEO-friendly URL slug with custom separators. 100% free, instant, and runs in your browser.",
    keywords: ["slug generator","url slug generator","seo slug maker","url slug online","clean url converter"],
    faqs: [
      { question: "Does it handle accents and special characters?", answer: "Yes, accents are normalized and special characters stripped." },
    ],
  },
  {
    name: "Duplicate Line Remover", slug: "remove-duplicate-lines", category: "Text & Writing",
    desc: "Remove duplicate and empty lines from text", free: true,
    metaTitle: "Remove Duplicate Lines Online Free | GriffinKit",
    metaDescription: "Clean up lists by removing duplicate lines, trimming whitespace, and stripping empty lines locally. — GriffinKit",
    keywords: ["remove duplicate lines","deduplicate text","unique lines"],
    faqs: [
      { question: "Is case sensitivity configurable?", answer: "Yes, toggle case-sensitive matching." },
    ],
  },
  {
    name: "Line Sorter", slug: "sort-lines", category: "Text & Writing",
    desc: "Sort lines alphabetically, numerically, or randomly", free: true,
    metaTitle: "Sort Lines Online Free — Alphabetical & Numeric | GriffinKit",
    metaDescription: "Sort text lines A-Z, Z-A, numerically, by length, or shuffle randomly in your browser. — GriffinKit",
    keywords: ["sort lines","alphabetize text","line sorter online"],
    faqs: [
      { question: "Can it sort numbers properly?", answer: "Yes, choose Numeric sort for natural number ordering." },
    ],
  },
  {
    name: "Find & Replace", slug: "find-and-replace", category: "Text & Writing",
    desc: "Bulk find and replace with regex support", free: true,
    metaTitle: "Find and Replace Text Online Free | GriffinKit",
    metaDescription: "Search and replace text in bulk with plain text or regular expressions and case-sensitivity options. — GriffinKit",
    keywords: ["find and replace","regex replace","bulk text replace"],
    faqs: [
      { question: "Does it support regular expressions?", answer: "Yes, toggle Regex mode anytime." },
    ],
  },
  {
    name: "Text Reverser", slug: "text-reverser", category: "Text & Writing",
    desc: "Reverse characters, words, or lines", free: true,
    metaTitle: "Text Reverser Online Free | GriffinKit",
    metaDescription: "Reverse text by characters, words, or lines instantly in your browser. — GriffinKit",
    keywords: ["text reverser","reverse string","backwards text"],
    faqs: [
      { question: "Does it handle emojis properly?", answer: "Yes, it reverses grapheme-safely." },
    ],
  },
  {
    name: "Markdown Table Generator", slug: "markdown-table-generator", category: "Text & Writing",
    desc: "Visual editor for clean Markdown tables", free: true,
    metaTitle: "Markdown Table Generator Online Free | GriffinKit",
    metaDescription: "Build Markdown tables visually with dynamic rows, columns, and column alignment options. — GriffinKit",
    keywords: ["markdown table generator","md table maker","markdown table editor"],
    faqs: [
      { question: "Can I align columns?", answer: "Yes, set left, center, or right alignment per column." },
    ],
  },
  {
    name: "Text-to-Speech Reader", slug: "text-to-speech", category: "Text & Writing",
    desc: "Listen to pasted text using browser voices", free: true,
    metaTitle: "Text to Speech Reader Online Free | GriffinKit",
    metaDescription: "Read text aloud using your browser's built-in SpeechSynthesis voices with speed and pitch controls. — GriffinKit",
    keywords: ["text to speech","tts online","read text aloud"],
    faqs: [
      { question: "Is any audio sent to a server?", answer: "No, it uses your device's built-in speech synthesis." },
    ],
  },

  // ── Converter & Data (9) ──────────────────────────────────

  {
    name: "JSON to CSV Converter", slug: "json-to-csv", category: "Converter & Data",
    desc: "Convert JSON arrays into downloadable CSVs", free: true,
    metaTitle: "JSON to CSV Converter Online Free | GriffinKit",
    metaDescription: "Convert JSON arrays to CSV spreadsheets with nested object flattening and instant download. — GriffinKit",
    keywords: ["json to csv","convert json to csv","json csv converter"],
    faqs: [
      { question: "Does it flatten nested objects?", answer: "Yes, nested keys are flattened with dot notation." },
    ],
  },
  {
    name: "CSV to JSON Converter", slug: "csv-to-json", category: "Converter & Data",
    desc: "Parse CSV data into formatted JSON", free: true,
    metaTitle: "CSV to JSON Converter Online Free | GriffinKit",
    metaDescription: "Convert CSV files or text into clean JSON arrays with header and type inference options. — GriffinKit",
    keywords: ["csv to json","convert csv to json","csv parser online"],
    faqs: [
      { question: "Does it handle quoted commas?", answer: "Yes, it follows RFC-4180 CSV quoting rules." },
    ],
  },
  {
    name: "JSON ↔ YAML Converter", slug: "json-yaml-converter", category: "Converter & Data",
    desc: "Convert between JSON and YAML formats", free: true,
    metaTitle: "JSON to YAML & YAML to JSON Converter | GriffinKit",
    metaDescription: "Convert configuration files between JSON and YAML bidirectionally in your browser. — GriffinKit",
    keywords: ["json to yaml","yaml to json","yaml converter"],
    faqs: [
      { question: "Is it bidirectional?", answer: "Yes, convert JSON to YAML or YAML to JSON." },
    ],
  },
  {
    name: "XML Formatter & JSON Converter", slug: "xml-formatter", category: "Converter & Data",
    desc: "Format, minify, or convert XML to JSON", free: true,
    metaTitle: "XML Formatter & XML to JSON Converter | GriffinKit",
    metaDescription: "Beautify, minify, validate, or convert XML documents to JSON locally in your browser. — GriffinKit",
    keywords: ["xml formatter","xml to json","beautify xml"],
    faqs: [
      { question: "Can it convert XML to JSON?", answer: "Yes, with one click." },
    ],
  },
  {
    name: "Number Base Converter", slug: "number-base-converter", category: "Converter & Data",
    desc: "Convert Binary, Octal, Decimal & Hex", free: true,
    metaTitle: "Number Base Converter — Binary Octal Decimal Hex | GriffinKit",
    metaDescription: "Convert numbers between Binary, Octal, Decimal, and Hexadecimal in real time. — GriffinKit",
    keywords: ["number base converter","binary to hex","decimal to binary"],
    faqs: [
      { question: "Which bases are supported?", answer: "Binary (2), Octal (8), Decimal (10), and Hexadecimal (16)." },
    ],
  },
  {
    name: "Unit Converter", slug: "unit-converter", category: "Converter & Data",
    desc: "Convert length, weight, temperature & data", free: true,
    metaTitle: "Unit Converter Online Free — Metric & Imperial | GriffinKit",
    metaDescription: "Convert length, weight, temperature, area, volume, and data storage units instantly. — GriffinKit",
    keywords: ["unit converter","metric converter","temperature converter"],
    faqs: [
      { question: "Which unit categories are included?", answer: "Length, Weight, Temperature, Area, Volume, and Data Storage." },
    ],
  },
  {
    name: "Morse Code Translator", slug: "morse-code-translator", category: "Converter & Data",
    desc: "Translate text to Morse code with audio", free: true,
    metaTitle: "Morse Code Translator Online Free with Audio | GriffinKit",
    metaDescription: "Translate text to Morse code and back, with built-in Web Audio beep playback. — GriffinKit",
    keywords: ["morse code translator","text to morse","morse audio"],
    faqs: [
      { question: "Can I listen to the Morse code?", answer: "Yes, click Play Audio to hear it via Web Audio." },
    ],
  },
  {
    name: "Roman Numeral Converter", slug: "roman-numeral-converter", category: "Converter & Data",
    desc: "Convert between numbers and Roman numerals", free: true,
    metaTitle: "Roman Numeral Converter Online Free | GriffinKit",
    metaDescription: "Convert integers (1–3999) to Roman numerals and Roman numerals back to numbers. — GriffinKit",
    keywords: ["roman numeral converter","number to roman","roman to number"],
    faqs: [
      { question: "What range is supported?", answer: "Standard Roman numerals from 1 to 3999." },
    ],
  },

  // ── Date, Time & Math (8) ─────────────────────────────────
  {
    name: "Timestamp Converter", slug: "timestamp-converter", category: "Date, Time & Math",
    desc: "Convert Unix timestamps to human readable dates", free: true,
    metaTitle: "Unix Timestamp & Milliseconds to Date Converter",
    metaDescription: "Convert Unix timestamps and milliseconds to human-readable dates (UTC & local) and back instantly. Free epoch time converter in your browser.",
    keywords: ["unix timestamp converter","milliseconds to date online","epoch time converter","timestamp to date"],
    faqs: [
      { question: "Does this support milliseconds?", answer: "Yes, seconds and milliseconds are both supported." },
    ],
  },
  {
    name: "Timezone Converter", slug: "timezone-converter", category: "Date, Time & Math",
    desc: "Compare times across world timezones", free: true,
    metaTitle: "World Timezone Converter Online Free | GriffinKit",
    metaDescription: "Compare current or custom times across major world timezones simultaneously. — GriffinKit",
    keywords: ["timezone converter","world clock","time difference"],
    faqs: [
      { question: "Does it account for Daylight Saving Time?", answer: "Yes, using the browser's Intl.DateTimeFormat API." },
    ],
  },
  {
    name: "Date & Age Calculator", slug: "date-calculator", category: "Date, Time & Math",
    desc: "Calculate exact age and days between dates", free: true,
    metaTitle: "Date Difference & Age Calculator Online Free | GriffinKit",
    metaDescription: "Calculate exact years, months, days, and weeks between any two dates or from a birth date. — GriffinKit",
    keywords: ["date calculator","age calculator","days between dates"],
    faqs: [
      { question: "Does it show next birthday countdown?", answer: "Yes, in Age mode." },
    ],
  },
  {
    name: "Percentage Calculator", slug: "percentage-calculator", category: "Date, Time & Math",
    desc: "Solve percentage, ratio & change problems", free: true,
    metaTitle: "Percentage Calculator Online Free | GriffinKit",
    metaDescription: "Calculate X% of Y, percentage change, and percentage increase or decrease instantly. — GriffinKit",
    keywords: ["percentage calculator","percent change","calculate percentage"],
    faqs: [
      { question: "What calculations are included?", answer: "X% of Y, X is what % of Y, % change, and increase/decrease by %." },
    ],
  },
  {
    name: "Aspect Ratio Calculator", slug: "aspect-ratio-calculator", category: "Date, Time & Math",
    desc: "Calculate and scale 16:9, 4:3 & custom ratios", free: true,
    metaTitle: "Aspect Ratio Calculator — Resize & Scale 16:9",
    metaDescription: "Simplify aspect ratios and calculate proportional width or height (like 1080x608, 1920x1080, 16:9, 4:3) for images and video in your browser.",
    keywords: ["aspect ratio calculator","16:9 calculator","image ratio calculator","video resolution scaler","1080x608 aspect ratio"],
    faqs: [
      { question: "Are common presets included?", answer: "Yes: 16:9, 4:3, 1:1, 9:16, 21:9, and 3:2." },
    ],
  },
  {
    name: "Pomodoro Timer", slug: "pomodoro-timer", category: "Date, Time & Math",
    desc: "Focus timer with work/break intervals & chime", free: true,
    metaTitle: "Pomodoro & Focus Timer Online Free | GriffinKit",
    metaDescription: "Stay productive with a 25/5/15 Pomodoro timer, session counter, and audio chime. — GriffinKit",
    keywords: ["pomodoro timer","focus timer","study timer"],
    faqs: [
      { question: "Does it play a sound when done?", answer: "Yes, a gentle Web Audio chime plays when a session finishes." },
    ],
  },
  {
    name: "Stopwatch & Lap Timer", slug: "stopwatch", category: "Date, Time & Math",
    desc: "High-precision stopwatch with lap splits", free: true,
    metaTitle: "Online Stopwatch & Lap Timer Free | GriffinKit",
    metaDescription: "Millisecond-accurate stopwatch with lap recording and split times in your browser. — GriffinKit",
    keywords: ["online stopwatch","lap timer","millisecond stopwatch"],
    faqs: [
      { question: "How accurate is the stopwatch?", answer: "It uses performance.now() for high-precision timing." },
    ],
  },
  {
    name: "Random Picker & Dice", slug: "random-picker", category: "Date, Time & Math",
    desc: "Random numbers, coin flip, dice & list picker", free: true,
    metaTitle: "Random Number, Coin, Dice & List Picker | GriffinKit",
    metaDescription: "Generate random numbers, flip a coin, roll polyhedral dice, or pick a random item from a list. — GriffinKit",
    keywords: ["random picker","dice roller","coin flip","random number generator"],
    faqs: [
      { question: "Is it truly random?", answer: "Yes, powered by crypto.getRandomValues()." },
    ],
  },

  // ── Additional 30 Top-Searched Client-Side Tools (100 Total) ──
  {
    name: "JSON to TypeScript", slug: "json-to-typescript", category: "Developer",
    desc: "Convert JSON objects into TypeScript interfaces", free: true,
    metaTitle: "JSON to TypeScript Generator — Instant, Free & No Sign-Up | GriffinKit",
    metaDescription: "Paste JSON and get clean TypeScript interfaces in 1 second. 100% client-side, zero uploads, free forever. — GriffinKit",
    keywords: ["json to typescript","json to ts interface","typescript generator"],
    faqs: [{ question: "Does it handle nested objects?", answer: "Yes, nested objects are converted into clean typed interfaces." }],
  },
  {
    name: "Chmod Calculator", slug: "chmod-calculator", category: "Developer",
    desc: "Calculate Linux file permissions (octal & symbolic)", free: true,
    metaTitle: "Linux Chmod & Permissions Calculator Online",
    metaDescription: "Calculate Linux file permissions and rights (chmod 755, 644, octal & symbolic) visually in seconds. Free, private, and 100% client-side.",
    keywords: ["chmod calculator","linux permissions calculator","linux rights calculator","chmod 755","octal permissions"],
    faqs: [{ question: "Does it show both octal and symbolic?", answer: "Yes, both update live as you toggle checkboxes." }],
  },
  {
    name: "HTTP Status Codes", slug: "http-status-codes", category: "Developer",
    desc: "Searchable reference for all HTTP status codes", free: true,
    metaTitle: "HTTP Status Codes Lookup — Instant 1xx–5xx Reference | GriffinKit",
    metaDescription: "Search every HTTP status code (200, 301, 404, 502) with clear explanations and use cases. — GriffinKit",
    keywords: ["http status codes","http error codes","404 500 status"],
    faqs: [{ question: "Are all 1xx–5xx codes included?", answer: "Yes, filter by category or search by code/name." }],
  },
  {
    name: "UTM Link Builder", slug: "utm-builder", category: "Developer",
    desc: "Build campaign tracking URLs with UTM tags", free: true,
    metaTitle: "UTM Link Builder — Free Campaign URL Generator (No Sign-Up) | GriffinKit",
    metaDescription: "Create clean Google Analytics UTM tracking URLs in seconds. 100% free and private. — GriffinKit",
    keywords: ["utm builder","utm link generator","campaign url builder"],
    faqs: [{ question: "Which UTM parameters are supported?", answer: "utm_source, utm_medium, utm_campaign, utm_term, and utm_content." }],
  },
  {
    name: "Meta Tag Generator", slug: "meta-tag-generator", category: "Developer",
    desc: "Generate SEO meta, Open Graph & Twitter tags", free: true,
    metaTitle: "SEO Meta Tag & Open Graph Generator — Boost Clicks | GriffinKit",
    metaDescription: "Generate complete HTML meta, Open Graph, and Twitter Card tags with live SERP preview. Free, instant. — GriffinKit",
    keywords: ["meta tag generator","open graph generator","seo meta tags"],
    faqs: [{ question: "Does it include Open Graph and Twitter tags?", answer: "Yes, all standard social and SEO tags are generated." }],
  },
  {
    name: "JWT Generator", slug: "jwt-generator", category: "Security & Crypto",
    desc: "Sign HS256 JSON Web Tokens in your browser", free: true,
    metaTitle: "JWT Token Generator (HS256) — 100% Private & Client-Side | GriffinKit",
    metaDescription: "Create and sign HS256 JWT tokens locally using Web Crypto. Your secret key never leaves your browser. — GriffinKit",
    keywords: ["jwt generator","create jwt token","hs256 jwt"],
    faqs: [{ question: "Is my secret key sent to a server?", answer: "Never. Signing uses your browser's Web Crypto API." }],
  },
  {
    name: "ROT13 & Caesar Cipher", slug: "rot13-caesar-cipher", category: "Security & Crypto",
    desc: "Encode and decode ROT13 and Caesar ciphers", free: true,
    metaTitle: "ROT13 & Caesar Cipher Decoder — Instant & Free | GriffinKit",
    metaDescription: "Encrypt or decrypt text with ROT13 or any custom Caesar shift (1–25) instantly in your browser. — GriffinKit",
    keywords: ["rot13","caesar cipher","cipher decoder"],
    faqs: [{ question: "Can I choose custom shifts?", answer: "Yes, any shift from 1 to 25 plus one-click ROT13." }],
  },
  {
    name: "CRC32 Checksum", slug: "crc32-checksum", category: "Security & Crypto",
    desc: "Calculate CRC32 checksums for text or files", free: true,
    metaTitle: "CRC32 Checksum Calculator — Instant Text & File Hash | GriffinKit",
    metaDescription: "Compute CRC32 checksums for any text or local file in milliseconds. Zero uploads, 100% client-side. — GriffinKit",
    keywords: ["crc32 calculator","crc32 checksum","file checksum"],
    faqs: [{ question: "Can I check a file's CRC32?", answer: "Yes, drop any file to compute its CRC32 locally." }],
  },
  {
    name: "Wi-Fi QR Generator", slug: "wifi-qr-generator", category: "Security & Crypto",
    desc: "Create scannable Wi-Fi QR codes for guests", free: true,
    metaTitle: "Wi-Fi QR Code Generator — Instant, Private & Free | GriffinKit",
    metaDescription: "Generate a scannable Wi-Fi QR code for WPA/WEP networks locally. Your password never leaves your device. — GriffinKit",
    keywords: ["wifi qr code","wifi qr generator","share wifi qr"],
    faqs: [{ question: "Is my Wi-Fi password safe?", answer: "Yes, the QR code is generated 100% locally in your browser." }],
  },
  {
    name: "PDF Text Extractor", slug: "pdf-text-extractor", category: "PDF",
    desc: "Extract all text from PDFs locally in browser", free: true,
    metaTitle: "PDF to Text Extractor — Zero Upload, 100% Free | GriffinKit",
    metaDescription: "Extract selectable text from any PDF page-by-page without uploading your file. Fast, private, free. — GriffinKit",
    keywords: ["pdf to text","extract text from pdf","pdf text extractor"],
    faqs: [{ question: "Are my PDFs uploaded?", answer: "No, extraction runs locally via pdfjs-dist." }],
  },
  {
    name: "PDF Page & Info Inspector", slug: "pdf-page-counter", category: "PDF",
    desc: "Inspect PDF page count, size & dimensions", free: true,
    metaTitle: "PDF Page Counter & Inspector — Instant & Private | GriffinKit",
    metaDescription: "Check exact PDF page count, file size, metadata, and per-page dimensions locally in your browser. — GriffinKit",
    keywords: ["pdf page counter","pdf inspector","pdf dimensions"],
    faqs: [{ question: "Does it show page dimensions?", answer: "Yes, in points, inches, and millimeters." }],
  },
  {
    name: "Markdown to PDF", slug: "markdown-to-pdf", category: "PDF",
    desc: "Convert Markdown documents to clean PDFs", free: true,
    metaTitle: "Markdown to PDF Converter — Instant, Free & No Sign-Up | GriffinKit",
    metaDescription: "Write or paste Markdown, preview it live, and export a clean PDF locally in one click. — GriffinKit",
    keywords: ["markdown to pdf","md to pdf","convert markdown to pdf"],
    faqs: [{ question: "Can I customize page size?", answer: "Yes, choose A4 or Letter and portrait/landscape." }],
  },
  {
    name: "Color Palette Generator", slug: "color-palette-generator", category: "Image & Design",
    desc: "Generate harmonious 5-color palettes", free: true,
    metaTitle: "Color Palette Generator — Instant Harmonies & CSS Export | GriffinKit",
    metaDescription: "Generate analogous, complementary, triadic, and monochromatic palettes with one-click CSS export. — GriffinKit",
    keywords: ["color palette generator","color harmony","css color palette"],
    faqs: [{ question: "Can I export as CSS variables?", answer: "Yes, copy all 5 colors as CSS custom properties." }],
  },
  {
    name: "PX to REM Converter", slug: "px-to-rem-converter", category: "Image & Design",
    desc: "Convert CSS px, rem, and em units instantly", free: true,
    metaTitle: "CSS PX to REM Converter — Instant Unit Tool",
    metaDescription: "Convert CSS pixels (px) to rem and em (and back) with a customizable root font size, live text preview, and quick reference table. Free and instant.",
    keywords: ["px to rem","rem to px","css unit converter","px to em converter"],
    faqs: [
      { question: "How do you convert px to rem?", answer: "Divide the pixel value by the root html font-size (default 16px). For example, 24px / 16 = 1.5rem, and 32px / 16 = 2rem." },
      { question: "Can I change the base font size?", answer: "Yes. The default root font size is 16px, and you can customize it to 10px, 14px, 18px, or any value to match your CSS setup." },
      { question: "What is the difference between rem and em?", answer: "rem (root em) is always relative to the root html font-size, while em is relative to the parent element's font-size." },
      { question: "Why use rem instead of px in CSS?", answer: "Using rem respects the user's browser font-size accessibility settings and makes responsive typography easier to scale consistently." },
    ],
  },
  {
    name: "Social Image Size Guide", slug: "aspect-ratio-resizer", category: "Image & Design",
    desc: "Social media image sizes & aspect ratio scaler", free: true,
    metaTitle: "Social Media Image Sizes & Ratio Guide (2026) | GriffinKit",
    metaDescription: "Look up exact dimensions for Instagram, YouTube, X, LinkedIn, and TikTok, plus scale any ratio. — GriffinKit",
    keywords: ["social media image sizes","instagram size","youtube thumbnail size"],
    faqs: [{ question: "Are all major platforms included?", answer: "Yes: Instagram, YouTube, X/Twitter, LinkedIn, and TikTok." }],
  },
  {
    name: "SVG Optimizer", slug: "svg-optimizer", category: "Image & Design",
    desc: "Clean and minify SVG markup locally", free: true,
    metaTitle: "SVG Optimizer & Minifier — Shrink SVGs Instantly | GriffinKit",
    metaDescription: "Strip comments, metadata, and extra whitespace from SVG files in your browser. 100% free. — GriffinKit",
    keywords: ["svg optimizer","minify svg","svg cleaner"],
    faqs: [{ question: "Does it show byte savings?", answer: "Yes, see original vs optimized size and percentage saved." }],
  },
  {
    name: "Placeholder Image Generator", slug: "placeholder-image-generator", category: "Image & Design",
    desc: "Generate custom PNG placeholder images", free: true,
    metaTitle: "Placeholder Image Generator — Custom PNGs Instantly | GriffinKit",
    metaDescription: "Create custom-sized PNG placeholder images with your own colors and text locally via Canvas. — GriffinKit",
    keywords: ["placeholder image generator","dummy image","png placeholder"],
    faqs: [{ question: "Can I download the PNG?", answer: "Yes, download any custom dimension PNG in one click." }],
  },
  {
    name: "Readability Checker", slug: "readability-checker", category: "Text & Writing",
    desc: "Check Flesch-Kincaid reading ease & grade level", free: true,
    metaTitle: "Readability Checker — Instant Flesch-Kincaid Score | GriffinKit",
    metaDescription: "Analyze your writing's Flesch-Kincaid Reading Ease, Grade Level, and reading time locally. — GriffinKit",
    keywords: ["readability checker","flesch kincaid","reading level"],
    faqs: [{ question: "Is my text private?", answer: "Yes, all analysis runs locally in your browser." }],
  },
  {
    name: "Text to Binary Converter", slug: "text-to-binary", category: "Text & Writing",
    desc: "Convert text to 8-bit binary and back", free: true,
    metaTitle: "Text to Binary Converter — Instant UTF-8 & ASCII | GriffinKit",
    metaDescription: "Translate plain text into 8-bit binary code or decode binary back to readable text instantly. — GriffinKit",
    keywords: ["text to binary","binary translator","binary to text"],
    faqs: [{ question: "Does it support UTF-8?", answer: "Yes, full UTF-8 encoding and decoding." }],
  },
  {
    name: "Whitespace Cleaner", slug: "whitespace-cleaner", category: "Text & Writing",
    desc: "Remove extra spaces, tabs & blank lines", free: true,
    metaTitle: "Whitespace & Extra Space Remover — Clean Text Fast | GriffinKit",
    metaDescription: "Strip extra spaces, trim lines, and remove blank lines from messy text in one click. — GriffinKit",
    keywords: ["remove extra spaces","whitespace cleaner","clean text"],
    faqs: [{ question: "Can I remove all line breaks?", answer: "Yes, toggle single-line mode anytime." }],
  },
  {
    name: "JSON String Escape", slug: "json-escape-unescape", category: "Text & Writing",
    desc: "Escape and unescape JSON strings safely", free: true,
    metaTitle: "JSON String Escape & Unescape — Instant & Free | GriffinKit",
    metaDescription: "Escape quotes, newlines, and special characters for JSON strings or unescape them back to text. — GriffinKit",
    keywords: ["json escape","json unescape","escape string for json"],
    faqs: [{ question: "Does it handle newlines and quotes?", answer: "Yes, all JSON special characters are escaped properly." }],
  },
  {
    name: "Word Frequency Counter", slug: "word-frequency-counter", category: "Text & Writing",
    desc: "Analyze word & keyword density in any text", free: true,
    metaTitle: "Keyword & Word Frequency Counter Online",
    metaDescription: "Count word and keyword frequency and check keyword density percentages in any text instantly. Free, private, and runs 100% in your browser.",
    keywords: ["keyword frequency counter","word frequency counter","keyword density checker","most used words"],
    faqs: [
      { question: "Can I ignore common stop words?", answer: "Yes. Toggle stop-word filtering on or off to exclude common words like 'the', 'and', 'is', or 'of' and focus on meaningful keywords." },
      { question: "How is keyword density calculated?", answer: "Keyword density is calculated as (word occurrences / total words) × 100, shown as a percentage alongside each word's exact count." },
      { question: "What is a good keyword density for SEO?", answer: "Most SEO writers aim for 1%–2% for a primary keyword so content reads naturally without keyword stuffing." },
      { question: "Is my text stored or sent to a server?", answer: "No. All word frequency and keyword density analysis runs locally in your browser." },
    ],
  },
  {
    name: "HEX to RGB Converter", slug: "hex-to-rgb", category: "Converter & Data",
    desc: "Convert HEX, RGB, and HSL colors bidirectionally", free: true,
    metaTitle: "HEX to RGB & HSL Converter — Instant Color Values | GriffinKit",
    metaDescription: "Convert HEX color codes to RGB and HSL (and back) with live preview and one-click copy. — GriffinKit",
    keywords: ["hex to rgb","rgb to hex","hsl converter"],
    faqs: [{ question: "Does it support 3-digit HEX?", answer: "Yes, both 3-digit and 6-digit HEX codes work." }],
  },
  {
    name: "Data Size Converter", slug: "data-size-converter", category: "Converter & Data",
    desc: "Convert Bytes, KB, MB, GB, TB & KiB/MiB", free: true,
    metaTitle: "Data Size Converter — Bytes, KB, MB, GB, TB & KiB | GriffinKit",
    metaDescription: "Convert between decimal (KB, MB, GB) and binary (KiB, MiB, GiB) storage units instantly. — GriffinKit",
    keywords: ["data size converter","mb to gb","bytes to mb"],
    faqs: [{ question: "Does it support binary units (KiB/MiB)?", answer: "Yes, both SI decimal and IEC binary units." }],
  },
  {
    name: "Speed Converter", slug: "speed-converter", category: "Converter & Data",
    desc: "Convert MPH, KPH, m/s, Knots & Mach", free: true,
    metaTitle: "Speed Converter — MPH, KPH, Knots & Mach",
    metaDescription: "Convert speeds between MPH, KPH (km/h), m/s, knots, and Mach instantly. Free online speed unit converter — accurate and 100% client-side.",
    keywords: ["speed converter","mph to kph","knots to mph","kph to mph","mach converter"],
    faqs: [{ question: "Which speed units are supported?", answer: "MPH, KPH, m/s, Knots, ft/s, and Mach." }],
  },
  {
    name: "SQL to JSON Converter", slug: "sql-to-json", category: "Converter & Data",
    desc: "Convert SQL INSERTs or tables into JSON", free: true,
    metaTitle: "SQL to JSON Converter — Instant & 100% Client-Side | GriffinKit",
    metaDescription: "Parse SQL INSERT statements or pipe-delimited SQL query results into clean JSON arrays. — GriffinKit",
    keywords: ["sql to json","convert sql to json","sql insert to json"],
    faqs: [{ question: "Which SQL formats work?", answer: "Both INSERT INTO ... VALUES and pipe-delimited ASCII tables." }],
  },
  {
    name: "Loan & EMI Calculator", slug: "loan-emi-calculator", category: "Date, Time & Math",
    desc: "Calculate monthly EMI, interest & schedule", free: true,
    metaTitle: "Loan & Mortgage EMI Calculator — Instant Schedule | GriffinKit",
    metaDescription: "Calculate monthly loan payments, total interest, and full amortization schedule locally. — GriffinKit",
    keywords: ["emi calculator","loan calculator","mortgage calculator"],
    faqs: [{ question: "Does it show an amortization schedule?", answer: "Yes, expand the month-by-month breakdown anytime." }],
  },
  {
    name: "Compound Interest Calculator", slug: "compound-interest-calculator", category: "Date, Time & Math",
    desc: "Project investment growth with compounding", free: true,
    metaTitle: "Compound Interest Calculator — Free Investment Growth | GriffinKit",
    metaDescription: "Calculate compound interest with monthly contributions and year-by-year growth breakdown. — GriffinKit",
    keywords: ["compound interest calculator","investment calculator","savings growth"],
    faqs: [{ question: "Can I add monthly contributions?", answer: "Yes, and choose daily, monthly, quarterly, or annual compounding." }],
  },
  {
    name: "Discount Calculator", slug: "discount-calculator", category: "Date, Time & Math",
    desc: "Calculate sale price, savings & stacked discounts", free: true,
    metaTitle: "Discount & Sale Price Calculator — Instant Savings | GriffinKit",
    metaDescription: "Calculate final sale price, total savings, stacked extra discounts, and sales tax in seconds. — GriffinKit",
    keywords: ["discount calculator","sale price calculator","percent off"],
    faqs: [{ question: "Does it support stacked discounts?", answer: "Yes, add an optional extra % off and sales tax." }],
  },
  {
    name: "BMI Calculator", slug: "bmi-calculator", category: "Date, Time & Math",
    desc: "Calculate Body Mass Index & healthy weight range", free: true,
    metaTitle: "BMI Calculator — Instant Metric & Imperial | GriffinKit",
    metaDescription: "Calculate your Body Mass Index (BMI), WHO category, and healthy weight range in Metric or Imperial. — GriffinKit",
    keywords: ["bmi calculator","body mass index","ideal weight calculator"],
    faqs: [{ question: "Are both Metric and Imperial supported?", answer: "Yes, switch between kg/cm and lbs/ft-in anytime." }],
  },
  {
    name: "Derivative Calculator", slug: "derivative-calculator", category: "Date, Time & Math",
    desc: "Compute symbolic derivatives & slopes step by step", free: true,
    metaTitle: "Derivative Calculator Online — Step-by-Step Differentiation | GriffinKit",
    metaDescription: "Free online derivative calculator — compute symbolic derivatives for polynomials, trig, exp, and ln with step-by-step rules in your browser. — GriffinKit",
    keywords: ["derivative calculator","differentiation calculator","d/dx calculator"],
    faqs: [{ question: "Which functions are supported?", answer: "Polynomials, trig (sin, cos, tan), exponential (e^x), natural log (ln(x)), and 1/x." }],
  },
  {
    name: "Integral Calculator", slug: "integral-calculator", category: "Date, Time & Math",
    desc: "Compute indefinite & definite integrals step by step", free: true,
    metaTitle: "Integral Calculator Online — Definite & Indefinite Integrals | GriffinKit",
    metaDescription: "Free online integral calculator — compute symbolic antiderivatives and definite integrals with step-by-step rules locally in your browser. — GriffinKit",
    keywords: ["integral calculator","integration calculator","definite integral"],
    faqs: [{ question: "Does it compute definite integrals?", answer: "Yes, enter lower and upper bounds to compute the definite integral numerically." }],
  },
  {
    name: "Coin Flip", slug: "coin-flip", category: "Date, Time & Math",
    desc: "Flip a virtual 3D coin online for Heads or Tails", free: true,
    metaTitle: "Coin Flip Online — Virtual Heads or Tails",
    metaDescription: "Flip a virtual 3D coin online for instant Heads or Tails decisions with live session stats. 100% free, fair, and runs in your browser.",
    keywords: ["coin flip online","flip a coin","virtual coin toss","heads or tails"],
    faqs: [{ question: "Is the virtual coin flip fair?", answer: "Yes, each flip uses a uniform 50/50 random generator in your browser." }],
  },
  {
    name: "Dice Roller", slug: "dice-roller", category: "Date, Time & Math",
    desc: "Roll virtual D4, D6, D8, D10, D12 & D20 dice", free: true,
    metaTitle: "Online Dice Roller — Roll D4 to D20 Dice",
    metaDescription: "Roll virtual D4, D6, D8, D10, D12, and D20 dice online with instant totals and multi-dice support. Free, fast, and runs in your browser.",
    keywords: ["dice roller online","roll dice","d20 roller","virtual dice"],
    faqs: [{ question: "Which dice types are supported?", answer: "You can roll D4, D6, D8, D10, D12, and D20 dice, singly or in multiples." }],
  },
  {
    name: "List Randomizer", slug: "list-randomizer", category: "Date, Time & Math",
    desc: "Shuffle a list or pick a random winner online", free: true,
    metaTitle: "List Randomizer & Random Name Picker",
    metaDescription: "Shuffle any list or pick a random winner online with duplicate removal and custom formatting. Free, instant, and runs 100% in your browser.",
    keywords: ["list randomizer","random name picker","shuffle list online","random winner generator"],
    faqs: [{ question: "Can I remove duplicate entries before picking?", answer: "Yes, toggle duplicate removal to ensure every entry has an equal chance." }],
  },
  {
    name: "Random Number Generator", slug: "random-number-generator", category: "Date, Time & Math",
    desc: "Generate random numbers within any range", free: true,
    metaTitle: "Random Number Generator — Custom Min & Max",
    metaDescription: "Generate random numbers within any custom min/max range with roll history. Free online RNG tool — instant, private, and runs in your browser.",
    keywords: ["random number generator","rng online","random integer generator","number picker"],
    faqs: [{ question: "Can I set negative or custom ranges?", answer: "Yes, enter any integer minimum and maximum values to generate a number in that range." }],
  },
];

export const TOOL_CATEGORIES: ToolCategory[] = [
  "Developer",
  "Security & Crypto",
  "PDF",
  "Image & Design",
  "Text & Writing",
  "Converter & Data",
  "Date, Time & Math",
];

export const CATEGORY_COUNTS: Record<ToolCategory, number> = TOOLS.reduce(
  (acc, t) => { acc[t.category] = (acc[t.category] ?? 0) + 1; return acc; },
  {} as Record<ToolCategory, number>
);

export function filterTools(
  tools: Tool[],
  category: ToolCategory | "All",
  query: string
): Tool[] {
  const q = query.trim().toLowerCase();
  return tools.filter((t) => {
    const matchesCategory = category === "All" || t.category === category;
    const matchesQuery    = !q ||
      t.name.toLowerCase().includes(q) ||
      t.desc.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });
}
