import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const mdPath = path.join(__dirname, "PhysioCare_Project_Report.md");
const htmlPath = path.join(__dirname, "PhysioCare_Project_Report.html");

let mdContent = fs.readFileSync(mdPath, "utf-8");

// Convert markdown to clean HTML
function mdToHtml(md) {
  let lines = md.split("\n");
  let html = [];
  let inTable = false;
  let inCode = false;
  let codeBlock = [];

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    if (line.startsWith("```")) {
      if (inCode) {
        html.push(`<pre><code>${codeBlock.join("\n")}</code></pre>`);
        codeBlock = [];
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      codeBlock.push(line.replace(/</g, "&lt;").replace(/>/g, "&gt;"));
      continue;
    }

    // Tables
    if (line.trim().startsWith("|") && line.trim().endsWith("|")) {
      let cells = line.split("|").slice(1, -1).map(c => c.trim());
      if (!inTable) {
        inTable = true;
        html.push(`<table><thead><tr>${cells.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>`);
      } else if (line.includes("---")) {
        // Separator line, ignore
      } else {
        html.push(`<tr>${cells.map(c => `<td>${c}</td>`).join("")}</tr>`);
      }
      continue;
    } else if (inTable) {
      html.push("</tbody></table>");
      inTable = false;
    }

    // Headings
    if (line.startsWith("# ")) {
      html.push(`<h1>${line.slice(2)}</h1>`);
      continue;
    }
    if (line.startsWith("## ")) {
      html.push(`<h2>${line.slice(3)}</h2>`);
      continue;
    }
    if (line.startsWith("### ")) {
      html.push(`<h3>${line.slice(4)}</h3>`);
      continue;
    }
    if (line.startsWith("#### ")) {
      html.push(`<h4>${line.slice(5)}</h4>`);
      continue;
    }

    // Horizontal rule
    if (line.trim() === "---") {
      html.push("<hr/>");
      continue;
    }

    // Images
    let imgMatch = line.match(/!\[(.*?)\]\((.*?)\)/);
    if (imgMatch) {
      let alt = imgMatch[1];
      let src = imgMatch[2];
      // Normalize to local relative filename
      let basename = path.basename(src);
      html.push(`<div class="figure-container"><img src="./${basename}" alt="${alt}" class="report-img" /></div>`);
      continue;
    }

    // Unordered list
    if (line.trim().startsWith("* ") || line.trim().startsWith("- ")) {
      let item = line.trim().slice(2);
      html.push(`<li>${formatInline(item)}</li>`);
      continue;
    }

    // Numbered list
    let numMatch = line.trim().match(/^(\d+)\.\s+(.*)/);
    if (numMatch) {
      html.push(`<li><strong>${numMatch[1]}.</strong> ${formatInline(numMatch[2])}</li>`);
      continue;
    }

    // Empty line
    if (!line.trim()) {
      continue;
    }

    html.push(`<p>${formatInline(line)}</p>`);
  }

  if (inTable) html.push("</tbody></table>");
  return html.join("\n");
}

function formatInline(str) {
  return str
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

const bodyHtml = mdToHtml(mdContent);

const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>PhysioCare — Academic Project Report</title>
  <style>
    @page {
      size: A4;
      margin: 20mm;
    }
    body {
      font-family: 'Segoe UI', Calibri, Arial, sans-serif;
      line-height: 1.6;
      color: #2d3748;
      background: #f7fafc;
      padding: 30px;
      max-width: 900px;
      margin: auto;
      box-shadow: 0 4px 12px rgba(0,0,0,0.08);
      background-color: #ffffff;
    }
    h1 {
      color: #1a365d;
      font-size: 28px;
      text-align: center;
      margin-top: 10px;
      margin-bottom: 8px;
      border-bottom: 2px solid #2b6cb0;
      padding-bottom: 8px;
    }
    h2 {
      color: #2b6cb0;
      font-size: 22px;
      margin-top: 28px;
      margin-bottom: 12px;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 6px;
    }
    h3 {
      color: #2d3748;
      font-size: 18px;
      margin-top: 20px;
      margin-bottom: 10px;
    }
    h4 {
      color: #4a5568;
      font-size: 15px;
      margin-top: 16px;
      margin-bottom: 8px;
    }
    p {
      margin: 8px 0;
      text-align: justify;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 16px 0;
      font-size: 14px;
    }
    th, td {
      border: 1px solid #cbd5e0;
      padding: 10px 12px;
      text-align: left;
    }
    th {
      background-color: #ebf8ff;
      color: #2b6cb0;
      font-weight: 600;
    }
    tr:nth-child(even) {
      background-color: #f7fafc;
    }
    code {
      background-color: #edf2f7;
      color: #c53030;
      padding: 2px 5px;
      border-radius: 4px;
      font-family: 'Consolas', monospace;
      font-size: 13px;
    }
    pre {
      background-color: #1a202c;
      color: #edf2f7;
      padding: 14px;
      border-radius: 6px;
      overflow-x: auto;
      font-family: 'Consolas', monospace;
      font-size: 13px;
      line-height: 1.4;
    }
    pre code {
      background: none;
      color: inherit;
      padding: 0;
    }
    li {
      margin: 6px 0;
      margin-left: 20px;
    }
    hr {
      border: 0;
      height: 1px;
      background: #e2e8f0;
      margin: 24px 0;
    }
    .figure-container {
      text-align: center;
      margin: 20px 0;
    }
    .report-img {
      max-width: 100%;
      height: auto;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.05);
    }
    .cover-box {
      border: 2px solid #2b6cb0;
      padding: 24px;
      text-align: center;
      margin: 20px 0;
      border-radius: 8px;
      background: #f7fafc;
    }
    @media print {
      body {
        box-shadow: none;
        padding: 0;
        max-width: 100%;
      }
      h2 {
        page-break-before: auto;
      }
      table, pre, .figure-container {
        page-break-inside: avoid;
      }
    }
  </style>
</head>
<body>
${bodyHtml}
</body>
</html>`;

fs.writeFileSync(htmlPath, fullHtml, "utf-8");
console.log("Successfully generated:", htmlPath);
