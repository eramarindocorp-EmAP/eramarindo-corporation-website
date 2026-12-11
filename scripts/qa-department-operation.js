#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const root = process.cwd();
const read = (p) => fs.readFileSync(root + '/' + p, 'utf8');
const html = read('department-operation/index.html');
const contentJs = read('department-operation/content.js');
const registersJs = read('department-operation/registers.js');
const englishLocaleJs = read('department-operation/locales/en.js');
const sandbox = { window: {} };
vm.runInNewContext(contentJs, sandbox, { filename: 'content.js' });
vm.runInNewContext(registersJs, sandbox, { filename: 'registers.js' });
vm.runInNewContext(englishLocaleJs, sandbox, { filename: 'locales/en.js' });

const content = sandbox.window.EMAP_DEPARTMENT_OPERATION;
const registers = sandbox.window.EMAP_OPERATION_REGISTERS;
const englishLocale = sandbox.window.EMAP_DEPARTMENT_OPERATION_LOCALES?.en;
assert.ok(content && Array.isArray(content.chapters), 'chapter content must load');
assert.ok(englishLocale && englishLocale.chapters.length === 15, 'English locale must translate all 15 chapter titles and summaries');
assert.ok(englishLocale.chapters.every(c => c.sections?.length && c.table?.length), 'All 15 English chapters must include translated sections and reference matrices');
assert.ok(englishLocale.coverage.includes('remain in Indonesian'), 'English locale must disclose untranslated supporting material');
assert.equal(content.chapters.length, 15, 'reader must contain exactly 15 chapters');
assert.ok(content.chapters.every(c => c.n && c.title && c.intro && c.sections?.length && c.table?.length),
  'every chapter must have a number, title, introduction, sections and reference table');

assert.ok(registers && Array.isArray(registers.pdo), 'PDO register must load');
assert.equal(registers.pdo.length, 76, 'PDO register must contain 76 entries');
assert.equal(new Set(registers.pdo.map(r => r[0])).size, registers.pdo.length, 'PDO IDs must be unique');
assert.deepEqual([...new Set(registers.pdo.map(r => r[0].split('-')[0]))].sort(),
  ['FAC', 'FLE', 'FSB', 'HSE', 'LGS', 'MAR'], 'PDOs must cover all six divisions');
assert.equal(registers.raci.length, 14, 'cross-division RACI must include header and 13 process rows');
assert.equal(registers.divisionRaci.length, 32, 'division RACI must include header and 31 activity rows');
for (const [name, rows, roleStart] of [['cross-division', registers.raci, 1], ['division', registers.divisionRaci, 2]]) {
  for (const row of rows.slice(1)) {
    const roles = row.slice(roleStart);
    const assignments = roles.filter(v => v === 'A' || v === 'A/R' || v === 'R/A');
    assert.equal(assignments.length, 1, name + ' RACI row must have exactly one primary A: ' + row.slice(0, roleStart).join(' / '));
    assert.ok(roles.some(v => v === 'R' || v === 'A/R' || v === 'R/A'), name + ' RACI row must include an accountable executor');
  }
}

