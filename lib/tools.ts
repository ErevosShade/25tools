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
    metaTitle: "Free URL Shortener with Custom Links & QR Codes",
    metaDescription: "Shorten a URL, choose a custom alias and share a matching QR code. The redirect service stores the destination so the link works for others.",
    keywords: ["GriffinKit url shortener","url shortener online free","custom short url","link shortener"],
  },
  {
    name: "QR Generator", slug: "qr-generator", category: "Developer",
    desc: "Generate QR codes for any URL or text", free: true,
    metaTitle: "QR Code Generator – Download a PNG",
    metaDescription: "Generate a QR code for any URL or text. Choose your size and download as PNG.",
    keywords: ["qr code generator","qr generator online free","create qr code","qr code png"],
  },
  {
    name: "JSON Formatter", slug: "json-formatter", category: "Developer",
    desc: "Format and validate JSON instantly", free: true,
    metaTitle: "JSON Formatter, Validator & Minifier",
    metaDescription: "Paste JSON to check syntax, format nested objects for reading or minify the result for a request. Copy the output directly from your browser.",
    keywords: ["GriffinKit json formatter","json formatter online free","format json online","json validator online"],
  },
  {
    name: "Regex Tester", slug: "regex-tester", category: "Developer",
    desc: "Test regex patterns with live highlighting", free: true,
    metaTitle: "Regex Tester with Live Match Highlighting",
    metaDescription: "Write and test regular expressions with live match highlighting. No setup, no installs.",
    keywords: ["GriffinKit regex tester","regex tester online free","test regex online","regular expression tester"],
  },
  {
    name: "Base64 Encoder", slug: "base64-encoder", category: "Developer",
    desc: "Encode and decode Base64 strings", free: true,
    metaTitle: "Base64 Encoder & Decoder for Text",
    metaDescription: "Encode text to Base64 or decode Base64 strings back to plain text, in your browser.",
    keywords: ["GriffinKit base64 encoder","base64 encoder online free","base64 encode decode online"],
  },
  {
    name: "URL Encoder", slug: "url-encoder", category: "Developer",
    desc: "Encode and decode URLs safely", free: true,
    metaTitle: "URL Encoder & Decoder – Percent Encoding",
    metaDescription: "Encode special characters in URLs or decode percent-encoded strings back to plain text,.",
    keywords: ["GriffinKit url encoder","url encoder online free","url encode online","url encode decode online"],
  },
  {
    name: "UUID Generator", slug: "uuid-generator", category: "Developer",
    desc: "Generate random UUID v4 strings in bulk", free: true,
    metaTitle: "UUID v4 Generator – Create UUIDs in Bulk",
    metaDescription: "Generate cryptographically random UUID v4 strings. Bulk generate up to 100, copy individually or all at once.",
    keywords: ["GriffinKit uuid generator","uuid generator online free","random uuid generator","uuid v4 generator"],
  },
  {
    name: "CSS Minifier", slug: "css-minifier", category: "Developer",
    desc: "Minify and beautify CSS instantly", free: true,
    metaTitle: "CSS Minifier & Beautifier",
    metaDescription: "Minify CSS to remove whitespace and comments, or beautify minified CSS back to readable code. Runs entirely in your browser.",
    keywords: ["GriffinKit css minifier","css minifier online free","minify css online","css beautifier online"],
  },
  {
    name: "Markdown to HTML", slug: "markdown-to-html", category: "Developer",
    desc: "Convert Markdown to HTML with live preview", free: true,
    metaTitle: "Markdown to HTML Converter with Live Preview",
    metaDescription: "Convert Markdown to HTML with a live preview. Switch between rendered output and raw HTML source.",
    keywords: ["GriffinKit markdown to html","markdown to html converter","md to html online"],
  },
  {
    name: "HTML Formatter & Minifier", slug: "html-formatter", category: "Developer",
    desc: "Format, indent, or minify HTML markup", free: true,
    metaTitle: "HTML Formatter & Minifier",
    metaDescription: "Format, indent, and minify HTML markup in your browser. No data leaves your device.",
    keywords: ["html formatter","html minifier","beautify html online","format html"],
  },
  {
    name: "SQL Formatter", slug: "sql-formatter", category: "Developer",
    desc: "Beautify and indent SQL queries cleanly", free: true,
    metaTitle: "SQL Formatter – Beautify SQL Queries",
    metaDescription: "Format, indent, and beautify SQL queries in your browser. Supports SELECT, JOIN, INSERT, UPDATE, and more.",
    keywords: ["sql formatter","beautify sql","format sql online","sql pretty print"],
  },
  {
    name: "Text & JSON Diff", slug: "text-diff", category: "Developer",
    desc: "Compare two texts or JSON blocks line by line", free: true,
    metaTitle: "Text Diff Checker – Compare Text & JSON",
    metaDescription: "Compare two text or JSON blocks line by line to spot additions, deletions, and changes.",
    keywords: ["text diff","json diff","diff checker online","compare text online"],
  },
  {
    name: "URL Parser & Query Builder", slug: "url-parser", category: "Developer",
    desc: "Inspect URL parts and edit query parameters", free: true,
    metaTitle: "URL Parser & Query String Builder",
    metaDescription: "Parse URLs into protocol, host, path, hash, and query parameters. Edit or add query parameters and rebuild the URL live.",
    keywords: ["url parser","query string builder","parse url online","url parameters editor"],
  },
  {
    name: "Cron Expression Parser", slug: "cron-parser", category: "Developer",
    desc: "Explain cron schedules and preview next runs", free: true,
    metaTitle: "Cron Expression Parser & Schedule Preview",
    metaDescription: "Parse and validate 5-field cron expressions, read human-friendly schedules, and preview upcoming execution times.",
    keywords: ["cron parser","cron expression","crontab generator","cron schedule"],
  },
  {
    name: "HTML Entity Encoder", slug: "html-entity-encoder", category: "Developer",
    desc: "Encode and decode HTML entities safely", free: true,
    metaTitle: "HTML Entity Encoder & Decoder",
    metaDescription: "Encode special characters into HTML entities or decode HTML entities back to plain text safely in your browser.",
    keywords: ["html entity encoder","html entities decoder","escape html online"],
  },

  // ── Security & Crypto (8) ─────────────────────────────────
  {
    name: "Password Generator", slug: "password-generator", category: "Security & Crypto",
    desc: "Generate strong random passwords instantly", free: true,
    metaTitle: "Random Password Generator",
    metaDescription: "Generate strong, cryptographically random passwords. Customize length and character types.",
    keywords: ["GriffinKit password generator","strong password generator","random password generator"],
  },
  {
    name: "JWT Decoder & Encoder", slug: "jwt-reader", category: "Security & Crypto",
    desc: "Decode, inspect & verify JWT tokens instantly", free: true,
    metaTitle: "JWT Decoder & Signature Verifier",
    metaDescription: "Inspect a JWT header, payload and expiry in your browser. Check the signature separately with a matching secret for supported HMAC tokens.",
    keywords: ["GriffinKit jwt decoder","jwt reader","token reader","jwt token reader","jwt decode online","jwt decoder online free"],
  },
  {
    name: "Hash Generator", slug: "hash-generator", category: "Security & Crypto",
    desc: "Generate SHA-1, SHA-256, SHA-384 & SHA-512 hashes", free: true,
    metaTitle: "SHA Hash Generator – SHA-1, SHA-256 & SHA-512",
    metaDescription: "Generate SHA-1, SHA-256, SHA-384, and SHA-512 cryptographic hashes in your browser using the Web Crypto API.",
    keywords: ["hash generator","sha256 generator","sha512 hash online"],
  },
  {
    name: "HMAC Generator", slug: "hmac-generator", category: "Security & Crypto",
    desc: "Generate keyed HMAC signatures for APIs", free: true,
    metaTitle: "HMAC Generator – SHA-256, SHA-384 & SHA-512",
    metaDescription: "Generate keyed-hash message authentication codes (HMAC) using SHA-256, SHA-512, SHA-384, or SHA-1.",
    keywords: ["hmac generator","hmac sha256","api signature generator"],
  },
  {
    name: "Password Strength Checker", slug: "password-strength", category: "Security & Crypto",
    desc: "Analyze password entropy and crack time", free: true,
    metaTitle: "Password Strength Checker & Entropy Estimate",
    metaDescription: "Analyze password entropy, character pool diversity, and estimated brute-force crack time locally in your browser.",
    keywords: ["password strength checker","password entropy","test password strength"],
  },
  {
    name: "AES Text Encryptor", slug: "aes-encryptor", category: "Security & Crypto",
    desc: "Encrypt and decrypt text with AES-256-GCM", free: true,
    metaTitle: "AES-256-GCM Text Encryptor & Decryptor",
    metaDescription: "Encrypt and decrypt sensitive text in your browser using AES-256-GCM and PBKDF2 key derivation.",
    keywords: ["aes encryptor","aes-gcm online","encrypt text online"],
  },
  {
    name: "Token & API Key Generator", slug: "token-generator", category: "Security & Crypto",
    desc: "Generate secure hex, base64url & API tokens", free: true,
    metaTitle: "Random Token & API Key Generator",
    metaDescription: "Generate cryptographically secure random tokens, API keys, and secrets using crypto.getRandomValues.",
    keywords: ["token generator","api key generator","random hex token"],
  },
  {
    name: "Passphrase Generator", slug: "passphrase-generator", category: "Security & Crypto",
    desc: "Generate memorable Diceware passphrases", free: true,
    metaTitle: "Random Passphrase Generator",
    metaDescription: "Generate memorable, high-entropy Diceware-style passphrases using crypto.getRandomValues.",
    keywords: ["passphrase generator","diceware generator","memorable password"],
  },

  // ── PDF (10) ──────────────────────────────────────────────
  {
    name: "PDF Compressor", slug: "pdf-compressor", category: "PDF",
    desc: "Reduce PDF size by adjusting page resolution and image quality", free: true,
    metaTitle: "Compress PDF – Reduce PDF File Size Online",
    metaDescription: "Reduce the size of a PDF by rendering pages as images. Adjust quality or aim for a target file size.",
    keywords: ["compress pdf online free", "reduce pdf size", "pdf compressor", "GriffinKit pdf compressor"],
  },
  {
    name: "PDF Merger", slug: "pdf-merger", category: "PDF",
    desc: "Merge multiple PDFs into one file", free: true,
    metaTitle: "Merge PDF Files Online – Free PDF Combiner",
    metaDescription: "Combine multiple PDF files into one document. Drag files into the order you want, then merge and download the PDF without uploading your files.",
    keywords: ["GriffinKit pdf merger","pdf merger online free","combine pdf files online"],
  },
  {
    name: "PageTrim", slug: "page-trim", category: "PDF",
    desc: "Remove specific pages from a PDF visually", free: true,
    metaTitle: "Remove Pages from a PDF Online",
    metaDescription: "Select pages to delete or keep, then download a new PDF. Preview your selection before removing pages in your browser.",
    keywords: ["GriffinKit pagetrim","remove pages from pdf online free","delete pdf pages online"],
  },
  {
    name: "Images to PDF", slug: "images-to-pdf", category: "PDF",
    desc: "Convert multiple images into a single PDF", free: true,
    metaTitle: "Images to PDF – Combine JPG & PNG Files",
    metaDescription: "Convert multiple images into a single PDF. Drag to reorder, choose page size and margins, then download.",
    keywords: ["GriffinKit images to pdf","images to pdf online free","jpg to pdf online free"],
  },
  {
    name: "Word to PDF", slug: "word-to-pdf", category: "PDF",
    desc: "Convert DOCX Word documents to PDF in browser", free: true,
    metaTitle: "Word to PDF Converter for DOCX Files",
    metaDescription: "Preview a Word document and save a PDF copy in your browser. Works best with text-heavy DOCX files.",
    keywords: ["GriffinKit word to pdf","word to pdf online free","docx to pdf converter"],
  },
  {
    name: "PDF Splitter", slug: "pdf-splitter", category: "PDF",
    desc: "Split a PDF by page ranges or individual pages", free: true,
    metaTitle: "Split PDF Online – Extract Selected Pages",
    metaDescription: "Extract specific pages or split a PDF into individual pages entirely in your browser. Your files never leave your device.",
    keywords: ["pdf splitter","split pdf online","extract pdf pages"],
  },
  {
    name: "PDF Page Rotator", slug: "pdf-rotator", category: "PDF",
    desc: "Rotate PDF pages 90°, 180°, or 270°", free: true,
    metaTitle: "Rotate PDF Pages by 90°, 180° or 270°",
    metaDescription: "Rotate all or specific pages of a PDF by 90°, 180°, or 270° directly in your browser.",
    keywords: ["pdf rotator","rotate pdf online","rotate pdf pages"],
  },
  {
    name: "PDF to Images", slug: "pdf-to-images", category: "PDF",
    desc: "Render PDF pages as PNG or JPG images", free: true,
    metaTitle: "PDF to JPG & PNG Converter",
    metaDescription: "Convert every page of a PDF into high-resolution PNG or JPG images directly in your browser.",
    keywords: ["pdf to images","pdf to png","pdf to jpg online"],
  },
  {
    name: "PDF Metadata Editor", slug: "pdf-metadata-editor", category: "PDF",
    desc: "View and edit PDF title, author & keywords", free: true,
    metaTitle: "PDF Metadata Viewer & Editor",
    metaDescription: "View and edit PDF document properties (Title, Author, Subject, Keywords, Creator, Producer) in your browser.",
    keywords: ["pdf metadata editor","edit pdf properties","pdf author editor"],
  },
  {
    name: "PDF Watermark", slug: "pdf-watermark", category: "PDF",
    desc: "Add custom text watermarks to PDF pages", free: true,
    metaTitle: "Add a Text Watermark to a PDF",
    metaDescription: "Stamp a customizable text watermark across every page of your PDF entirely in your browser.",
    keywords: ["pdf watermark","add watermark to pdf","stamp pdf online"],
  },
  {
    name: "PDF Page Numberer", slug: "pdf-page-numbers", category: "PDF",
    desc: "Add page numbers to any PDF document", free: true,
    metaTitle: "Add Page Numbers to a PDF",
    metaDescription: "Add customizable page numbers to any PDF document entirely in your browser.",
    keywords: ["pdf page numbers","add page numbers to pdf","number pdf pages"],
  },
  {
    name: "PDF Password Remover", slug: "pdf-unlock", category: "PDF",
    desc: "Unlock and remove password protection from PDFs locally", free: true,
    metaTitle: "Unlock PDF with a Password",
    metaDescription: "Make a reading copy of a document you own and have permission to open. Interactive elements may be lost.",
    keywords: ["pdf password remover","unlock pdf","remove pdf password","decrypt pdf online"],
  },

  // ── Image & Design (12) ───────────────────────────────────
  {
    name: "Image Compressor", slug: "image-compressor", category: "Image & Design",
    desc: "Compress JPG, PNG and WebP files", free: true,
    metaTitle: "Image Compressor – Compress JPG, PNG & WebP",
    metaDescription: "Reduce JPG, PNG and WebP file sizes in batches. Adjust quality and compare file sizes before downloading the compressed images.",
    keywords: ["image compressor","compress image online","reduce image size","jpg png webp compressor"],
  },
  {
    name: "Image to Base64", slug: "image-to-base64", category: "Image & Design",
    desc: "Convert images to Base64 strings and data URIs", free: true,
    metaTitle: "Image to Base64 & Data URL Converter",
    metaDescription: "Convert any image to a Base64 string, data URI, CSS background, or HTML img tag. Runs entirely in your browser.",
    keywords: ["GriffinKit image to base64","image to base64 online free","convert image to base64"],
  },
  {
    name: "Color Picker", slug: "color-picker", category: "Image & Design",
    desc: "Pick colors and convert between formats", free: true,
    metaTitle: "Color Picker – HEX, RGB, HSL & Shades",
    metaDescription: "Pick any color and get HEX, RGB, and HSL values. Explore tints and shades.",
    keywords: ["GriffinKit color picker","color picker online free","hex color picker online"],
  },
  {
    name: "Image Resizer", slug: "image-resizer", category: "Image & Design",
    desc: "Resize images by pixels or percentage", free: true,
    metaTitle: "Image Resizer – Resize Photos by Pixel",
    metaDescription: "Resize images to exact pixel dimensions with optional aspect ratio lock in your browser.",
    keywords: ["image resizer","resize image online","photo resizer"],
  },
  {
    name: "Image Cropper", slug: "image-cropper", category: "Image & Design",
    desc: "Crop images with preset aspect ratios", free: true,
    metaTitle: "Crop Images Online by Size or Aspect Ratio",
    metaDescription: "Crop images to exact coordinates or preset aspect ratios (1:1, 16:9, 4:3, 9:16) in your browser.",
    keywords: ["image cropper","crop image online","photo cropper"],
  },
  {
    name: "Image Format Converter", slug: "image-converter", category: "Image & Design",
    desc: "Convert between PNG, JPG, and WebP", free: true,
    metaTitle: "Image Converter – JPG, PNG & WebP",
    metaDescription: "Convert images between PNG, JPG, and WebP formats in your browser.",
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
    metaTitle: "Photo Filters – Adjust Brightness & Contrast",
    metaDescription: "Apply grayscale, sepia, blur, brightness, contrast, and saturation filters to any image in real time.",
    keywords: ["image filters","photo editor online","grayscale image"],
  },
  {
    name: "SVG to PNG Converter", slug: "svg-to-png", category: "Image & Design",
    desc: "Render SVG code or files to PNG", free: true,
    metaTitle: "SVG to PNG Converter",
    metaDescription: "Convert SVG vector graphics or markup to crisp high-resolution PNG images in your browser.",
    keywords: ["svg to png","convert svg to png","svg renderer"],
  },
  {
    name: "Favicon Generator", slug: "favicon-generator", category: "Image & Design",
    desc: "Generate 16x16 to 512x512 app icons", free: true,
    metaTitle: "Favicon Generator – Create PNG Icons",
    metaDescription: "Generate 16x16, 32x32, 180x180, and 512x512 PNG favicons from any image or logo.",
    keywords: ["favicon generator","app icon generator","png favicon"],
  },
  {
    name: "CSS Gradient Generator", slug: "gradient-generator", category: "Image & Design",
    desc: "Build linear, radial, and conic CSS gradients", free: true,
    metaTitle: "CSS Gradient Generator with Live Preview",
    metaDescription: "Create linear, radial, and conic CSS gradients with live preview and one-click CSS copy.",
    keywords: ["css gradient generator","linear gradient","gradient maker"],
  },
  {
    name: "CSS Box Shadow Generator", slug: "box-shadow-generator", category: "Image & Design",
    desc: "Design CSS box shadows with live preview", free: true,
    metaTitle: "CSS Box Shadow Generator",
    metaDescription: "Visually design CSS box shadows with live preview and copy-ready CSS output.",
    keywords: ["css box shadow","box shadow generator","shadow maker"],
  },
  {
    name: "Color Contrast Checker", slug: "contrast-checker", category: "Image & Design",
    desc: "Check WCAG AA & AAA color contrast ratios", free: true,
    metaTitle: "WCAG Color Contrast Checker – AA & AAA",
    metaDescription: "Check foreground and background color contrast against WCAG 2.1 AA and AAA accessibility standards.",
    keywords: ["contrast checker","wcag contrast","accessibility color checker"],
  },

  // ── Text & Writing (10) ───────────────────────────────────
  {
    name: "Word Counter", slug: "word-counter", category: "Text & Writing",
    desc: "Count words, characters and reading time", free: true,
    metaTitle: "Word & Character Counter with Reading Time",
    metaDescription: "Paste text or type to count words, characters, sentences and paragraphs. Check estimated reading time as you edit.",
    keywords: ["GriffinKit word counter","word counter online free","character counter online"],
  },
  {
    name: "Case Converter", slug: "case-converter", category: "Text & Writing",
    desc: "Convert text between cases instantly", free: true,
    metaTitle: "Case Converter – Uppercase, Lowercase & More",
    metaDescription: "Convert text between uppercase, lowercase, title case, camelCase, snake_case and more.",
    keywords: ["GriffinKit case converter","case converter online free","text case converter"],
  },
  {
    name: "Lorem Ipsum Generator", slug: "lorem-ipsum", category: "Text & Writing",
    desc: "Generate placeholder paragraphs, sentences & words", free: true,
    metaTitle: "Lorem Ipsum Generator for Placeholder Text",
    metaDescription: "Generate placeholder Lorem Ipsum paragraphs, sentences, or words for your designs and mockups.",
    keywords: ["lorem ipsum generator","placeholder text","dummy text generator"],
  },
  {
    name: "Slug Generator", slug: "slug-generator", category: "Text & Writing",
    desc: "Convert titles into clean URL-friendly slugs", free: true,
    metaTitle: "URL Slug Generator – Convert Titles to Slugs",
    metaDescription: "Convert any title or phrase into a clean, URL-friendly slug.",
    keywords: ["slug generator","url slug generator","seo slug maker","url slug online","clean url converter"],
  },
  {
    name: "Duplicate Line Remover", slug: "remove-duplicate-lines", category: "Text & Writing",
    desc: "Remove duplicate and empty lines from text", free: true,
    metaTitle: "Remove Duplicate Lines from Text",
    metaDescription: "Remove duplicate lines from any text list with case-sensitivity and whitespace options.",
    keywords: ["remove duplicate lines","deduplicate text","unique lines"],
  },
  {
    name: "Line Sorter", slug: "sort-lines", category: "Text & Writing",
    desc: "Sort lines alphabetically, numerically, or randomly", free: true,
    metaTitle: "Sort Lines Alphabetically or Numerically",
    metaDescription: "Sort lines of text alphabetically, numerically, by character length, or shuffle them randomly.",
    keywords: ["sort lines","alphabetize text","line sorter online"],
  },
  {
    name: "Find & Replace", slug: "find-and-replace", category: "Text & Writing",
    desc: "Bulk find and replace with regex support", free: true,
    metaTitle: "Find & Replace Text with Regex Support",
    metaDescription: "Find and replace text in bulk with optional regular expressions and case sensitivity.",
    keywords: ["find and replace","regex replace","bulk text replace"],
  },
  {
    name: "Text Reverser", slug: "text-reverser", category: "Text & Writing",
    desc: "Reverse characters, words, or lines", free: true,
    metaTitle: "Reverse Text, Words or Lines",
    metaDescription: "Reverse text by characters, words, or lines.",
    keywords: ["text reverser","reverse string","backwards text"],
  },
  {
    name: "Markdown Table Generator", slug: "markdown-table-generator", category: "Text & Writing",
    desc: "Visual editor for clean Markdown tables", free: true,
    metaTitle: "Markdown Table Generator with Alignment",
    metaDescription: "Visually build and format Markdown tables with column alignment controls.",
    keywords: ["markdown table generator","md table maker","markdown table editor"],
  },
  {
    name: "Text-to-Speech Reader", slug: "text-to-speech", category: "Text & Writing",
    desc: "Listen to pasted text using browser voices", free: true,
    metaTitle: "Text to Speech – Read Text Aloud",
    metaDescription: "Hear a passage read aloud with the voices available in your browser. Adjust speed and pitch as you listen.",
    keywords: ["text to speech","tts online","read text aloud"],
  },

  // ── Converter & Data (10) ──────────────────────────────────

  {
    name: "Graph & Chart Generator", slug: "graph-generator", category: "Converter & Data",
    desc: "Plot X and Y values, customize charts and export images", free: true,
    metaTitle: "Free Graph Maker Online – Create Bar, Line & Pie Charts",
    metaDescription: "Enter X and Y values or import CSV and JSON. Customize bar spacing, margins, axes and colors, then download a PNG, SVG, JPG or PDF.",
    keywords: ["graph generator", "bar graph maker", "plot x and y", "line graph", "pie chart", "CSV chart"],
  },
  {
    name: "JSON to CSV Converter", slug: "json-to-csv", category: "Converter & Data",
    desc: "Convert JSON arrays into downloadable CSVs", free: true,
    metaTitle: "JSON to CSV Converter",
    metaDescription: "Convert JSON arrays or objects to CSV in your browser and download the result for use in a spreadsheet.",
    keywords: ["json to csv","convert json to csv","json csv converter"],
  },
  {
    name: "CSV to JSON Converter", slug: "csv-to-json", category: "Converter & Data",
    desc: "Parse CSV data into formatted JSON", free: true,
    metaTitle: "CSV to JSON Converter",
    metaDescription: "Parse CSV text into structured JSON arrays or objects with automatic type inference.",
    keywords: ["csv to json","convert csv to json","csv parser online"],
  },
  {
    name: "JSON ↔ YAML Converter", slug: "json-yaml-converter", category: "Converter & Data",
    desc: "Convert between JSON and YAML formats", free: true,
    metaTitle: "JSON to YAML & YAML to JSON Converter",
    metaDescription: "Convert between JSON and YAML formats cleanly and in your browser.",
    keywords: ["json to yaml","yaml to json","yaml converter"],
  },
  {
    name: "XML Formatter & JSON Converter", slug: "xml-formatter", category: "Converter & Data",
    desc: "Format, minify, or convert XML to JSON", free: true,
    metaTitle: "XML Formatter, Validator & Minifier",
    metaDescription: "Pretty-print, minify, validate, and convert XML documents into JSON in your browser.",
    keywords: ["xml formatter","xml to json","beautify xml"],
  },
  {
    name: "Number Base Converter", slug: "number-base-converter", category: "Converter & Data",
    desc: "Convert Binary, Octal, Decimal & Hex", free: true,
    metaTitle: "Binary, Decimal, Hex & Octal Converter",
    metaDescription: "Convert numbers between binary, octal, decimal and hexadecimal. Compare the same value in bases 2, 8, 10 and 16.",
    keywords: ["number base converter","binary to hex","decimal to binary"],
  },
  {
    name: "Unit Converter", slug: "unit-converter", category: "Converter & Data",
    desc: "Convert length, weight, temperature & data", free: true,
    metaTitle: "Unit Converter – Length, Weight & Temperature",
    metaDescription: "Convert between Length, Weight, Temperature, Area, Volume, and Data Storage units accurately.",
    keywords: ["unit converter","metric converter","temperature converter"],
  },
  {
    name: "Morse Code Translator", slug: "morse-code-translator", category: "Converter & Data",
    desc: "Translate text to Morse code with audio", free: true,
    metaTitle: "Morse Code Translator with Audio",
    metaDescription: "Translate text to Morse code and back, with live Web Audio API beep playback.",
    keywords: ["morse code translator","text to morse","morse audio"],
  },
  {
    name: "Roman Numeral Converter", slug: "roman-numeral-converter", category: "Converter & Data",
    desc: "Convert between numbers and Roman numerals", free: true,
    metaTitle: "Roman Numeral Converter – Numbers 1 to 3999",
    metaDescription: "Convert standard integers (1–3999) to Roman numerals and vice versa with strict validation.",
    keywords: ["roman numeral converter","number to roman","roman to number"],
  },

  // ── Date, Time & Math (8) ─────────────────────────────────
  {
    name: "Timestamp Converter", slug: "timestamp-converter", category: "Date, Time & Math",
    desc: "Convert Unix timestamps to human readable dates", free: true,
    metaTitle: "Unix Timestamp to Date & Epoch Converter",
    metaDescription: "Convert Unix timestamps to human-readable dates and back. Supports seconds and milliseconds, shows local and UTC time.",
    keywords: ["unix timestamp converter","milliseconds to date online","epoch time converter","timestamp to date"],
  },
  {
    name: "Timezone Converter", slug: "timezone-converter", category: "Date, Time & Math",
    desc: "Compare times across world timezones", free: true,
    metaTitle: "Time Zone Converter – Compare Local Times",
    metaDescription: "Convert dates and times across global timezones simultaneously. Compare UTC, EST, PST, GMT, IST, JST, and more.",
    keywords: ["timezone converter","world clock","time difference"],
  },
  {
    name: "Date & Age Calculator", slug: "date-calculator", category: "Date, Time & Math",
    desc: "Calculate exact age and days between dates", free: true,
    metaTitle: "Date Calculator – Days Between Dates & Age",
    metaDescription: "Calculate the exact duration between two dates in years, months, weeks, and days, or find your exact age and next birthday countdown.",
    keywords: ["date calculator","age calculator","days between dates"],
  },
  {
    name: "Percentage Calculator", slug: "percentage-calculator", category: "Date, Time & Math",
    desc: "Solve percentage, ratio & change problems", free: true,
    metaTitle: "Percentage Calculator – Increase & Decrease",
    metaDescription: "Calculate percentages, percentage increase or decrease, and percent change between two numbers.",
    keywords: ["percentage calculator","percent change","calculate percentage"],
  },
  {
    name: "Aspect Ratio Calculator", slug: "aspect-ratio-calculator", category: "Date, Time & Math",
    desc: "Calculate and scale 16:9, 4:3 & custom ratios", free: true,
    metaTitle: "Aspect Ratio Calculator for Images & Video",
    metaDescription: "Calculate simplified aspect ratios and scale image or video dimensions proportionally without distortion.",
    keywords: ["aspect ratio calculator","16:9 calculator","image ratio calculator","video resolution scaler","1080x608 aspect ratio"],
  },
  {
    name: "Pomodoro Timer", slug: "pomodoro-timer", category: "Date, Time & Math",
    desc: "Focus timer with work/break intervals & chime", free: true,
    metaTitle: "Pomodoro Timer with Custom Breaks",
    metaDescription: "Stay focused with customizable 25-minute work intervals, short and long breaks, and a gentle Web Audio chime.",
    keywords: ["pomodoro timer","focus timer","study timer"],
  },
  {
    name: "Stopwatch & Lap Timer", slug: "stopwatch", category: "Date, Time & Math",
    desc: "High-precision stopwatch with lap splits", free: true,
    metaTitle: "Online Stopwatch with Laps & Split Times",
    metaDescription: "Time a task, record laps and compare split times in your browser.",
    keywords: ["online stopwatch","lap timer","millisecond stopwatch"],
  },
  {
    name: "Random Picker & Dice", slug: "random-picker", category: "Date, Time & Math",
    desc: "Random numbers, coin flip, dice & list picker", free: true,
    metaTitle: "Random Picker – Numbers, Lists, Coins & Dice",
    metaDescription: "Generate random numbers, flip a coin, roll polyhedral dice, or pick a random winner from any list.",
    keywords: ["random picker","dice roller","coin flip","random number generator"],
  },

  // ── Additional 30 Top-Searched Client-Side Tools (100 Total) ──
  {
    name: "JSON to TypeScript", slug: "json-to-typescript", category: "Developer",
    desc: "Convert JSON objects into TypeScript interfaces", free: true,
    metaTitle: "JSON to TypeScript Interface Generator",
    metaDescription: "Convert JSON objects and arrays into clean TypeScript interfaces and types, 100% in your browser.",
    keywords: ["json to typescript","json to ts interface","typescript generator"],
  },
  {
    name: "Chmod Calculator", slug: "chmod-calculator", category: "Developer",
    desc: "Calculate Linux file permissions (octal & symbolic)", free: true,
    metaTitle: "Chmod Calculator – Linux File Permissions",
    metaDescription: "Calculate Linux file permissions in octal (755) and symbolic (rwxr-xr-x) formats with special bits and command flags.",
    keywords: ["chmod calculator","linux permissions calculator","linux rights calculator","chmod 755","octal permissions"],
  },
  {
    name: "HTTP Status Codes", slug: "http-status-codes", category: "Developer",
    desc: "Searchable reference for all HTTP status codes", free: true,
    metaTitle: "HTTP Status Codes & Meanings",
    metaDescription: "Quickly search and reference standard HTTP response status codes and their meanings.",
    keywords: ["http status codes","http error codes","404 500 status"],
  },
  {
    name: "UTM Link Builder", slug: "utm-builder", category: "Developer",
    desc: "Build campaign tracking URLs with UTM tags", free: true,
    metaTitle: "UTM Builder for Google Analytics Campaigns",
    metaDescription: "Build clean, properly encoded UTM campaign tracking URLs for Google Analytics and marketing.",
    keywords: ["utm builder","utm link generator","campaign url builder"],
  },
  {
    name: "Meta Tag Generator", slug: "meta-tag-generator", category: "Developer",
    desc: "Generate SEO meta, Open Graph & Twitter tags", free: true,
    metaTitle: "Meta Tag Generator for SEO & Social Sharing",
    metaDescription: "Generate SEO, Open Graph, and Twitter Card meta tags for your website's <head>.",
    keywords: ["meta tag generator","open graph generator","seo meta tags"],
  },
  {
    name: "JWT Generator", slug: "jwt-generator", category: "Security & Crypto",
    desc: "Sign HS256 JSON Web Tokens in your browser", free: true,
    metaTitle: "JWT Generator – Sign HS256, HS384 & HS512",
    metaDescription: "Create and sign HS256 / HS384 / HS512 JSON Web Tokens (JWT) locally using the Web Crypto API.",
    keywords: ["jwt generator","create jwt token","hs256 jwt"],
  },
  {
    name: "ROT13 & Caesar Cipher", slug: "rot13-caesar-cipher", category: "Security & Crypto",
    desc: "Encode and decode ROT13 and Caesar ciphers", free: true,
    metaTitle: "ROT13 & Caesar Cipher Encoder and Decoder",
    metaDescription: "Encode or decode text with ROT13 or a custom Caesar cipher shift.",
    keywords: ["rot13","caesar cipher","cipher decoder"],
  },
  {
    name: "CRC32 Checksum", slug: "crc32-checksum", category: "Security & Crypto",
    desc: "Calculate CRC32 checksums for text or files", free: true,
    metaTitle: "CRC32 Checksum Calculator for Files & Text",
    metaDescription: "Calculate CRC32 checksums for text or files in your browser.",
    keywords: ["crc32 calculator","crc32 checksum","file checksum"],
  },
  {
    name: "Wi-Fi QR Generator", slug: "wifi-qr-generator", category: "Security & Crypto",
    desc: "Create scannable Wi-Fi QR codes for guests", free: true,
    metaTitle: "Wi-Fi QR Code Generator",
    metaDescription: "Generate a scannable Wi-Fi QR code so guests can connect without typing your password.",
    keywords: ["wifi qr code","wifi qr generator","share wifi qr"],
  },
  {
    name: "PDF Text Extractor", slug: "pdf-text-extractor", category: "PDF",
    desc: "Extract all text from PDFs locally in browser", free: true,
    metaTitle: "PDF to Text – Extract Selectable Text",
    metaDescription: "Extract selectable text from PDF pages in your browser. Scanned pages without a text layer need OCR first.",
    keywords: ["pdf to text","extract text from pdf","pdf text extractor"],
  },
  {
    name: "PDF Page & Info Inspector", slug: "pdf-page-counter", category: "PDF",
    desc: "Inspect PDF page count, size & dimensions", free: true,
    metaTitle: "PDF Page Counter & Page Size Inspector",
    metaDescription: "Count PDF pages, inspect page dimensions, and view document metadata in your browser.",
    keywords: ["pdf page counter","pdf inspector","pdf dimensions"],
  },
  {
    name: "Markdown to PDF", slug: "markdown-to-pdf", category: "PDF",
    desc: "Convert Markdown documents to clean PDFs", free: true,
    metaTitle: "Markdown to PDF Converter with Live Preview",
    metaDescription: "Write or paste Markdown, preview it live, and export a clean PDF document in your browser.",
    keywords: ["markdown to pdf","md to pdf","convert markdown to pdf"],
  },
  {
    name: "Color Palette Generator", slug: "color-palette-generator", category: "Image & Design",
    desc: "Generate harmonious 5-color palettes", free: true,
    metaTitle: "Color Palette Generator with CSS Export",
    metaDescription: "Generate harmonious 5-color palettes using color theory rules and export CSS variables.",
    keywords: ["color palette generator","color harmony","css color palette"],
  },
  {
    name: "PX to REM Converter", slug: "px-to-rem-converter", category: "Image & Design",
    desc: "Convert CSS px, rem, and em units instantly", free: true,
    metaTitle: "PX to REM & EM Converter",
    metaDescription: "Convert pixels (px) to rem/em and back with a customizable root font size and quick reference table.",
    keywords: ["px to rem","rem to px","css unit converter","px to em converter"],
  },
  {
    name: "Social Image Size Guide", slug: "aspect-ratio-resizer", category: "Image & Design",
    desc: "Social media image sizes & aspect ratio scaler", free: true,
    metaTitle: "Social Media Image Sizes & Aspect Ratios",
    metaDescription: "Look up social media image dimensions, check aspect ratios and scale a preset to a different size.",
    keywords: ["social media image sizes","instagram size","youtube thumbnail size"],
  },
  {
    name: "SVG Optimizer", slug: "svg-optimizer", category: "Image & Design",
    desc: "Clean and minify SVG markup locally", free: true,
    metaTitle: "SVG Optimizer & Minifier",
    metaDescription: "Clean, minify, and optimize SVG markup in your browser by stripping metadata, comments, and redundant whitespace.",
    keywords: ["svg optimizer","minify svg","svg cleaner"],
  },
  {
    name: "Placeholder Image Generator", slug: "placeholder-image-generator", category: "Image & Design",
    desc: "Generate custom PNG placeholder images", free: true,
    metaTitle: "Placeholder Image Generator for Custom PNGs",
    metaDescription: "Generate custom-sized placeholder PNG images with custom colors and text using HTML5 Canvas.",
    keywords: ["placeholder image generator","dummy image","png placeholder"],
  },
  {
    name: "Readability Checker", slug: "readability-checker", category: "Text & Writing",
    desc: "Check Flesch-Kincaid reading ease & grade level", free: true,
    metaTitle: "Flesch-Kincaid Readability & Grade Checker",
    metaDescription: "Analyze your text with Flesch-Kincaid Reading Ease and Grade Level scores in your browser.",
    keywords: ["readability checker","flesch kincaid","reading level"],
  },
  {
    name: "Text to Binary Converter", slug: "text-to-binary", category: "Text & Writing",
    desc: "Convert text to 8-bit binary and back", free: true,
    metaTitle: "Text to Binary & Binary to Text Converter",
    metaDescription: "Convert plain text to 8-bit binary (UTF-8 / ASCII) or decode binary back to readable text.",
    keywords: ["text to binary","binary translator","binary to text"],
  },
  {
    name: "Whitespace Cleaner", slug: "whitespace-cleaner", category: "Text & Writing",
    desc: "Remove extra spaces, tabs & blank lines", free: true,
    metaTitle: "Remove Extra Spaces & Blank Lines from Text",
    metaDescription: "Remove extra spaces, tabs, trailing whitespace, and blank lines from text.",
    keywords: ["remove extra spaces","whitespace cleaner","clean text"],
  },
  {
    name: "JSON String Escape", slug: "json-escape-unescape", category: "Text & Writing",
    desc: "Escape and unescape JSON strings safely", free: true,
    metaTitle: "JSON String Escape & Unescape Tool",
    metaDescription: "Escape special characters for JSON strings or unescape JSON-encoded text back to plain text.",
    keywords: ["json escape","json unescape","escape string for json"],
  },
  {
    name: "Word Frequency Counter", slug: "word-frequency-counter", category: "Text & Writing",
    desc: "Analyze word & keyword density in any text", free: true,
    metaTitle: "Word Frequency & Keyword Density Counter",
    metaDescription: "Count how often each word appears in your text to spot repetition and analyze keyword density.",
    keywords: ["keyword frequency counter","word frequency counter","keyword density checker","most used words"],
  },
  {
    name: "HEX to RGB Converter", slug: "hex-to-rgb", category: "Converter & Data",
    desc: "Convert HEX, RGB, and HSL colors bidirectionally", free: true,
    metaTitle: "HEX to RGB & HSL Color Converter",
    metaDescription: "Convert colors seamlessly between HEX, RGB, and HSL formats with a live color preview.",
    keywords: ["hex to rgb","rgb to hex","hsl converter"],
  },
  {
    name: "Data Size Converter", slug: "data-size-converter", category: "Converter & Data",
    desc: "Convert Bytes, KB, MB, GB, TB & KiB/MiB", free: true,
    metaTitle: "Data Size Converter – Bytes, MB, GB & GiB",
    metaDescription: "Convert between Bytes, KB, MB, GB, TB (decimal SI) and KiB, MiB, GiB, TiB (binary IEC).",
    keywords: ["data size converter","mb to gb","bytes to mb"],
  },
  {
    name: "Speed Converter", slug: "speed-converter", category: "Converter & Data",
    desc: "Convert MPH, KPH, m/s, Knots & Mach", free: true,
    metaTitle: "Speed Converter – MPH, KPH, Knots & Mach",
    metaDescription: "Convert speeds between MPH, KPH, meters per second (m/s), Knots, ft/s, and Mach.",
    keywords: ["speed converter","mph to kph","knots to mph","kph to mph","mach converter"],
  },
  {
    name: "SQL to JSON Converter", slug: "sql-to-json", category: "Converter & Data",
    desc: "Convert SQL INSERTs or tables into JSON", free: true,
    metaTitle: "SQL to JSON Converter for INSERT Statements",
    metaDescription: "Convert SQL INSERT statements or pipe-delimited SQL query result tables into clean JSON.",
    keywords: ["sql to json","convert sql to json","sql insert to json"],
  },
  {
    name: "Loan & EMI Calculator", slug: "loan-emi-calculator", category: "Date, Time & Math",
    desc: "Calculate monthly EMI, interest & schedule", free: true,
    metaTitle: "Loan EMI Calculator with Repayment Schedule",
    metaDescription: "Calculate your monthly loan or mortgage EMI, total interest payable, and full amortization schedule.",
    keywords: ["emi calculator","loan calculator","mortgage calculator"],
  },
  {
    name: "Compound Interest Calculator", slug: "compound-interest-calculator", category: "Date, Time & Math",
    desc: "Project investment growth with compounding", free: true,
    metaTitle: "Compound Interest Calculator with Deposits",
    metaDescription: "Project your investment growth over time with regular monthly contributions and flexible compounding frequencies.",
    keywords: ["compound interest calculator","investment calculator","savings growth"],
  },
  {
    name: "Discount Calculator", slug: "discount-calculator", category: "Date, Time & Math",
    desc: "Calculate sale price, savings & stacked discounts", free: true,
    metaTitle: "Discount Calculator with Sales Tax",
    metaDescription: "Calculate sale prices, total savings, stacked discounts, and final price after sales tax.",
    keywords: ["discount calculator","sale price calculator","percent off"],
  },
  {
    name: "BMI Calculator", slug: "bmi-calculator", category: "Date, Time & Math",
    desc: "Calculate Body Mass Index & healthy weight range", free: true,
    metaTitle: "Adult BMI Calculator – Metric & Imperial",
    metaDescription: "Calculate BMI from adult measurements in metric or imperial units. Adult ranges do not apply to children or teens.",
    keywords: ["bmi calculator","body mass index","ideal weight calculator"],
  },
  {
    name: "Derivative Calculator", slug: "derivative-calculator", category: "Date, Time & Math",
    desc: "Compute symbolic derivatives & slopes step by step", free: true,
    metaTitle: "Derivative Calculator – Differentiate Functions",
    metaDescription: "Find the symbolic derivative of a function and evaluate its slope at a specific x value in your browser.",
    keywords: ["derivative calculator","differentiation calculator","d/dx calculator"],
  },
  {
    name: "Integral Calculator", slug: "integral-calculator", category: "Date, Time & Math",
    desc: "Compute indefinite & definite integrals step by step", free: true,
    metaTitle: "Definite & Indefinite Integral Calculator",
    metaDescription: "Find an antiderivative or enter bounds to calculate a definite integral in your browser.",
    keywords: ["integral calculator","integration calculator","definite integral"],
  },
  {
    name: "Coin Flip", slug: "coin-flip", category: "Date, Time & Math",
    desc: "Flip a virtual 3D coin online for Heads or Tails", free: true,
    metaTitle: "Flip a Coin Online – Heads or Tails",
    metaDescription: "Flip a virtual 3D coin online for instant Heads or Tails decisions with live stats.",
    keywords: ["coin flip online","flip a coin","virtual coin toss","heads or tails"],
  },
  {
    name: "Dice Roller", slug: "dice-roller", category: "Date, Time & Math",
    desc: "Roll virtual D4, D6, D8, D10, D12 & D20 dice", free: true,
    metaTitle: "Online Dice Roller – Roll D4 to D20",
    metaDescription: "Roll virtual D4, D6, D8, D10, D12, and D20 dice online with a 2-second roll animation.",
    keywords: ["dice roller online","roll dice","d20 roller","virtual dice"],
  },
  {
    name: "List Randomizer", slug: "list-randomizer", category: "Date, Time & Math",
    desc: "Shuffle a list or pick a random winner online", free: true,
    metaTitle: "List Randomizer & Random Name Picker",
    metaDescription: "Pick a random winner from any list with a 2-second live draw, or shuffle the entire list.",
    keywords: ["list randomizer","random name picker","shuffle list online","random winner generator"],
  },
  {
    name: "Random Number Generator", slug: "random-number-generator", category: "Date, Time & Math",
    desc: "Generate random numbers within any range", free: true,
    metaTitle: "Random Number Generator with Min & Max",
    metaDescription: "Generate a random number between any minimum and maximum limit with a 2-second live roll.",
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
