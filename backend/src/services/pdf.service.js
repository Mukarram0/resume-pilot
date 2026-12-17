const PDFDocument = require("pdfkit");

const colors = {
    heading: "#203D3D",
    text: "#222222",
    secondary: "#555555",
    divider: "#7DA5A3"
};


/**
 * @description Accept only web URLs for professional link annotations.
 */
function normalizeLink(value) {

    if (!value || !value.trim()) return null;

    const input = value.trim();

    // Accept full HTTP(S) URLs or bare domain names.
    if (!/^https?:\/\//i.test(input) && !/^[a-z\d.-]+\.[a-z]{2,}(?:\/|$)/i.test(input)) {
        return null;
    }

    try {

        const url = new URL(
            /^https?:\/\//i.test(input)
                ? input
                : `https://${input}`
        );

        return ["http:", "https:"].includes(url.protocol)
            ? url.href
            : null;

    } catch {
        return null;
    }
}


/**
 * @description Keep the most relevant complete content when space is limited.
 * Contact details and education are not removed or truncated.
 */
function conciseResume(resume, minimal = false) {

    const limitEntries = (entries, count) =>
        entries.slice(0, count).map(entry => ({
            ...entry,
            bullets: entry.bullets.slice(0, minimal ? 1 : 2)
        }));

    return {
        ...resume,

        summary: resume.summary.slice(0, minimal ? 1 : 2),

        // Preserve skill categories instead of removing the entire tech stack.
        skills: resume.skills.slice(0, 6).map(group => ({
            ...group,
            items: group.items.slice(0, minimal ? 4 : 6)
        })),

        projects: limitEntries(
            resume.projects,
            minimal ? 2 : 3
        ),

        experience: limitEntries(
            resume.experience,
            minimal ? 1 : 2
        ),

        certifications: resume.certifications.slice(
            0,
            minimal ? 1 : 3
        )
    };
}


/**
 * @description Render an A4 resume and return its actual page count.
 */
