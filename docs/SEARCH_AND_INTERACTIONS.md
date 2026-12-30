# Tool search and interaction decisions

## Homepage discovery

Show three examples of combining tools after the category directory. Each links to two catalog entries and explains how to transfer the output manually. This gives visitors a starting point for common tasks without adding file storage or a new processing pipeline. Category headings link to the static collections so the homepage exposes all seven destinations.

Use eight native disclosures in two independent columns that stack on narrow screens. This keeps the file limits, keyboard shortcuts and privacy answers accessible without adding a client-side accordion or pushing quick actions below a long introduction.

## Search intent

The December 2026 search sample covered four English queries. Results vary by location and date. These pages appeared in the sample. Their positions and traffic are not measurements of GriffinKit's performance.

| Query | Observed result | GriffinKit decision |
| --- | --- | --- |
| merge pdf online | [iLovePDF](https://www.ilovepdf.com/merge_pdf) emphasizes file order | Lead with merging, dragging files into order and local processing. |
| image compressor online | [RapidTables](https://www.rapidtables.com/convert/image/image-compress.html) lists formats and batch saving | Name JPG, PNG and WebP and show the 20-image limit up front. |
| json formatter online | [JSONLint](https://jsonlint.com/json-formatter) describes validation alongside formatting | Explain the choice between readable and compact output. |
| word counter online | [QuillBot](https://quillbot.com/word-counter) explains the paste-and-count workflow | Show the counts and reading estimate users get as they type. |

Use the catalog as the source for 109 task-specific titles and descriptions. Keep the brand in the layout template. Automatic length cuts lost meaningful words and generic suffixes could misrepresent network use. Reuse the descriptions in social previews and application schema. Keep one URL per tool to avoid splitting equivalent tasks across near-identical pages.

## Discovery and verification

Publish static category pages for security, conversion and math alongside the four existing collections. Use them in breadcrumbs and the footer. Keep library hash filters for interactive navigation. A fragment alone cannot serve distinct HTML for a category.

Build the sitemap from category paths and tools. Omit modification dates until there is a reliable per-page change source. Rebuilding unchanged pages gave every URL a misleading date. See [Google's sitemap guidance](https://developers.google.com/search/blog/2023/06/sitemaps-lastmod-ping).

PageTrim referenced an obsolete slug and inherited the homepage canonical. Fail on missing catalog entries at build time. Tests also check route bindings, unique copy and schema consistency. The Markdown to PDF sample renders its own document heading in the live preview.

After deployment, inspect PageTrim and the new category URLs in Search Console. Compare clicks, impressions, CTR and average position by page and query over equivalent 28-day periods, segmented by country and device. Check impressions before interpreting CTR changes. Prioritize useful additions for queries where the tool already gets impressions. No private search analytics informed this sample.

## Button feedback

Use CSS for hover lift on fine pointers and a small press response on controls and tool cards. Keep the existing keyboard focus ring. Reduced motion retains immediate shadow feedback without movement. Exclude disabled and draggable controls so feedback does not interfere with sorting. JavaScript pointer listeners and animation dependencies would add work on every tool page for a native CSS interaction.
