'use strict';

const assert = require('assert');
const { parseFindings } = require('./llm/analyzer');

console.log('[TEST] Running JSON repair and parsing tests...');

const staticBatch = [
    {
        id: 'finding-1',
        type: 'SQL Injection',
        severity: 'High',
        file: 'server.js',
        line: '42',
        message: 'Concatenation in query'
    },
    {
        id: 'finding-2',
        type: 'Cross Site Scripting',
        severity: 'Medium',
        file: 'app.js',
        line: '105',
        message: 'Unescaped variable'
    }
];

// Test 1: Valid JSON response
const validJSON = JSON.stringify({
    findings: [
        {
            vulnerability: 'SQL Injection',
            severity: 'High',
            file: 'server.js',
            line: '42',
            explanation: 'SQL query string concatenation',
            attackStory: ['Step 1: Send injection payload'],
            attackType: 'sqli',
            attackPayloads: ["' OR '1'='1"],
            attackScript: 'curl http://localhost/search?q=%27%20OR%201%3D1',
            vulnerableCode: 'const q = "SELECT * FROM users WHERE name=\'" + req.query.name + "\'"',
            fixedCode: 'const q = "SELECT * FROM users WHERE name=$1"'
        }
    ]
});

const res1 = parseFindings(validJSON, staticBatch);
assert.strictEqual(res1.length, 2, 'Should normalize 2 findings');
assert.strictEqual(res1[0].type, 'SQL Injection');
assert.strictEqual(res1[0].attackPayloads[0], "' OR '1'='1");
console.log('✓ Test 1 passed: Valid JSON');

// Test 2: Truncated JSON response (like in user screenshot)
const truncatedJSON = `\`\`\`json
{
 "findings":[
  {
   "vulnerability":"SQL Injection",
   "severity":"High",
   "file":"server.js",
   "line":"42",
   "explanation":"Root cause: concatenated query",
   "attackStory":[
      "Step 1: Attacker sends malicious input"
   ],
   "attackType":"sqli",
   "attackPayloads":[
      "' OR '1'='1"
   ],
   "attackScript":"curl -X GET 'http://target/search?q=%27%20OR%20%271%27%3D%271'` + `
`;

const res2 = parseFindings(truncatedJSON, staticBatch);
assert.strictEqual(res2.length, 2, 'Should repair truncated JSON and return findings');
assert.strictEqual(res2[0].type, 'SQL Injection');
console.log('✓ Test 2 passed: Truncated JSON repaired successfully');

// Test 3: Total garbage input fallback
const garbageInput = 'Internal Server Error or LLM Timeout';
const res3 = parseFindings(garbageInput, staticBatch);
assert.strictEqual(res3.length, 2, 'Should fall back gracefully to static findings');
assert.strictEqual(res3[0].file, 'server.js');
assert.strictEqual(res3[1].file, 'app.js');
console.log('✓ Test 3 passed: Garbage input fallback');

console.log('\nAll JSON repair tests passed successfully!');
