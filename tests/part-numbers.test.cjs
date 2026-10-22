const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const output = mkdtempSync(path.join(tmpdir(), "tagging-part-numbers-"));
after(() => rmSync(output, { recursive: true, force: true }));
execFileSync(process.execPath, [require.resolve("typescript/bin/tsc"),
  "lib/workflow.ts", "--outDir", output,
  "--module", "commonjs", "--target", "es2022", "--skipLibCheck",
], { cwd: root });
const { getSectionSequenceInfo, formatCadPartNumber } = require(path.join(output, "workflow.js"));

test("next passenger part number follows the latest sequence in that section", () => {
  const catalogue = [
    { key: "a", partNumber: "M-380-2349-U", description: "Casing", fullDescription: "Casing", cars: ["8201"] },
    { key: "b", partNumber: "M-380-0112", description: "Plate", fullDescription: "Plate", cars: ["8201"] },
    { key: "c", partNumber: "M-130-0409", description: "Valve", fullDescription: "Valve", cars: ["8201"] },
  ];
  const water = getSectionSequenceInfo(catalogue, "380");
  assert.equal(water.latestNumber, "2349");
  assert.equal(water.latestPartNumber, "M-380-2349-U");
  assert.equal(water.nextSequence, "2350");
  assert.equal(formatCadPartNumber("380", water.nextSequence, "-U"), "M-380-2350-U");
  assert.equal(formatCadPartNumber("10", "7", ""), "M-010-0007");

  const empty = getSectionSequenceInfo(catalogue, "010");
  assert.equal(empty.latestNumber, null);
  assert.equal(empty.nextSequence, "0001");
  assert.equal(formatCadPartNumber("010", empty.nextSequence, "-URR"), "M-010-0001-URR");
});
