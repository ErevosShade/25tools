export type ToolCategory =
  | "Developer"
  | "Security & Crypto"
  | "PDF"
  | "Image & Design"
  | "Text & Writing"
  | "Converter & Data"
  | "Date, Time & Math";

export interface Tool {
  name:            string;
  slug:            string;
  category:        ToolCategory;
  desc:            string;
  free:            boolean;
  metaTitle:       string;
  metaDescription: string;
  keywords:        string[];
}

export const TOOLS: Tool[] = [

  // ── Developer (16) ────────────────────────────────────────
  {
    name: "URL Shortener", slug: "url-shortener", category: "Developer",
    desc: "Shorten long URLs with custom aliases and QR codes", free: true,
    metaTitle: "URL Shortener Online Free — Custom Short Links & QR Codes | GriffinKit",
    metaDescription: "Shorten long URLs with optional custom aliases and instant QR codes. Free online URL shortener — no sign-up required. — GriffinKit",
    keywords: ["GriffinKit url shortener","url shortener online free","custom short url","link shortener"],
  },
  {
    name: "QR Generator", slug: "qr-generator", category: "Developer",
    desc: "Generate QR codes for any URL or text", free: true,
    metaTitle: "QR Code Generator Online — Free PNG Download",
    metaDescription: "Generate custom-size QR codes for any URL, text, or link instantly in your browser. 100% free online QR code generator with crisp PNG download.",
    keywords: ["qr code generator","qr generator online free","create qr code","qr code png"],
  },
  {
    name: "JSON Formatter", slug: "json-formatter", category: "Developer",
    desc: "Format and validate JSON instantly", free: true,
    metaTitle: "JSON Formatter Online Free — Validate & Beautify JSON | GriffinKit",
    metaDescription: "Format, validate and beautify JSON instantly in your browser. Free JSON formatter and validator — no sign-up, no limits. — GriffinKit",
    keywords: ["GriffinKit json formatter","json formatter online free","format json online","json validator online"],
  },
  {
    name: "Regex Tester", slug: "regex-tester", category: "Developer",
    desc: "Test regex patterns with live highlighting", free: true,
    metaTitle: "Regex Tester Online Free — Test Regular Expressions | GriffinKit",
    metaDescription: "Test regex patterns with live match highlighting. Free online regex tester — no sign-up, works instantly in your browser. — GriffinKit",
    keywords: ["GriffinKit regex tester","regex tester online free","test regex online","regular expression tester"],
  },
  {
    name: "Base64 Encoder", slug: "base64-encoder", category: "Developer",
    desc: "Encode and decode Base64 strings", free: true,
    metaTitle: "Base64 Encoder Online Free — Encode & Decode Base64 | GriffinKit",
    metaDescription: "Encode and decode Base64 strings instantly. Free online Base64 encoder and decoder — no sign-up, runs in your browser. — GriffinKit",
    keywords: ["GriffinKit base64 encoder","base64 encoder online free","base64 encode decode online"],
  },
  {
    name: "URL Encoder", slug: "url-encoder", category: "Developer",
    desc: "Encode and decode URLs safely", free: true,
    metaTitle: "URL Encoder & Decoder Online — Free, Instant, No Signup | GriffinKit",
    metaDescription: "Encode and decode URLs online in 1 second. Free URL encoder/decoder — 100% client-side in your browser, zero uploads. — GriffinKit",
    keywords: ["GriffinKit url encoder","url encoder online free","url encode online","url encode decode online"],
  },
  {
    name: "UUID Generator", slug: "uuid-generator", category: "Developer",
    desc: "Generate random UUID v4 strings in bulk", free: true,
    metaTitle: "UUID Generator Online Free — Random UUID v4 Creator | GriffinKit",
    metaDescription: "Generate random UUID v4 strings instantly. Bulk generate up to 100 UUIDs free — no sign-up, runs in your browser. — GriffinKit",
    keywords: ["GriffinKit uuid generator","uuid generator online free","random uuid generator","uuid v4 generator"],
  },
  {
    name: "CSS Minifier", slug: "css-minifier", category: "Developer",
    desc: "Minify and beautify CSS instantly", free: true,
    metaTitle: "CSS Minifier Online Free — Compress & Beautify CSS | GriffinKit",
    metaDescription: "Minify and compress CSS instantly in your browser. Free CSS minifier and beautifier — no sign-up, no limits. — GriffinKit",
    keywords: ["GriffinKit css minifier","css minifier online free","minify css online","css beautifier online"],
  },
  {
    name: "Markdown to HTML", slug: "markdown-to-html", category: "Developer",
    desc: "Convert Markdown to HTML with live preview", free: true,
    metaTitle: "Markdown to HTML Online Free — Live Preview | GriffinKit",
    metaDescription: "Convert Markdown to HTML with live preview. Free online Markdown converter — no sign-up, instant results in browser. — GriffinKit",
    keywords: ["GriffinKit markdown to html","markdown to html converter","md to html online"],
  },
  {
    name: "HTML Formatter & Minifier", slug: "html-formatter", category: "Developer",
    desc: "Format, indent, or minify HTML markup", free: true,
    metaTitle: "HTML Formatter & Minifier Online Free | GriffinKit",
    metaDescription: "Format, beautify, or minify HTML markup instantly in your browser. Free online HTML formatter — no sign-up. — GriffinKit",
    keywords: ["html formatter","html minifier","beautify html online","format html"],
  },
  {
    name: "SQL Formatter", slug: "sql-formatter", category: "Developer",
    desc: "Beautify and indent SQL queries cleanly", free: true,
    metaTitle: "SQL Formatter Online Free — Beautify SQL Queries | GriffinKit",
    metaDescription: "Format and beautify SQL queries with proper indentation and keyword casing. 100% free and client-side. — GriffinKit",
    keywords: ["sql formatter","beautify sql","format sql online","sql pretty print"],
  },
  {
    name: "Text & JSON Diff", slug: "text-diff", category: "Developer",
    desc: "Compare two texts or JSON blocks line by line", free: true,
    metaTitle: "Text & JSON Diff Checker Online Free | GriffinKit",
    metaDescription: "Compare two blocks of text or JSON side by side and highlight differences instantly. Free and 100% client-side. — GriffinKit",
    keywords: ["text diff","json diff","diff checker online","compare text online"],
  },
  {
    name: "URL Parser & Query Builder", slug: "url-parser", category: "Developer",
    desc: "Inspect URL parts and edit query parameters", free: true,
    metaTitle: "URL Parser & Query String Builder Online Free | GriffinKit",
    metaDescription: "Parse URLs into protocol, host, path, and editable query parameters in real time. Free and client-side. — GriffinKit",
    keywords: ["url parser","query string builder","parse url online","url parameters editor"],
  },
  {
    name: "Cron Expression Parser", slug: "cron-parser", category: "Developer",
    desc: "Explain cron schedules and preview next runs", free: true,
    metaTitle: "Cron Expression Parser & Schedule Previewer | GriffinKit",
    metaDescription: "Translate 5-field cron expressions into plain English and preview the next scheduled run times locally. — GriffinKit",
    keywords: ["cron parser","cron expression","crontab generator","cron schedule"],
  },
  {
    name: "HTML Entity Encoder", slug: "html-entity-encoder", category: "Developer",
    desc: "Encode and decode HTML entities safely", free: true,
    metaTitle: "HTML Entity Encoder & Decoder Online Free | GriffinKit",
    metaDescription: "Convert special characters to HTML entities and decode HTML entities back to plain text in your browser. — GriffinKit",
    keywords: ["html entity encoder","html entities decoder","escape html online"],
  },

  // ── Security & Crypto (8) ─────────────────────────────────
  {
    name: "Password Generator", slug: "password-generator", category: "Security & Crypto",
    desc: "Generate strong random passwords instantly", free: true,
    metaTitle: "Password Generator Online Free — Strong Passwords | GriffinKit",
    metaDescription: "Generate strong random passwords instantly. Free password generator — customize length and characters, no sign-up. — GriffinKit",
    keywords: ["GriffinKit password generator","strong password generator","random password generator"],
  },
  {
    name: "JWT Decoder & Encoder", slug: "jwt-reader", category: "Security & Crypto",
    desc: "Decode, inspect & verify JWT tokens instantly", free: true,
    metaTitle: "JWT Decoder, Reader & Encoder Online — Free, No Signup | GriffinKit",
    metaDescription: "Free online JWT decoder & token reader — decode and inspect JWT tokens instantly. Runs 100% in your browser, zero uploads. — GriffinKit",
    keywords: ["GriffinKit jwt decoder","jwt reader","token reader","jwt token reader","jwt decode online","jwt decoder online free"],
  },
  {
    name: "Hash Generator", slug: "hash-generator", category: "Security & Crypto",
    desc: "Generate SHA-1, SHA-256, SHA-384 & SHA-512 hashes", free: true,
    metaTitle: "Hash Generator Online Free — SHA-256 & SHA-512 | GriffinKit",
    metaDescription: "Compute SHA-1, SHA-256, SHA-384, and SHA-512 cryptographic hashes locally using Web Crypto. — GriffinKit",
    keywords: ["hash generator","sha256 generator","sha512 hash online"],
  },
  {
    name: "HMAC Generator", slug: "hmac-generator", category: "Security & Crypto",
    desc: "Generate keyed HMAC signatures for APIs", free: true,
    metaTitle: "HMAC Generator Online Free — SHA-256 & SHA-512 | GriffinKit",
    metaDescription: "Generate HMAC signatures with a secret key in Hex or Base64 using Web Crypto. 100% client-side. — GriffinKit",
    keywords: ["hmac generator","hmac sha256","api signature generator"],
  },
  {
    name: "Password Strength Checker", slug: "password-strength", category: "Security & Crypto",
    desc: "Analyze password entropy and crack time", free: true,
    metaTitle: "Password Strength Checker Online Free | GriffinKit",
    metaDescription: "Check password entropy, character pool size, and estimated crack time locally in your browser. — GriffinKit",
    keywords: ["password strength checker","password entropy","test password strength"],
  },
  {
    name: "AES Text Encryptor", slug: "aes-encryptor", category: "Security & Crypto",
    desc: "Encrypt and decrypt text with AES-256-GCM", free: true,
    metaTitle: "AES-256-GCM Text Encryptor & Decryptor Online | GriffinKit",
    metaDescription: "Encrypt and decrypt sensitive text with a passphrase using AES-256-GCM and PBKDF2 in your browser. — GriffinKit",
    keywords: ["aes encryptor","aes-gcm online","encrypt text online"],
  },
  {
    name: "Token & API Key Generator", slug: "token-generator", category: "Security & Crypto",
    desc: "Generate secure hex, base64url & API tokens", free: true,
    metaTitle: "Random Token & API Key Generator Online Free | GriffinKit",
    metaDescription: "Generate cryptographically secure random tokens and API keys in Hex, Base64URL, or Alphanumeric formats. — GriffinKit",
    keywords: ["token generator","api key generator","random hex token"],
  },
  {
    name: "Passphrase Generator", slug: "passphrase-generator", category: "Security & Crypto",
    desc: "Generate memorable Diceware passphrases", free: true,
    metaTitle: "Diceware Passphrase Generator Online Free | GriffinKit",
    metaDescription: "Create strong, memorable multi-word passphrases locally using cryptographic randomness. — GriffinKit",
    keywords: ["passphrase generator","diceware generator","memorable password"],
  },

  // ── PDF (10) ──────────────────────────────────────────────
  {
    name: "PDF Compressor", slug: "pdf-compressor", category: "PDF",
    desc: "Reduce PDF size by adjusting page resolution and image quality", free: true,
    metaTitle: "Compress PDF Online Free — Reduce PDF Size | GriffinKit",
    metaDescription: "Compress PDF files online for free with Low, Medium, or High presets, grayscale mode, and instant size preview. 100% private, runs in your browser.",
    keywords: ["compress pdf online free", "reduce pdf size", "pdf compressor", "GriffinKit pdf compressor"],
  },
  {
    name: "PDF Merger", slug: "pdf-merger", category: "PDF",
    desc: "Merge multiple PDFs into one file", free: true,
    metaTitle: "PDF Merger Online Free — Combine PDF Files | GriffinKit",
    metaDescription: "Reorder and combine multiple PDF files in your browser. Download the merged document without uploading your files or signing up.",
    keywords: ["GriffinKit pdf merger","pdf merger online free","combine pdf files online"],
  },
  {
    name: "PageTrim", slug: "page-trim", category: "PDF",
    desc: "Remove specific pages from a PDF visually", free: true,
    metaTitle: "PageTrim Online Free — Remove PDF Pages Instantly | GriffinKit",
    metaDescription: "Upload a PDF, preview all pages and remove what you don't need. Free PDF page remover — no sign-up, no limits. — GriffinKit",
    keywords: ["GriffinKit pagetrim","remove pages from pdf online free","delete pdf pages online"],
  },
  {
    name: "Images to PDF", slug: "images-to-pdf", category: "PDF",
    desc: "Convert multiple images into a single PDF", free: true,
    metaTitle: "Images to PDF Online Free — JPG PNG to PDF | GriffinKit",
    metaDescription: "Convert multiple images to a PDF instantly. Free JPG and PNG to PDF converter — no sign-up, no limits, in browser. — GriffinKit",
    keywords: ["GriffinKit images to pdf","images to pdf online free","jpg to pdf online free"],
  },
  {
    name: "Word to PDF", slug: "word-to-pdf", category: "PDF",
    desc: "Convert DOCX Word documents to PDF in browser", free: true,
    metaTitle: "Word to PDF Online Free — DOCX to PDF Converter | GriffinKit",
    metaDescription: "Convert Word documents to PDF instantly. Free DOCX to PDF converter — no sign-up, no file size limit, in browser. — GriffinKit",
    keywords: ["GriffinKit word to pdf","word to pdf online free","docx to pdf converter"],
  },
  {
    name: "PDF Splitter", slug: "pdf-splitter", category: "PDF",
    desc: "Split a PDF by page ranges or individual pages", free: true,
    metaTitle: "PDF Splitter Online Free — Extract PDF Pages | GriffinKit",
    metaDescription: "Split PDF files into individual pages or extract custom page ranges locally in your browser. — GriffinKit",
    keywords: ["pdf splitter","split pdf online","extract pdf pages"],
  },
  {
    name: "PDF Page Rotator", slug: "pdf-rotator", category: "PDF",
    desc: "Rotate PDF pages 90°, 180°, or 270°", free: true,
    metaTitle: "PDF Page Rotator Online Free — Rotate PDFs | GriffinKit",
    metaDescription: "Rotate all or specific pages in a PDF document by 90, 180, or 270 degrees locally. — GriffinKit",
    keywords: ["pdf rotator","rotate pdf online","rotate pdf pages"],
  },
  {
    name: "PDF to Images", slug: "pdf-to-images", category: "PDF",
    desc: "Render PDF pages as PNG or JPG images", free: true,
    metaTitle: "PDF to Images Online Free — PDF to PNG & JPG | GriffinKit",
    metaDescription: "Convert PDF pages into high-resolution PNG or JPG images directly in your browser. — GriffinKit",
    keywords: ["pdf to images","pdf to png","pdf to jpg online"],
  },
  {
    name: "PDF Metadata Editor", slug: "pdf-metadata-editor", category: "PDF",
    desc: "View and edit PDF title, author & keywords", free: true,
    metaTitle: "PDF Metadata Editor Online Free | GriffinKit",
    metaDescription: "Inspect and update PDF metadata fields including Title, Author, Subject, and Keywords locally. — GriffinKit",
    keywords: ["pdf metadata editor","edit pdf properties","pdf author editor"],
  },
  {
    name: "PDF Watermark", slug: "pdf-watermark", category: "PDF",
    desc: "Add custom text watermarks to PDF pages", free: true,
    metaTitle: "PDF Watermark Online Free — Stamp Text on PDF | GriffinKit",
    metaDescription: "Add customizable text watermarks with custom opacity, angle, and color to any PDF locally. — GriffinKit",
    keywords: ["pdf watermark","add watermark to pdf","stamp pdf online"],
  },
  {
    name: "PDF Page Numberer", slug: "pdf-page-numbers", category: "PDF",
    desc: "Add page numbers to any PDF document", free: true,
    metaTitle: "PDF Page Numberer Online Free — Number PDF Pages | GriffinKit",
    metaDescription: "Add customizable page numbers to PDFs with position and format options, 100% client-side. — GriffinKit",
    keywords: ["pdf page numbers","add page numbers to pdf","number pdf pages"],
  },
  {
    name: "PDF Password Remover", slug: "pdf-unlock", category: "PDF",
    desc: "Unlock and remove password protection from PDFs locally", free: true,
    metaTitle: "PDF Password Remover Online Free — Unlock PDF | GriffinKit",
    metaDescription: "Remove password protection and restrictions from PDF files 100% client-side in your browser. No upload, no server, instant download. — GriffinKit",
    keywords: ["pdf password remover","unlock pdf","remove pdf password","decrypt pdf online"],
  },

  // ── Image & Design (12) ───────────────────────────────────
  {
    name: "Image Compressor", slug: "image-compressor", category: "Image & Design",
    desc: "Compress JPG, PNG and WebP files", free: true,
    metaTitle: "Image Compressor Online — Shrink JPG, PNG & WebP",
    metaDescription: "Compress JPG, PNG, and WebP images up to 80% smaller right in your browser. Batch compress up to 20 files at once — 100% free, private, no uploads.",
    keywords: ["image compressor","compress image online","reduce image size","jpg png webp compressor"],
  },
  {
    name: "Image to Base64", slug: "image-to-base64", category: "Image & Design",
    desc: "Convert images to Base64 strings and data URIs", free: true,
    metaTitle: "Image to Base64 Online Free — Encode Images | GriffinKit",
    metaDescription: "Convert images to Base64 strings instantly. Get raw Base64, data URI or HTML format free — no sign-up, in browser. — GriffinKit",
    keywords: ["GriffinKit image to base64","image to base64 online free","convert image to base64"],
  },
  {
    name: "Color Picker", slug: "color-picker", category: "Image & Design",
    desc: "Pick colors and convert between formats", free: true,
    metaTitle: "Color Picker Online Free — HEX RGB HSL Converter | GriffinKit",
    metaDescription: "Pick colors and convert between HEX, RGB and HSL instantly. Free online color picker — no sign-up, runs in your browser. — GriffinKit",
    keywords: ["GriffinKit color picker","color picker online free","hex color picker online"],
  },
  {
    name: "Image Resizer", slug: "image-resizer", category: "Image & Design",
    desc: "Resize images by pixels or percentage", free: true,
    metaTitle: "Image Resizer Online Free — Resize Photos | GriffinKit",
    metaDescription: "Resize JPG, PNG, and WebP images by exact dimensions or percentage with aspect ratio lock. — GriffinKit",
    keywords: ["image resizer","resize image online","photo resizer"],
  },
  {
    name: "Image Cropper", slug: "image-cropper", category: "Image & Design",
    desc: "Crop images with preset aspect ratios", free: true,
    metaTitle: "Image Cropper Online Free — Crop Photos | GriffinKit",
    metaDescription: "Crop images interactively with 1:1, 16:9, 4:3, or free aspect ratios locally in your browser. — GriffinKit",
    keywords: ["image cropper","crop image online","photo cropper"],
  },
  {
    name: "Image Format Converter", slug: "image-converter", category: "Image & Design",
    desc: "Convert between PNG, JPG, and WebP", free: true,
    metaTitle: "Image Format Converter Online Free — PNG JPG WebP | GriffinKit",
    metaDescription: "Convert images between PNG, JPG, and WebP formats instantly in your browser. — GriffinKit",
    keywords: ["image converter","png to jpg","webp to png","jpg to webp"],
  },
  {
    name: "PSD to JPG & PNG Converter", slug: "psd-converter", category: "Image & Design",
    desc: "Convert PSD files to JPG or PNG and export layers", free: true,
    metaTitle: "PSD to JPG & PNG Converter",
    metaDescription: "Convert Photoshop PSD files to JPG, PNG, or WebP and preview or export individual layers locally in your browser without uploading files.",
    keywords: ["psd to jpg","psd to png","psd converter","convert psd online","psd layer extractor","psd viewer online"],
  },
  {
    name: "Image Filters", slug: "image-filters", category: "Image & Design",
    desc: "Apply grayscale, sepia, blur & brightness", free: true,
    metaTitle: "Image Filters & Adjustments Online Free | GriffinKit",
    metaDescription: "Adjust brightness, contrast, saturation, blur, grayscale, and sepia on images locally. — GriffinKit",
    keywords: ["image filters","photo editor online","grayscale image"],
  },
  {
    name: "SVG to PNG Converter", slug: "svg-to-png", category: "Image & Design",
    desc: "Render SVG code or files to PNG", free: true,
    metaTitle: "SVG to PNG Converter Online Free | GriffinKit",
    metaDescription: "Convert SVG files or raw SVG markup into high-resolution PNG images at custom scales. — GriffinKit",
    keywords: ["svg to png","convert svg to png","svg renderer"],
  },
  {
    name: "Favicon Generator", slug: "favicon-generator", category: "Image & Design",
    desc: "Generate 16x16 to 512x512 app icons", free: true,
    metaTitle: "Favicon Generator Online Free — Multi-Size Icons | GriffinKit",
    metaDescription: "Generate 16x16, 32x32, 180x180, and 512x512 PNG favicons from any image locally. — GriffinKit",
    keywords: ["favicon generator","app icon generator","png favicon"],
  },
  {
    name: "CSS Gradient Generator", slug: "gradient-generator", category: "Image & Design",
    desc: "Build linear, radial, and conic CSS gradients", free: true,
    metaTitle: "CSS Gradient Generator Online Free | GriffinKit",
    metaDescription: "Visually design linear, radial, and conic CSS gradients with live preview and copyable CSS. — GriffinKit",
    keywords: ["css gradient generator","linear gradient","gradient maker"],
  },
  {
    name: "CSS Box Shadow Generator", slug: "box-shadow-generator", category: "Image & Design",
    desc: "Design CSS box shadows with live preview", free: true,
    metaTitle: "CSS Box Shadow Generator Online Free | GriffinKit",
    metaDescription: "Customize horizontal, vertical, blur, spread, color, and inset CSS box-shadow properties visually. — GriffinKit",
    keywords: ["css box shadow","box shadow generator","shadow maker"],
  },
  {
    name: "Color Contrast Checker", slug: "contrast-checker", category: "Image & Design",
    desc: "Check WCAG AA & AAA color contrast ratios", free: true,
    metaTitle: "WCAG Color Contrast Checker Online Free | GriffinKit",
    metaDescription: "Test foreground and background color combinations against WCAG 2.1 AA and AAA accessibility standards. — GriffinKit",
    keywords: ["contrast checker","wcag contrast","accessibility color checker"],
  },

  // ── Text & Writing (10) ───────────────────────────────────
  {
    name: "Word Counter", slug: "word-counter", category: "Text & Writing",
    desc: "Count words, characters and reading time", free: true,
    metaTitle: "Word Counter Online Free — Character & Word Count | GriffinKit",
    metaDescription: "Count words, characters, sentences and reading time instantly. Free online word counter — no sign-up, in browser. — GriffinKit",
    keywords: ["GriffinKit word counter","word counter online free","character counter online"],
  },
  {
    name: "Case Converter", slug: "case-converter", category: "Text & Writing",
    desc: "Convert text between cases instantly", free: true,
    metaTitle: "Case Converter Online Free — Text Case Changer | GriffinKit",
    metaDescription: "Convert text between uppercase, lowercase, title case and more. Free case converter — no sign-up, instant results. — GriffinKit",
    keywords: ["GriffinKit case converter","case converter online free","text case converter"],
  },
  {
    name: "Lorem Ipsum Generator", slug: "lorem-ipsum", category: "Text & Writing",
    desc: "Generate placeholder paragraphs, sentences & words", free: true,
    metaTitle: "Lorem Ipsum Generator Online Free | GriffinKit",
    metaDescription: "Generate customizable Lorem Ipsum placeholder text by paragraphs, sentences, or words instantly. — GriffinKit",
    keywords: ["lorem ipsum generator","placeholder text","dummy text generator"],
  },
  {
    name: "Slug Generator", slug: "slug-generator", category: "Text & Writing",
    desc: "Convert titles into clean URL-friendly slugs", free: true,
    metaTitle: "URL Slug Generator Online — Clean SEO Slugs",
    metaDescription: "Convert any title, heading, or phrase into a clean, SEO-friendly URL slug with custom separators. 100% free, instant, and runs in your browser.",
    keywords: ["slug generator","url slug generator","seo slug maker","url slug online","clean url converter"],
  },
  {
    name: "Duplicate Line Remover", slug: "remove-duplicate-lines", category: "Text & Writing",
    desc: "Remove duplicate and empty lines from text", free: true,
    metaTitle: "Remove Duplicate Lines Online Free | GriffinKit",
    metaDescription: "Clean up lists by removing duplicate lines, trimming whitespace, and stripping empty lines locally. — GriffinKit",
    keywords: ["remove duplicate lines","deduplicate text","unique lines"],
  },
  {
    name: "Line Sorter", slug: "sort-lines", category: "Text & Writing",
    desc: "Sort lines alphabetically, numerically, or randomly", free: true,
    metaTitle: "Sort Lines Online Free — Alphabetical & Numeric | GriffinKit",
    metaDescription: "Sort text lines A-Z, Z-A, numerically, by length, or shuffle randomly in your browser. — GriffinKit",
    keywords: ["sort lines","alphabetize text","line sorter online"],
  },
  {
    name: "Find & Replace", slug: "find-and-replace", category: "Text & Writing",
    desc: "Bulk find and replace with regex support", free: true,
    metaTitle: "Find and Replace Text Online Free | GriffinKit",
    metaDescription: "Search and replace text in bulk with plain text or regular expressions and case-sensitivity options. — GriffinKit",
    keywords: ["find and replace","regex replace","bulk text replace"],
  },
  {
    name: "Text Reverser", slug: "text-reverser", category: "Text & Writing",
    desc: "Reverse characters, words, or lines", free: true,
    metaTitle: "Text Reverser Online Free | GriffinKit",
    metaDescription: "Reverse text by characters, words, or lines instantly in your browser. — GriffinKit",
    keywords: ["text reverser","reverse string","backwards text"],
  },
  {
    name: "Markdown Table Generator", slug: "markdown-table-generator", category: "Text & Writing",
    desc: "Visual editor for clean Markdown tables", free: true,
    metaTitle: "Markdown Table Generator Online Free | GriffinKit",
    metaDescription: "Build Markdown tables visually with dynamic rows, columns, and column alignment options. — GriffinKit",
    keywords: ["markdown table generator","md table maker","markdown table editor"],
  },
  {
    name: "Text-to-Speech Reader", slug: "text-to-speech", category: "Text & Writing",
    desc: "Listen to pasted text using browser voices", free: true,
    metaTitle: "Text to Speech Reader Online Free | GriffinKit",
    metaDescription: "Read text aloud using your browser's built-in SpeechSynthesis voices with speed and pitch controls. — GriffinKit",
    keywords: ["text to speech","tts online","read text aloud"],
  },

  // ── Converter & Data (9) ──────────────────────────────────

  {
    name: "JSON to CSV Converter", slug: "json-to-csv", category: "Converter & Data",
    desc: "Convert JSON arrays into downloadable CSVs", free: true,
    metaTitle: "JSON to CSV Converter Online Free | GriffinKit",
    metaDescription: "Convert JSON arrays to CSV spreadsheets with nested object flattening and instant download. — GriffinKit",
    keywords: ["json to csv","convert json to csv","json csv converter"],
  },
  {
    name: "CSV to JSON Converter", slug: "csv-to-json", category: "Converter & Data",
    desc: "Parse CSV data into formatted JSON", free: true,
    metaTitle: "CSV to JSON Converter Online Free | GriffinKit",
    metaDescription: "Convert CSV files or text into clean JSON arrays with header and type inference options. — GriffinKit",
    keywords: ["csv to json","convert csv to json","csv parser online"],
  },
  {
    name: "JSON ↔ YAML Converter", slug: "json-yaml-converter", category: "Converter & Data",
    desc: "Convert between JSON and YAML formats", free: true,
    metaTitle: "JSON to YAML & YAML to JSON Converter | GriffinKit",
    metaDescription: "Convert configuration files between JSON and YAML bidirectionally in your browser. — GriffinKit",
    keywords: ["json to yaml","yaml to json","yaml converter"],
  },
  {
    name: "XML Formatter & JSON Converter", slug: "xml-formatter", category: "Converter & Data",
    desc: "Format, minify, or convert XML to JSON", free: true,
    metaTitle: "XML Formatter & XML to JSON Converter | GriffinKit",
    metaDescription: "Beautify, minify, validate, or convert XML documents to JSON locally in your browser. — GriffinKit",
    keywords: ["xml formatter","xml to json","beautify xml"],
  },
  {
    name: "Number Base Converter", slug: "number-base-converter", category: "Converter & Data",
    desc: "Convert Binary, Octal, Decimal & Hex", free: true,
    metaTitle: "Number Base Converter — Binary Octal Decimal Hex | GriffinKit",
    metaDescription: "Convert numbers between Binary, Octal, Decimal, and Hexadecimal in real time. — GriffinKit",
    keywords: ["number base converter","binary to hex","decimal to binary"],
  },
  {
    name: "Unit Converter", slug: "unit-converter", category: "Converter & Data",
    desc: "Convert length, weight, temperature & data", free: true,
    metaTitle: "Unit Converter Online Free — Metric & Imperial | GriffinKit",
    metaDescription: "Convert length, weight, temperature, area, volume, and data storage units instantly. — GriffinKit",
    keywords: ["unit converter","metric converter","temperature converter"],
  },
  {
    name: "Morse Code Translator", slug: "morse-code-translator", category: "Converter & Data",
    desc: "Translate text to Morse code with audio", free: true,
    metaTitle: "Morse Code Translator Online Free with Audio | GriffinKit",
    metaDescription: "Translate text to Morse code and back, with built-in Web Audio beep playback. — GriffinKit",
    keywords: ["morse code translator","text to morse","morse audio"],
  },
  {
    name: "Roman Numeral Converter", slug: "roman-numeral-converter", category: "Converter & Data",
    desc: "Convert between numbers and Roman numerals", free: true,
    metaTitle: "Roman Numeral Converter Online Free | GriffinKit",
    metaDescription: "Convert integers (1–3999) to Roman numerals and Roman numerals back to numbers. — GriffinKit",
    keywords: ["roman numeral converter","number to roman","roman to number"],
  },

  // ── Date, Time & Math (8) ─────────────────────────────────
  {
    name: "Timestamp Converter", slug: "timestamp-converter", category: "Date, Time & Math",
    desc: "Convert Unix timestamps to human readable dates", free: true,
    metaTitle: "Unix Timestamp & Milliseconds to Date Converter",
    metaDescription: "Convert Unix timestamps and milliseconds to human-readable dates (UTC & local) and back instantly. Free epoch time converter in your browser.",
    keywords: ["unix timestamp converter","milliseconds to date online","epoch time converter","timestamp to date"],
  },
  {
    name: "Timezone Converter", slug: "timezone-converter", category: "Date, Time & Math",
    desc: "Compare times across world timezones", free: true,
    metaTitle: "World Timezone Converter Online Free | GriffinKit",
    metaDescription: "Compare current or custom times across major world timezones simultaneously. — GriffinKit",
    keywords: ["timezone converter","world clock","time difference"],
  },
  {
    name: "Date & Age Calculator", slug: "date-calculator", category: "Date, Time & Math",
    desc: "Calculate exact age and days between dates", free: true,
    metaTitle: "Date Difference & Age Calculator Online Free | GriffinKit",
    metaDescription: "Calculate exact years, months, days, and weeks between any two dates or from a birth date. — GriffinKit",
    keywords: ["date calculator","age calculator","days between dates"],
  },
  {
    name: "Percentage Calculator", slug: "percentage-calculator", category: "Date, Time & Math",
    desc: "Solve percentage, ratio & change problems", free: true,
    metaTitle: "Percentage Calculator Online Free | GriffinKit",
    metaDescription: "Calculate X% of Y, percentage change, and percentage increase or decrease instantly. — GriffinKit",
    keywords: ["percentage calculator","percent change","calculate percentage"],
  },
  {
    name: "Aspect Ratio Calculator", slug: "aspect-ratio-calculator", category: "Date, Time & Math",
    desc: "Calculate and scale 16:9, 4:3 & custom ratios", free: true,
    metaTitle: "Aspect Ratio Calculator — Resize & Scale 16:9",
    metaDescription: "Simplify aspect ratios and calculate proportional width or height (like 1080x608, 1920x1080, 16:9, 4:3) for images and video in your browser.",
    keywords: ["aspect ratio calculator","16:9 calculator","image ratio calculator","video resolution scaler","1080x608 aspect ratio"],
  },
  {
    name: "Pomodoro Timer", slug: "pomodoro-timer", category: "Date, Time & Math",
    desc: "Focus timer with work/break intervals & chime", free: true,
    metaTitle: "Pomodoro & Focus Timer Online Free | GriffinKit",
    metaDescription: "Stay productive with a 25/5/15 Pomodoro timer, session counter, and audio chime. — GriffinKit",
    keywords: ["pomodoro timer","focus timer","study timer"],
  },
  {
    name: "Stopwatch & Lap Timer", slug: "stopwatch", category: "Date, Time & Math",
    desc: "High-precision stopwatch with lap splits", free: true,
    metaTitle: "Online Stopwatch & Lap Timer Free | GriffinKit",
    metaDescription: "Millisecond-accurate stopwatch with lap recording and split times in your browser. — GriffinKit",
    keywords: ["online stopwatch","lap timer","millisecond stopwatch"],
  },
  {
    name: "Random Picker & Dice", slug: "random-picker", category: "Date, Time & Math",
    desc: "Random numbers, coin flip, dice & list picker", free: true,
    metaTitle: "Random Number, Coin, Dice & List Picker | GriffinKit",
    metaDescription: "Generate random numbers, flip a coin, roll polyhedral dice, or pick a random item from a list. — GriffinKit",
    keywords: ["random picker","dice roller","coin flip","random number generator"],
  },

  // ── Additional 30 Top-Searched Client-Side Tools (100 Total) ──
  {
    name: "JSON to TypeScript", slug: "json-to-typescript", category: "Developer",
    desc: "Convert JSON objects into TypeScript interfaces", free: true,
    metaTitle: "JSON to TypeScript Generator — Instant, Free & No Sign-Up | GriffinKit",
    metaDescription: "Paste JSON and get clean TypeScript interfaces in 1 second. 100% client-side, zero uploads, free forever. — GriffinKit",
    keywords: ["json to typescript","json to ts interface","typescript generator"],
  },
  {
    name: "Chmod Calculator", slug: "chmod-calculator", category: "Developer",
    desc: "Calculate Linux file permissions (octal & symbolic)", free: true,
    metaTitle: "Linux Chmod & Permissions Calculator Online",
    metaDescription: "Calculate Linux file permissions and rights (chmod 755, 644, octal & symbolic) visually in seconds. Free, private, and 100% client-side.",
    keywords: ["chmod calculator","linux permissions calculator","linux rights calculator","chmod 755","octal permissions"],
  },
  {
    name: "HTTP Status Codes", slug: "http-status-codes", category: "Developer",
    desc: "Searchable reference for all HTTP status codes", free: true,
    metaTitle: "HTTP Status Codes Lookup — Instant 1xx–5xx Reference | GriffinKit",
    metaDescription: "Search every HTTP status code (200, 301, 404, 502) with clear explanations and use cases. — GriffinKit",
    keywords: ["http status codes","http error codes","404 500 status"],
  },
  {
    name: "UTM Link Builder", slug: "utm-builder", category: "Developer",
    desc: "Build campaign tracking URLs with UTM tags", free: true,
    metaTitle: "UTM Link Builder — Free Campaign URL Generator (No Sign-Up) | GriffinKit",
    metaDescription: "Create clean Google Analytics UTM tracking URLs in seconds. 100% free and private. — GriffinKit",
    keywords: ["utm builder","utm link generator","campaign url builder"],
  },
  {
    name: "Meta Tag Generator", slug: "meta-tag-generator", category: "Developer",
    desc: "Generate SEO meta, Open Graph & Twitter tags", free: true,
    metaTitle: "SEO Meta Tag & Open Graph Generator — Boost Clicks | GriffinKit",
    metaDescription: "Generate complete HTML meta, Open Graph, and Twitter Card tags with live SERP preview. Free, instant. — GriffinKit",
    keywords: ["meta tag generator","open graph generator","seo meta tags"],
  },
  {
    name: "JWT Generator", slug: "jwt-generator", category: "Security & Crypto",
    desc: "Sign HS256 JSON Web Tokens in your browser", free: true,
    metaTitle: "JWT Token Generator (HS256) — 100% Private & Client-Side | GriffinKit",
    metaDescription: "Create and sign HS256 JWT tokens locally using Web Crypto. Your secret key never leaves your browser. — GriffinKit",
    keywords: ["jwt generator","create jwt token","hs256 jwt"],
  },
  {
    name: "ROT13 & Caesar Cipher", slug: "rot13-caesar-cipher", category: "Security & Crypto",
    desc: "Encode and decode ROT13 and Caesar ciphers", free: true,
    metaTitle: "ROT13 & Caesar Cipher Decoder — Instant & Free | GriffinKit",
    metaDescription: "Encrypt or decrypt text with ROT13 or any custom Caesar shift (1–25) instantly in your browser. — GriffinKit",
    keywords: ["rot13","caesar cipher","cipher decoder"],
  },
  {
    name: "CRC32 Checksum", slug: "crc32-checksum", category: "Security & Crypto",
    desc: "Calculate CRC32 checksums for text or files", free: true,
    metaTitle: "CRC32 Checksum Calculator — Instant Text & File Hash | GriffinKit",
    metaDescription: "Compute CRC32 checksums for any text or local file in milliseconds. Zero uploads, 100% client-side. — GriffinKit",
    keywords: ["crc32 calculator","crc32 checksum","file checksum"],
  },
  {
    name: "Wi-Fi QR Generator", slug: "wifi-qr-generator", category: "Security & Crypto",
    desc: "Create scannable Wi-Fi QR codes for guests", free: true,
    metaTitle: "Wi-Fi QR Code Generator — Instant, Private & Free | GriffinKit",
    metaDescription: "Generate a scannable Wi-Fi QR code for WPA/WEP networks locally. Your password never leaves your device. — GriffinKit",
    keywords: ["wifi qr code","wifi qr generator","share wifi qr"],
  },
  {
    name: "PDF Text Extractor", slug: "pdf-text-extractor", category: "PDF",
    desc: "Extract all text from PDFs locally in browser", free: true,
    metaTitle: "PDF to Text Extractor — Zero Upload, 100% Free | GriffinKit",
    metaDescription: "Extract selectable text from any PDF page-by-page without uploading your file. Fast, private, free. — GriffinKit",
    keywords: ["pdf to text","extract text from pdf","pdf text extractor"],
  },
  {
    name: "PDF Page & Info Inspector", slug: "pdf-page-counter", category: "PDF",
    desc: "Inspect PDF page count, size & dimensions", free: true,
    metaTitle: "PDF Page Counter & Inspector — Instant & Private | GriffinKit",
    metaDescription: "Check exact PDF page count, file size, metadata, and per-page dimensions locally in your browser. — GriffinKit",
    keywords: ["pdf page counter","pdf inspector","pdf dimensions"],
  },
  {
    name: "Markdown to PDF", slug: "markdown-to-pdf", category: "PDF",
    desc: "Convert Markdown documents to clean PDFs", free: true,
    metaTitle: "Markdown to PDF Converter — Instant, Free & No Sign-Up | GriffinKit",
    metaDescription: "Write or paste Markdown, preview it live, and export a clean PDF locally in one click. — GriffinKit",
    keywords: ["markdown to pdf","md to pdf","convert markdown to pdf"],
  },
  {
    name: "Color Palette Generator", slug: "color-palette-generator", category: "Image & Design",
    desc: "Generate harmonious 5-color palettes", free: true,
    metaTitle: "Color Palette Generator — Instant Harmonies & CSS Export | GriffinKit",
    metaDescription: "Generate analogous, complementary, triadic, and monochromatic palettes with one-click CSS export. — GriffinKit",
    keywords: ["color palette generator","color harmony","css color palette"],
  },
  {
    name: "PX to REM Converter", slug: "px-to-rem-converter", category: "Image & Design",
    desc: "Convert CSS px, rem, and em units instantly", free: true,
    metaTitle: "CSS PX to REM Converter — Instant Unit Tool",
    metaDescription: "Convert CSS pixels (px) to rem and em (and back) with a customizable root font size, live text preview, and quick reference table. Free and instant.",
    keywords: ["px to rem","rem to px","css unit converter","px to em converter"],
  },
  {
    name: "Social Image Size Guide", slug: "aspect-ratio-resizer", category: "Image & Design",
    desc: "Social media image sizes & aspect ratio scaler", free: true,
    metaTitle: "Social Media Image Sizes & Ratio Guide (2026) | GriffinKit",
    metaDescription: "Look up exact dimensions for Instagram, YouTube, X, LinkedIn, and TikTok, plus scale any ratio. — GriffinKit",
    keywords: ["social media image sizes","instagram size","youtube thumbnail size"],
  },
  {
    name: "SVG Optimizer", slug: "svg-optimizer", category: "Image & Design",
    desc: "Clean and minify SVG markup locally", free: true,
    metaTitle: "SVG Optimizer & Minifier — Shrink SVGs Instantly | GriffinKit",
    metaDescription: "Strip comments, metadata, and extra whitespace from SVG files in your browser. 100% free. — GriffinKit",
    keywords: ["svg optimizer","minify svg","svg cleaner"],
  },
  {
    name: "Placeholder Image Generator", slug: "placeholder-image-generator", category: "Image & Design",
    desc: "Generate custom PNG placeholder images", free: true,
    metaTitle: "Placeholder Image Generator — Custom PNGs Instantly | GriffinKit",
    metaDescription: "Create custom-sized PNG placeholder images with your own colors and text locally via Canvas. — GriffinKit",
    keywords: ["placeholder image generator","dummy image","png placeholder"],
  },
  {
    name: "Readability Checker", slug: "readability-checker", category: "Text & Writing",
    desc: "Check Flesch-Kincaid reading ease & grade level", free: true,
    metaTitle: "Readability Checker — Instant Flesch-Kincaid Score | GriffinKit",
    metaDescription: "Analyze your writing's Flesch-Kincaid Reading Ease, Grade Level, and reading time locally. — GriffinKit",
    keywords: ["readability checker","flesch kincaid","reading level"],
  },
  {
    name: "Text to Binary Converter", slug: "text-to-binary", category: "Text & Writing",
    desc: "Convert text to 8-bit binary and back", free: true,
    metaTitle: "Text to Binary Converter — Instant UTF-8 & ASCII | GriffinKit",
    metaDescription: "Translate plain text into 8-bit binary code or decode binary back to readable text instantly. — GriffinKit",
    keywords: ["text to binary","binary translator","binary to text"],
  },
  {
    name: "Whitespace Cleaner", slug: "whitespace-cleaner", category: "Text & Writing",
    desc: "Remove extra spaces, tabs & blank lines", free: true,
    metaTitle: "Whitespace & Extra Space Remover — Clean Text Fast | GriffinKit",
    metaDescription: "Strip extra spaces, trim lines, and remove blank lines from messy text in one click. — GriffinKit",
    keywords: ["remove extra spaces","whitespace cleaner","clean text"],
  },
  {
    name: "JSON String Escape", slug: "json-escape-unescape", category: "Text & Writing",
    desc: "Escape and unescape JSON strings safely", free: true,
    metaTitle: "JSON String Escape & Unescape — Instant & Free | GriffinKit",
    metaDescription: "Escape quotes, newlines, and special characters for JSON strings or unescape them back to text. — GriffinKit",
    keywords: ["json escape","json unescape","escape string for json"],
  },
  {
    name: "Word Frequency Counter", slug: "word-frequency-counter", category: "Text & Writing",
    desc: "Analyze word & keyword density in any text", free: true,
    metaTitle: "Keyword & Word Frequency Counter Online",
    metaDescription: "Count word and keyword frequency and check keyword density percentages in any text instantly. Free, private, and runs 100% in your browser.",
    keywords: ["keyword frequency counter","word frequency counter","keyword density checker","most used words"],
  },
  {
    name: "HEX to RGB Converter", slug: "hex-to-rgb", category: "Converter & Data",
    desc: "Convert HEX, RGB, and HSL colors bidirectionally", free: true,
    metaTitle: "HEX to RGB & HSL Converter — Instant Color Values | GriffinKit",
    metaDescription: "Convert HEX color codes to RGB and HSL (and back) with live preview and one-click copy. — GriffinKit",
    keywords: ["hex to rgb","rgb to hex","hsl converter"],
  },
  {
    name: "Data Size Converter", slug: "data-size-converter", category: "Converter & Data",
    desc: "Convert Bytes, KB, MB, GB, TB & KiB/MiB", free: true,
    metaTitle: "Data Size Converter — Bytes, KB, MB, GB, TB & KiB | GriffinKit",
    metaDescription: "Convert between decimal (KB, MB, GB) and binary (KiB, MiB, GiB) storage units instantly. — GriffinKit",
    keywords: ["data size converter","mb to gb","bytes to mb"],
  },
  {
    name: "Speed Converter", slug: "speed-converter", category: "Converter & Data",
    desc: "Convert MPH, KPH, m/s, Knots & Mach", free: true,
    metaTitle: "Speed Converter — MPH, KPH, Knots & Mach",
    metaDescription: "Convert speeds between MPH, KPH (km/h), m/s, knots, and Mach instantly. Free online speed unit converter — accurate and 100% client-side.",
    keywords: ["speed converter","mph to kph","knots to mph","kph to mph","mach converter"],
  },
  {
    name: "SQL to JSON Converter", slug: "sql-to-json", category: "Converter & Data",
    desc: "Convert SQL INSERTs or tables into JSON", free: true,
    metaTitle: "SQL to JSON Converter — Instant & 100% Client-Side | GriffinKit",
    metaDescription: "Parse SQL INSERT statements or pipe-delimited SQL query results into clean JSON arrays. — GriffinKit",
    keywords: ["sql to json","convert sql to json","sql insert to json"],
  },
  {
    name: "Loan & EMI Calculator", slug: "loan-emi-calculator", category: "Date, Time & Math",
    desc: "Calculate monthly EMI, interest & schedule", free: true,
    metaTitle: "Loan & Mortgage EMI Calculator — Instant Schedule | GriffinKit",
    metaDescription: "Calculate monthly loan payments, total interest, and full amortization schedule locally. — GriffinKit",
    keywords: ["emi calculator","loan calculator","mortgage calculator"],
  },
  {
    name: "Compound Interest Calculator", slug: "compound-interest-calculator", category: "Date, Time & Math",
    desc: "Project investment growth with compounding", free: true,
    metaTitle: "Compound Interest Calculator — Free Investment Growth | GriffinKit",
    metaDescription: "Calculate compound interest with monthly contributions and year-by-year growth breakdown. — GriffinKit",
    keywords: ["compound interest calculator","investment calculator","savings growth"],
  },
  {
    name: "Discount Calculator", slug: "discount-calculator", category: "Date, Time & Math",
    desc: "Calculate sale price, savings & stacked discounts", free: true,
    metaTitle: "Discount & Sale Price Calculator — Instant Savings | GriffinKit",
    metaDescription: "Calculate final sale price, total savings, stacked extra discounts, and sales tax in seconds. — GriffinKit",
    keywords: ["discount calculator","sale price calculator","percent off"],
  },
  {
    name: "BMI Calculator", slug: "bmi-calculator", category: "Date, Time & Math",
    desc: "Calculate Body Mass Index & healthy weight range", free: true,
    metaTitle: "BMI Calculator — Instant Metric & Imperial | GriffinKit",
    metaDescription: "Calculate your Body Mass Index (BMI), WHO category, and healthy weight range in Metric or Imperial. — GriffinKit",
    keywords: ["bmi calculator","body mass index","ideal weight calculator"],
  },
  {
    name: "Derivative Calculator", slug: "derivative-calculator", category: "Date, Time & Math",
    desc: "Compute symbolic derivatives & slopes step by step", free: true,
    metaTitle: "Derivative Calculator Online — Step-by-Step Differentiation | GriffinKit",
    metaDescription: "Free online derivative calculator — compute symbolic derivatives for polynomials, trig, exp, and ln with step-by-step rules in your browser. — GriffinKit",
    keywords: ["derivative calculator","differentiation calculator","d/dx calculator"],
  },
  {
    name: "Integral Calculator", slug: "integral-calculator", category: "Date, Time & Math",
    desc: "Compute indefinite & definite integrals step by step", free: true,
    metaTitle: "Integral Calculator Online — Definite & Indefinite Integrals | GriffinKit",
    metaDescription: "Free online integral calculator — compute symbolic antiderivatives and definite integrals with step-by-step rules locally in your browser. — GriffinKit",
    keywords: ["integral calculator","integration calculator","definite integral"],
  },
  {
    name: "Coin Flip", slug: "coin-flip", category: "Date, Time & Math",
    desc: "Flip a virtual 3D coin online for Heads or Tails", free: true,
    metaTitle: "Coin Flip Online — Virtual Heads or Tails",
    metaDescription: "Flip a virtual 3D coin online for instant Heads or Tails decisions with live session stats. 100% free, fair, and runs in your browser.",
    keywords: ["coin flip online","flip a coin","virtual coin toss","heads or tails"],
  },
  {
    name: "Dice Roller", slug: "dice-roller", category: "Date, Time & Math",
    desc: "Roll virtual D4, D6, D8, D10, D12 & D20 dice", free: true,
    metaTitle: "Online Dice Roller — Roll D4 to D20 Dice",
    metaDescription: "Roll virtual D4, D6, D8, D10, D12, and D20 dice online with instant totals and multi-dice support. Free, fast, and runs in your browser.",
    keywords: ["dice roller online","roll dice","d20 roller","virtual dice"],
  },
  {
    name: "List Randomizer", slug: "list-randomizer", category: "Date, Time & Math",
    desc: "Shuffle a list or pick a random winner online", free: true,
    metaTitle: "List Randomizer & Random Name Picker",
    metaDescription: "Shuffle any list or pick a random winner online with duplicate removal and custom formatting. Free, instant, and runs 100% in your browser.",
    keywords: ["list randomizer","random name picker","shuffle list online","random winner generator"],
  },
  {
    name: "Random Number Generator", slug: "random-number-generator", category: "Date, Time & Math",
    desc: "Generate random numbers within any range", free: true,
    metaTitle: "Random Number Generator — Custom Min & Max",
    metaDescription: "Generate random numbers within any custom min/max range with roll history. Free online RNG tool — instant, private, and runs in your browser.",
    keywords: ["random number generator","rng online","random integer generator","number picker"],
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