function renderResume(resume, compact = false) {

    return new Promise((resolve, reject) => {

        const doc = new PDFDocument({
            size: "A4",
            margin: compact ? 36 : 45,
            bufferPages: true
        });

        const chunks = [];

        const bodySize = compact ? 10 : 10.5;
        const smallSize = compact ? 9.5 : 10;
        const lineGap = compact ? 1 : 2;
        const sectionGap = compact ? 0.4 : 0.7;

        const left = doc.page.margins.left;

        const contentWidth =
            doc.page.width - left - doc.page.margins.right;

        doc.on("data", chunk => chunks.push(chunk));
        doc.on("error", reject);


        /**
         * Keep a heading with the content below it.
         */
        function ensureSpace(height) {

            if (
                doc.y + height >
                doc.page.height - doc.page.margins.bottom
            ) {
                doc.addPage();
            }
        }


        /**
         * Draw a consistent teal section heading and divider.
         */
        function addHeading(heading) {

            ensureSpace(compact ? 55 : 75);

            doc.font("Helvetica-Bold")
                .fontSize(compact ? 11.5 : 12)
                .fillColor(colors.heading)
                .text(heading.toUpperCase());

            doc.moveDown(0.2);

            doc.moveTo(left, doc.y)
                .lineTo(left + contentWidth, doc.y)
                .lineWidth(0.6)
                .strokeColor(colors.divider)
                .stroke();

            doc.moveDown(compact ? 0.25 : 0.4);
        }


        /**
         * Display real web links as clickable, compact labels.
         */
        function addLinks(items, centered = false) {

            const links = items
                .map(item => ({
                    label: item.label,
                    url: normalizeLink(item.url)
                }))
                .filter(item => item.url);

            if (!links.length) return;

            ensureSpace(18);

            doc.font("Helvetica")
                .fontSize(smallSize)
                .fillColor(colors.heading);

            const separator = "  |  ";

            const totalWidth = doc.widthOfString(
                links.map(link => link.label).join(separator)
            );

            let x = centered
                ? left + (contentWidth - totalWidth) / 2
                : left;

            const y = doc.y;

            for (let i = 0; i < links.length; i++) {

                const { label, url } = links[i];

                doc.text(label, x, y, {
                    link: url,
                    underline: true,
                    lineBreak: false
                });

                x += doc.widthOfString(label);

                if (i < links.length - 1) {

                    doc.text(separator, x, y, {
                        lineBreak: false
                    });

                    x += doc.widthOfString(separator);
                }
            }

            doc.x = left;
            doc.y = y + doc.currentLineHeight(true) + 2;
        }


        /**
         * Render plain text sections, omitting empty sections.
         */
        function addTextSection(heading, lines) {

            const content = lines.filter(line => line.trim());

            if (!content.length) return;

            addHeading(heading);

            doc.font("Helvetica")
                .fontSize(bodySize)
                .fillColor(colors.text);

            for (const line of content) {

                doc.text(line, {
                    lineGap
                });
            }

            doc.moveDown(sectionGap);
        }


        /**
         * Keep technical skills grouped and easy to scan.
         */
        function addSkillSection(groups) {

            const skills = groups.filter(
                group => group.items.length
            );

            if (!skills.length) return;

            addHeading("Technical Skills");

            for (const group of skills) {

                doc.font("Helvetica-Bold")
                    .fontSize(bodySize)
                    .fillColor(colors.text)
                    .text(`${group.category}: `, {
                        continued: true,
                        lineGap
                    });

                doc.font("Helvetica")
                    .text(group.items.join(", "), {
                        continued: false,
                        lineGap
                    });
            }

            doc.moveDown(sectionGap);
        }


        /**
         * Render project or professional experience details.
         */
        function addEntrySection(
            heading,
            entries,
            isProject = false
        ) {

            if (!entries.length) return;

            addHeading(heading);

            for (const entry of entries) {

                ensureSpace(45);

                // Project name or job title
                doc.font("Helvetica-Bold")
                    .fontSize(compact ? 10.5 : 11)
                    .fillColor(colors.text)
                    .text(entry.title);

                // Technologies or organization and employment dates
                const details = isProject
                    ? entry.technologies.join(", ")
                    : [entry.organization, entry.dates]
                        .filter(Boolean)
                        .join(" | ");

                if (details) {

                    doc.font("Helvetica-Oblique")
                        .fontSize(smallSize)
                        .fillColor(colors.secondary)
                        .text(details, {
                            lineGap: 1
                        });
                }

                // Optional project links
                if (isProject) {

                    addLinks([
                        {
                            label: "GitHub",
                            url: entry.github
                        },
                        {
                            label: "Live Demo",
                            url: entry.liveUrl
                        }
                    ]);
                }

                // Project descriptions or work responsibilities
                if (entry.bullets.length) {

                    doc.font("Helvetica")
                        .fontSize(bodySize)
                        .fillColor(colors.text)
                        .list(entry.bullets, {
                            bulletRadius: 1.5,
                            bulletIndent: 5,
                            textIndent: 15,
                            lineGap
                        });
                }

                doc.moveDown(compact ? 0.3 : 0.5);
            }

            doc.moveDown(0.2);
        }


        // ==========================================
        // CANDIDATE NAME AND CONTACT DETAILS
        // ==========================================

        doc.font("Helvetica-Bold")
            .fontSize(compact ? 20 : 22)
            .fillColor(colors.heading)
            .text(resume.name || "Resume", {
                align: "center"
            });

        const contact = [
            resume.contact.email,
            resume.contact.phone,
            resume.contact.location
        ].filter(Boolean).join(" | ");

        if (contact) {

            doc.moveDown(0.2);

            doc.font("Helvetica")
                .fontSize(smallSize)
                .fillColor(colors.secondary)
                .text(contact, {
                    align: "center",
                    lineGap: 1
                });
        }

        addLinks([
            {
                label: "LinkedIn",
                url: resume.contact.linkedin
            },
            {
                label: "GitHub",
                url: resume.contact.github
            },
            {
                label: "Portfolio",
                url: resume.contact.portfolio
            }
        ], true);

        doc.moveDown(compact ? 0.5 : 0.8);


        // ==========================================
        // PROFESSIONAL SUMMARY
        // ==========================================

        addTextSection(
            "Professional Summary",
            resume.summary.length
                ? [resume.summary.join(" ")]
                : []
        );


        // ==========================================
        // TECHNICAL SKILLS
        // ==========================================

        addSkillSection(resume.skills);


        // ==========================================
        // WORK EXPERIENCE
        // ==========================================

        addEntrySection(
            "Work Experience",
            resume.experience
        );


        // ==========================================
        // PROJECTS
        // ==========================================

        addEntrySection(
            "Projects",
            resume.projects,
            true
        );


        // ==========================================
        // EDUCATION
        // ==========================================

        addTextSection(
            "Education",
            resume.education
        );


        // ==========================================
        // CERTIFICATIONS
        // ==========================================

        addTextSection(
            "Certifications",
            resume.certifications
        );


        // Get the actual number of generated pages
        const pageCount = doc.bufferedPageRange().count;

        doc.on("end", () => {

            resolve({
                buffer: Buffer.concat(chunks),
                pageCount
            });
        });

        doc.end();
    });
}


/**
 * @description Generate an exactly one-page resume PDF.
 * @param {Object} resume - Zod-validated AI resume data.
 * @returns {Promise<Buffer>} A one-page PDF buffer.
 */
async function generateResumePdf(resume) {

    // Attempt 1: Standard layout
    let result = await renderResume(resume);

    if (result.pageCount === 1) {
        return result.buffer;
    }


    // Attempt 2: Compact layout without removing content
    result = await renderResume(resume, true);

    if (result.pageCount === 1) {
        return result.buffer;
    }


    // Attempt 3: Reduce less important content
    result = await renderResume(
        conciseResume(resume),
        true
    );

    if (result.pageCount === 1) {
        return result.buffer;
    }


    // Attempt 4: Minimal content with compact layout
    result = await renderResume(
        conciseResume(resume, true),
        true
    );

    if (result.pageCount !== 1) {

        throw new Error(
            "Resume is too long to fit on one page."
        );
    }

    return result.buffer;
}


module.exports = {
    generateResumePdf
};