const languageValues = [...html.matchAll(/<option value="([a-z]{2})">/g)].map(m => m[1]);
assert.equal(new Set(languageValues).size, 13, 'language selector must expose 13 unique language choices');
assert.ok(html.includes("l==='ar'||l==='he'"), 'Arabic and Hebrew must activate RTL direction');
assert.ok(html.includes('localStorage.getItem') && html.includes('emap-deptop-theme'), 'theme preference must persist');
assert.ok(html.includes('department-operation-architecture.svg'), 'architecture visual must be embedded');
assert.ok(html.includes('No document download') || html.includes('tanpa fasilitas pengunduhan'), 'reader-only policy must be disclosed');
assert.ok(!/<a[^>]+href=["'][^"']+\.(pdf|docx?|xlsx?|pptx?)(?:[?#][^"']*)?["']/i.test(html), 'reader must not link to downloadable office documents');
assert.ok(!/download\s*=/i.test(html), 'reader must not expose download attributes');
assert.ok(html.includes('./content.js') && html.includes('./registers.js') && html.includes('./locales/en.js'), 'reader must load content, register data and English locale');
assert.ok(html.includes('applyChapterLocale(l)'), 'language selector must apply chapter translations');
assert.ok(html.includes('translated.sections') && html.includes('translated.table'), 'reader must render translated section paragraphs and reference tables');
assert.ok(html.includes('(translated&&translated.sections)||c.sections') && html.includes('(translated&&translated.table)||c.table'), 'reader must restore Indonesian master sections and matrices when switching back to an untranslated language');
const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)].map(m => m[1].trim()).filter(Boolean);
assert.ok(inlineScripts.length >= 1, 'reader must contain its application script');
inlineScripts.forEach((script, i) => new vm.Script(script, { filename: 'reader-inline-' + i + '.js' }));
assert.equal(registers.functionUnits.length, 9, 'shared-service register must include header and eight units');
assert.equal(registers.e2e.length, 17, 'E2E register must include header and 16 processes');
assert.equal(registers.projectControl.length, 13, 'Project Control Tower register must include header and 12 domains');
assert.equal(registers.jvRoles.length, 6, 'JV/Consortium roles register must include header and five roles');
assert.equal(registers.gates.length, 10, 'gate register must include header and G0-G8');
assert.equal(registers.kpi.length, 5, 'KPI architecture must include header and four levels');
assert.equal(registers.masterData.length, 11, 'master data register must include header and ten objects');
assert.equal(registers.lifecycle.length, 15, 'status lifecycle must include header and fourteen states');
assert.equal(registers.integrationRules.length, 11, 'integration rules must include header and ten rules');
const sourceArchitectureJs = read('department-operation/source-architecture.js');
const sourceSandbox = { window: {} };
vm.runInNewContext(sourceArchitectureJs, sourceSandbox, { filename: 'source-architecture.js' });
const source = sourceSandbox.window.EMAP_SOURCE_ARCHITECTURE;
assert.ok(source && source.divisions.length === 6, 'source architecture must include all six divisions');
assert.ok(source.background && source.scope && source.systematics, 'source background, scope and document structure must be migrated');
assert.ok(html.includes('sourceBackground') && html.includes('sourceScope') && html.includes('sourceSystematics'), 'reader must render source introduction sections');
assert.equal(JSON.stringify(source.divisions.map(d => d.sub.length)), JSON.stringify([5,4,2,4,6,4]), 'source architecture must preserve all sub-division counts');
assert.equal(source.hierarchy.length, 7, 'source hierarchy must include header and six levels');
assert.equal(source.groupFunctions.length, 8, 'source Group Company function-unit table must include header and seven units');
assert.equal(source.jv.length, 6, 'source JV/Consortium architecture must include header and five roles');
assert.equal(source.purposes.length, 4, 'source document purposes must be migrated');
assert.ok(html.includes('./source-architecture.js') && html.includes('id="sourceArchitecture"'), 'reader must load and display full source architecture');
assert.ok(html.includes('sourceDivisions') && html.includes('sourceGroupFunctions') && html.includes('sourceJV'), 'reader must render detailed source structures');


const translationCoverage = JSON.parse(read('department-operation/translation-coverage.json'));
assert.equal(translationCoverage.languages.length, 13, 'translation coverage register must list all 13 languages');
assert.equal(new Set(translationCoverage.languages.map(x => x.code)).size, 13, 'translation language codes must be unique');
const expectedLanguageCodes = ['id','en','zh','ar','he','de','fr','es','pt','ja','ko','ru','hi'];
assert.deepEqual(translationCoverage.languages.map(x => x.code), expectedLanguageCodes, 'translation coverage must match the reader language selector');
const incompleteLanguages = translationCoverage.languages.filter(x =>
  x.chapters !== 15 || !x.registers || !x.sourceArchitecture ||
  !['approved','master-source'].includes(x.editorialReview)
);
if (incompleteLanguages.length) {
  console.error('RELEASE BLOCKED — incomplete full-content translations:', incompleteLanguages.map(x => x.code + ':' + x.name).join(', '));
  console.error('Interface localization is not full translation. Complete all 15 chapters, registers, source architecture and editorial review for every language.');
  process.exitCode = 1;
}

console.log('Department Operation QA passed: 15 chapters, English titles and executive summaries, 76 PDO, 6 divisions, original source architecture, all sub-divisions, Group Company/JV structures, RACI integrity, 13 language options, RTL, theme persistence and reader-only checks.');
console.log('Editorial gate: only Indonesian master content is approved in this build; complete 13-language chapter translations remain a separate required release gate.');
