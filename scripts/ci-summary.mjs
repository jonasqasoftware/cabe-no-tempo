// Gera um resumo em Markdown dos relatórios de teste para o GITHUB_STEP_SUMMARY.
// Lê apenas arquivos produzidos pela execução atual; não inventa números.
import { existsSync, readFileSync, appendFileSync } from 'node:fs';

const out = [];
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : null);

function junit(path, title) {
  const xml = read(path);
  if (!xml) return out.push(`| ${title} | relatório não encontrado | – | – |`);
  const attr = (name) => Number(xml.match(new RegExp(`<testsuites[^>]*\\s${name}="(\\d+)"`))?.[1] ?? 0);
  const tests = attr('tests');
  const failures = attr('failures') + attr('errors');
  const skipped = attr('skipped');
  out.push(`| ${title} | ${tests} | ${failures} | ${skipped} |`);
}

out.push('## Quality gates — Cabe no Tempo', '');
out.push('| Suíte | Testes | Falhas | Ignorados |', '|---|---|---|---|');
junit('reports/unit/junit.xml', 'Unitários + integração (Vitest)');
junit('reports/e2e/junit.xml', 'E2E + acessibilidade + responsividade (Playwright)');

const cov = read('reports/coverage/coverage-summary.json');
if (cov) {
  const t = JSON.parse(cov).total;
  out.push('', '### Cobertura (Vitest + V8)', '', '| Métrica | % |', '|---|---|');
  for (const k of ['statements', 'branches', 'functions', 'lines']) out.push(`| ${k} | ${t[k].pct} |`);
}

const text = out.join('\n') + '\n';
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
console.log(text);
