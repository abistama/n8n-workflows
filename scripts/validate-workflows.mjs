#!/usr/bin/env node
// Static validation for exported n8n workflow JSON files.
//
// Checks structure and looks for instance metadata and obvious secrets.
// It does not prove that a workflow runs, and it cannot find every secret.
//
// Usage: node scripts/validate-workflows.mjs [directory]   (default: workflows)

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const ROOT = resolve(process.argv[2] ?? 'workflows');
const WORKFLOW_FILE = /^workflow\.[a-z]{2}(-[A-Z]{2})?\.json$/;

const FORBIDDEN_ROOT_KEYS = ['id', 'versionId', 'meta', 'shared', 'homeProject', 'createdAt', 'updatedAt'];
const REQUIRED_ROOT_KEYS = { name: 'string', nodes: 'array', connections: 'object' };
const REQUIRED_NODE_KEYS = { id: 'string', name: 'string', type: 'string', typeVersion: 'number', position: 'array', parameters: 'object' };

// Parameter names whose value must never be a literal credential.
const SENSITIVE_KEY = /^(api[_-]?key|apikey|access[_-]?token|auth[_-]?token|token|secret|client[_-]?secret|password|passwd|private[_-]?key|bearer)$/i;

// Patterns for well-known secret formats, applied to every string value.
const SECRET_PATTERNS = [
  { name: 'herramient.as API key', re: /\bhtas_[A-Za-z0-9_-]{8,}/ },
  { name: 'Authorization header with a literal token', re: /\bBearer\s+(?!\{\{)[A-Za-z0-9._~+/=-]{16,}/ },
  { name: 'Basic auth header', re: /\bBasic\s+[A-Za-z0-9+/]{16,}={0,2}/ },
  { name: 'URL with embedded credentials', re: /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@"']+:[^\s/@"']+@/i },
  { name: 'private key block', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'AWS access key', re: /\b(AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { name: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{30,}/ },
  { name: 'Slack token', re: /\bxox[abprs]-[A-Za-z0-9-]{10,}/ },
  { name: 'Stripe key', re: /\b(sk|rk)_(live|test)_[A-Za-z0-9]{16,}/ },
  { name: 'OpenAI/Anthropic-style key', re: /\bsk-(ant-)?[A-Za-z0-9_-]{20,}/ },
  { name: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: 'JSON Web Token', re: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/ },
];

// Hosts that should not appear in a public template.
const PRIVATE_HOST_PATTERNS = [
  { name: 'localhost', re: /\b(?:https?:\/\/)?localhost(?::\d+)?\b/i },
  { name: 'loopback address', re: /\b127\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/ },
  { name: 'private IPv4 address', re: /\b(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b/ },
  { name: 'internal hostname', re: /\bhttps?:\/\/[a-z0-9.-]+\.(?:local|internal|lan|corp|home\.arpa)\b/i },
  { name: 'n8n webhook URL', re: /\bhttps?:\/\/[^\s"']+\/webhook(?:-test)?\/[0-9a-f-]{8,}/i },
];

// Placeholder values that are allowed in sensitive fields.
const PLACEHOLDER = /^(|<[^>]+>|\{\{[\s\S]*\}\}|=[\s\S]*|(your|tu|su)[_ -].*|xxx+|\*+|changeme|placeholder|example)$/i;

const HERRAMIENTAS_HOST = /(^|\.)herramient\.as$/i;

function findWorkflowFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...findWorkflowFiles(full));
    else if (entry.endsWith('.json')) out.push(full);
  }
  return out.sort();
}

function typeOf(value) {
  if (Array.isArray(value)) return 'array';
  if (value === null) return 'null';
  return typeof value;
}

// Calls fn(path, key, value) for every value in a JSON tree.
function walk(value, path, fn, key = null) {
  fn(path, key, value);
  if (Array.isArray(value)) value.forEach((v, i) => walk(v, `${path}[${i}]`, fn, i));
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) walk(v, `${path}.${k}`, fn, k);
  }
}

// Returns the hostname of a literal URL, or of the literal prefix of an n8n expression.
function extractUrl(raw) {
  if (typeof raw !== 'string') return null;
  const match = raw.match(/[a-z][a-z0-9+.-]*:\/\/[^\s'"`)]+/i);
  if (!match) return null;
  try {
    return new URL(match[0]);
  } catch {
    return null;
  }
}

function validateWorkflow(file, wf) {
  const errors = [];
  const err = (field, message) => errors.push({ field, message });

  if (typeOf(wf) !== 'object') {
    err('(root)', 'must be a JSON object exported from n8n');
    return errors;
  }

  for (const [key, type] of Object.entries(REQUIRED_ROOT_KEYS)) {
    if (typeOf(wf[key]) !== type) err(key, `is required and must be of type ${type}`);
  }
  if (typeof wf.name === 'string' && !wf.name.trim()) err('name', 'must not be empty');

  for (const key of FORBIDDEN_ROOT_KEYS) {
    if (key in wf) err(key, 'is instance-specific metadata; delete it before committing');
  }

  if (wf.active !== false) err('active', 'must be false so the workflow is inactive after import');

  if ('pinData' in wf && (typeOf(wf.pinData) !== 'object' || Object.keys(wf.pinData).length > 0)) {
    err('pinData', 'must be an empty object; pinned execution data can contain personal information');
  }

  const nodes = Array.isArray(wf.nodes) ? wf.nodes : [];
  if (Array.isArray(wf.nodes) && nodes.length === 0) err('nodes', 'must contain at least one node');

  const ids = new Map();
  const names = new Map();
  nodes.forEach((node, i) => {
    const at = `nodes[${i}]`;
    if (typeOf(node) !== 'object') {
      err(at, 'must be an object');
      return;
    }
    const label = typeof node.name === 'string' ? `${at} ("${node.name}")` : at;

    for (const [key, type] of Object.entries(REQUIRED_NODE_KEYS)) {
      if (typeOf(node[key]) !== type) err(`${label}.${key}`, `is required and must be of type ${type}`);
    }

    if (typeof node.id === 'string') {
      if (ids.has(node.id)) err(`${label}.id`, `duplicates the id of nodes[${ids.get(node.id)}]`);
      else ids.set(node.id, i);
    }
    if (typeof node.name === 'string') {
      if (names.has(node.name)) err(`${label}.name`, `duplicates the name of nodes[${names.get(node.name)}]`);
      else names.set(node.name, i);
    }

    if ('credentials' in node) {
      err(`${label}.credentials`, 'references a local credential; delete the object and keep only the "authentication" parameters');
    }
    if ('webhookId' in node) {
      err(`${label}.webhookId`, 'is instance-specific; delete it (n8n generates a new one on import)');
    }

    if (node.type === 'n8n-nodes-base.httpRequest' && node.parameters) {
      const url = extractUrl(node.parameters.url);
      if (url && HERRAMIENTAS_HOST.test(url.hostname) && url.protocol !== 'https:') {
        err(`${label}.parameters.url`, `calls the herramient.as API over ${url.protocol.replace(':', '')}; use https://`);
      }
    }
  });

  // Connections must point at nodes that exist.
  if (typeOf(wf.connections) === 'object') {
    for (const [source, outputs] of Object.entries(wf.connections)) {
      if (!names.has(source)) err(`connections["${source}"]`, 'source node does not exist in "nodes"');
      if (typeOf(outputs) !== 'object') continue;
      for (const [outputType, branches] of Object.entries(outputs)) {
        if (!Array.isArray(branches)) continue;
        branches.forEach((branch, b) => {
          (branch ?? []).forEach((target, t) => {
            const at = `connections["${source}"].${outputType}[${b}][${t}]`;
            if (!target || typeof target.node !== 'string') err(at, 'must have a "node" string');
            else if (!names.has(target.node)) err(`${at}.node`, `target node "${target.node}" does not exist in "nodes"`);
          });
        });
      }
    }
  }

  // Secrets and private hosts anywhere in the document.
  walk(wf, '$', (path, key, value) => {
    if (typeof value !== 'string') return;

    if (typeof key === 'string' && SENSITIVE_KEY.test(key) && !PLACEHOLDER.test(value.trim())) {
      err(path, `field "${key}" contains a literal value; use an n8n credential instead`);
    }
    for (const { name, re } of SECRET_PATTERNS) {
      if (re.test(value)) err(path, `looks like a secret (${name}); remove it and use an n8n credential`);
    }
    for (const { name, re } of PRIVATE_HOST_PATTERNS) {
      if (re.test(value)) err(path, `references private infrastructure (${name}); public templates must not include it`);
    }
  });

  return errors;
}

function main() {
  let files;
  try {
    files = findWorkflowFiles(ROOT);
  } catch (e) {
    console.error(`Cannot read directory ${ROOT}: ${e.message}`);
    process.exit(2);
  }

  if (files.length === 0) {
    console.log(`No workflow JSON files found under ${relative(process.cwd(), ROOT) || '.'}`);
    return;
  }

  let failed = 0;
  for (const file of files) {
    const rel = relative(process.cwd(), file);
    const errors = [];

    const base = file.split(/[\\/]/).pop();
    if (!WORKFLOW_FILE.test(base)) {
      errors.push({ field: '(filename)', message: 'must be named workflow.<language>.json, for example workflow.es.json' });
    }

    let wf;
    try {
      wf = JSON.parse(readFileSync(file, 'utf8'));
    } catch (e) {
      errors.push({ field: '(file)', message: `invalid JSON: ${e.message}` });
    }
    if (wf !== undefined) errors.push(...validateWorkflow(file, wf));

    if (errors.length === 0) {
      console.log(`ok    ${rel}`);
    } else {
      failed++;
      console.log(`FAIL  ${rel}`);
      for (const { field, message } of errors) console.log(`      ${field}: ${message}`);
    }
  }

  console.log(`\n${files.length - failed}/${files.length} workflow file(s) passed.`);
  if (failed > 0) process.exit(1);
}

main();
