/* Study Resources & Syllabus scanner + zero-dependency DOCX reader
   Scans public/syllabus/ recursively and falls back to src/syllabus-manifest.json on serverless runtimes.
   Developed by Syed Muhammad Tayyab */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SYLLABUS_DIR = path.join(__dirname, '..', 'public', 'syllabus');
const MANIFEST_PATH = path.join(__dirname, 'syllabus-manifest.json');
const SUPPORTED_EXT = new Set(['.pdf', '.docx', '.doc', '.png', '.jpg', '.jpeg', '.webp', '.txt', '.pptx', '.xlsx']);

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

function decodeXml(str) {
  return String(str || '')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

/* Extract word/document.xml from a .docx ZIP archive using built-in zlib */
function readDocxXml(filePath) {
  const buf = fs.readFileSync(filePath);
  // Find End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) return null;

  const cdOffset = buf.readUInt32LE(eocdOffset + 16);
  const totalEntries = buf.readUInt16LE(eocdOffset + 10);
  let pos = cdOffset;

  for (let i = 0; i < totalEntries && pos + 46 <= buf.length; i++) {
    if (buf.readUInt32LE(pos) !== 0x02014b50) break;
    const method = buf.readUInt16LE(pos + 10);
    const compSize = buf.readUInt32LE(pos + 20);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localHeaderOffset = buf.readUInt32LE(pos + 42);
    const fileName = buf.toString('utf8', pos + 46, pos + 46 + nameLen);

    if (fileName === 'word/document.xml') {
      if (buf.readUInt32LE(localHeaderOffset) !== 0x04034b50) return null;
      const lNameLen = buf.readUInt16LE(localHeaderOffset + 26);
      const lExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + lNameLen + lExtraLen;
      const compressed = buf.subarray(dataStart, dataStart + compSize);
      if (method === 0) return compressed.toString('utf8');
      if (method === 8) return zlib.inflateRawSync(compressed).toString('utf8');
      return null;
    }
    pos += 46 + nameLen + extraLen + commentLen;
  }
  return null;
}

function parseDocxContent(filePath) {
  try {
    const xml = readDocxXml(filePath);
    if (!xml) return { sections: [], subjects: [], note: '' };

    const paragraphs = [];
    const pRegex = /<w:p\b[^>]*>([\s\S]*?)<\/w:p>/g;
    let pm;
    while ((pm = pRegex.exec(xml)) !== null) {
      const pXml = pm[1];
      const texts = [];
      const tRegex = /<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g;
      let tm;
      while ((tm = tRegex.exec(pXml)) !== null) {
        texts.push(decodeXml(tm[1]));
      }
      const line = texts.join('').replace(/\s+/g, ' ').trim();
      if (line) paragraphs.push(line);
    }

    const sections = [];
    const subjects = [];
    let current = null;
    let note = '';

    for (const line of paragraphs) {
      // Skip repeated document header boilerplate
      if (/^(FAITH SCHOOL SYSTEM|ADMISSION ASSESSMENT SYLLABUS|excellence with peace of mind and soul)$/i.test(line)) {
        continue;
      }
      if (/^(PREP CLASS|CLASS ONE|GRADE \d+|Grade (Six|Seven|Eight|Nine|Ten|\d+))$/i.test(line)) {
        continue;
      }
      // Numbered subject heading like "1. English Language", "2. Mathematics", "3. Urdu"
      const secMatch = line.match(/^(\d+)\.\s+(.+)$/);
      if (secMatch && line.length < 60 && !/\.$/.test(line.replace(/^(\d+)\.\s+/, ''))) {
        current = { heading: line, items: [] };
        sections.push(current);
        const subjName = secMatch[2].trim();
        subjects.push(subjName === 'اردو' ? 'Urdu (اردو)' : subjName);
        continue;
      }
      if (/^Note:/i.test(line)) {
        note = line;
        continue;
      }
      if (!current) {
        current = { heading: 'Assessment Overview', items: [] };
        sections.push(current);
      }
      current.items.push(line);
    }

    return { sections, subjects, note };
  } catch {
    return { sections: [], subjects: [], note: '' };
  }
}

function detectGradeInfo(filename, relDir) {
  const base = filename.replace(/\.[^.]+$/, '');
  const cleanName = base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();

  if (/\bprep\b/i.test(cleanName)) {
    return {
      grade: 'Prep Class',
      gradeOrder: 0,
      categoryId: 'early-junior',
      categoryName: 'Early Years & Junior Primary',
      categoryDesc: 'Admission assessment syllabi for Prep Class, Class One, and Grade 2.',
    };
  }
  if (/\b(class\s*one|grade\s*1)\b/i.test(cleanName)) {
    return {
      grade: 'Class One',
      gradeOrder: 1,
      categoryId: 'early-junior',
      categoryName: 'Early Years & Junior Primary',
      categoryDesc: 'Admission assessment syllabi for Prep Class, Class One, and Grade 2.',
    };
  }
  const gradeMatch = cleanName.match(/\bgrade\s*(\d+|two|three|four|five|six|seven|eight|nine|ten)\b/i);
  if (gradeMatch) {
    const wordMap = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
    const raw = gradeMatch[1].toLowerCase();
    const num = wordMap[raw] || parseInt(raw, 10);
    if (num === 2) {
      return {
        grade: 'Grade 2',
        gradeOrder: 2,
        categoryId: 'early-junior',
        categoryName: 'Early Years & Junior Primary',
        categoryDesc: 'Admission assessment syllabi for Prep Class, Class One, and Grade 2.',
      };
    }
    if (num >= 3 && num <= 5) {
      return {
        grade: `Grade ${num}`,
        gradeOrder: num,
        categoryId: 'upper-primary',
        categoryName: 'Upper Primary (Grades 3–5)',
        categoryDesc: 'Admission assessment syllabi covering English, Mathematics, and Urdu for Grades 3 to 5.',
      };
    }
    if (num >= 6 && num <= 10) {
      return {
        grade: `Grade ${num}`,
        gradeOrder: num,
        categoryId: 'lower-secondary',
        categoryName: 'Lower Secondary (Grades 6–7)',
        categoryDesc: 'Admission test syllabi and preparation guides for Grade 6 and Grade 7.',
      };
    }
  }

  if (relDir && relDir !== '.') {
    const folder = relDir.split('/')[0].replace(/[_-]+/g, ' ').trim();
    const catId = folder.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'other';
    return {
      grade: folder,
      gradeOrder: 90,
      categoryId: catId,
      categoryName: folder,
      categoryDesc: `Academic documents and resources from ${folder}.`,
    };
  }

  return {
    grade: 'General',
    gradeOrder: 99,
    categoryId: 'general',
    categoryName: 'Academic & Test Preparation Resources',
    categoryDesc: 'Additional syllabi and study materials.',
  };
}

function buildTitle(filename, gradeInfo) {
  const base = filename.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (/admission.*syllabus/i.test(base)) {
    return `${gradeInfo.grade} — Admission Assessment Syllabus`;
  }
  return base.replace(/^Faith School\s+/i, '');
}

function scanSyllabusDirectory() {
  if (!fs.existsSync(SYLLABUS_DIR)) return null;
  const items = [];

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (!SUPPORTED_EXT.has(ext)) continue;

        const stat = fs.statSync(full);
        const relPath = path.relative(SYLLABUS_DIR, full).split(path.sep).join('/');
        const relDir = path.dirname(relPath).split(path.sep).join('/');
        const encodedUrl = '/syllabus/' + relPath.split('/').map(encodeURIComponent).join('/');
        const gradeInfo = detectGradeInfo(entry.name, relDir);
        const extLabel = ext.slice(1).toUpperCase();
        const doc = ext === '.docx' ? parseDocxContent(full) : { sections: [], subjects: [], note: '' };

        const summary = doc.note
          ? doc.note
          : doc.subjects.length
            ? `Covers ${doc.subjects.join(', ')} for ${gradeInfo.grade} admission assessment.`
            : `${gradeInfo.grade} academic study and test preparation document.`;

        items.push({
          id: relPath.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
          title: buildTitle(entry.name, gradeInfo),
          grade: gradeInfo.grade,
          gradeOrder: gradeInfo.gradeOrder,
          categoryId: gradeInfo.categoryId,
          categoryName: gradeInfo.categoryName,
          categoryDesc: gradeInfo.categoryDesc,
          filename: entry.name,
          ext: ext.slice(1),
          extLabel,
          size: formatBytes(stat.size),
          url: encodedUrl,
          subjects: doc.subjects,
          summary,
          sections: doc.sections,
          canViewInline: ext === '.pdf' || ['.png', '.jpg', '.jpeg', '.webp'].includes(ext) || (ext === '.docx' && doc.sections.length > 0),
        });
      }
    }
  }

  walk(SYLLABUS_DIR);
  items.sort((a, b) => a.gradeOrder - b.gradeOrder || a.title.localeCompare(b.title));
  return items;
}

function groupByCategory(items) {
  const map = new Map();
  for (const item of items) {
    if (!map.has(item.categoryId)) {
      map.set(item.categoryId, {
        id: item.categoryId,
        name: item.categoryName,
        description: item.categoryDesc,
        items: [],
      });
    }
    map.get(item.categoryId).items.push(item);
  }
  return Array.from(map.values());
}

function getResources() {
  let items = scanSyllabusDirectory();
  if (!items && fs.existsSync(MANIFEST_PATH)) {
    try {
      items = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    } catch {
      items = [];
    }
  }
  items = Array.isArray(items) ? items : [];
  return {
    items,
    categories: groupByCategory(items),
  };
}

function buildManifest() {
  const items = scanSyllabusDirectory() || [];
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(items, null, 2));
  return items;
}

module.exports = { getResources, buildManifest };
