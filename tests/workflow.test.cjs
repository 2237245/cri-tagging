const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const path = require("node:path");

// Compile only the pure workflow modules, using the project's existing compiler.
const root = path.resolve(__dirname, "..");
const output = mkdtempSync(path.join(tmpdir(), "tagging-tests-"));
after(() => rmSync(output, { recursive: true, force: true }));
execFileSync(process.execPath, [require.resolve("typescript/bin/tsc"),
  "lib/seeds.ts", "lib/workflow.ts", "--outDir", output,
  "--module", "commonjs", "--target", "es2022", "--skipLibCheck",
], { cwd: root });
const seeds = require(path.join(output, "seeds.js"));
const {
  suggestedRoute,
  rackOccupancy,
  rackIsFull,
  reportColumns,
  getSectionSequenceInfo,
  formatCadPartNumber,
} = require(path.join(output, "workflow.js"));
const part = (number) => ({ id: number, kind: "catalogue", partNumber: number, description: number });

test("routing suggests only unanimous -U or -URR endings", () => {
  assert.equal(suggestedRoute([part("A-U")]), "P22");
  assert.equal(suggestedRoute([part("A-URR"), part("B-URR")]), "P77");
  for (const contents of [[], [part("A-RR")], [part("A-U"), part("B-URR")],
    [part("A-U"), part("B")], [{ id: "manual", kind: "manual", description: "Part" }]]) {
    assert.equal(suggestedRoute(contents), null);
  }
});

test("rack limits count active stored records once, including boxes and P22-Storage", () => {
  const records = seeds.buildSeedRecords(seeds.getTodayISO());
  assert.equal(rackOccupancy(records, "Rack 1"), 2); // R07 is reinstalled, so its old address is excluded.
  assert.equal(rackOccupancy(records, "Rack 2"), 1); // A two-part box occupies one place.
  assert(rackIsFull(records, seeds.STORAGE_BY_KEY.L01));
  assert(!rackIsFull(records, seeds.STORAGE_BY_KEY.L02, "R03")); // Moving within the same rack.
  assert(!rackIsFull(records, seeds.STORAGE_BY_KEY.L06));
  assert(!rackIsFull(records, seeds.STORAGE_BY_KEY.L07));
  const routed = records.map((r) => r.id === "R01"
    ? { ...r, status: "P22-Storage", storage: seeds.STORAGE_BY_KEY.L04 } : r);
  assert(rackIsFull(routed, seeds.STORAGE_BY_KEY.L04));
  const reinstalled = routed.map((r) => r.id === "R01" ? { ...r, status: "Reinstalled" } : r);
  assert(!rackIsFull(reinstalled, seeds.STORAGE_BY_KEY.L04));
});

test("charts count repair routes and lateness independently, and accept an empty car scope", () => {
  const records = seeds.buildSeedRecords(seeds.getTodayISO());
  const columns = Object.fromEntries(reportColumns(records).map((c) => [c.label, c.count]));
  assert.deepEqual(columns, { "Total Parts": 13, "Pending Parts": 3, Stored: 3, P22: 2, P77: 2,
    Late: 1, "Reinstalled Parts": 1, Salvage: 1, Trash: 1 });
  assert(reportColumns([]).every((column) => column.count === 0));
  const storedP22 = { ...records[0], id: "extra", status: "P22-Storage" };
  const added = Object.fromEntries(reportColumns([...records, storedP22]).map((c) => [c.label, c.count]));
  assert.equal(added.Stored, 4);
  assert.equal(added.P22, 3);
  assert.equal(added.Late, 1);
});

test("BOM catalogue includes car 8202 and keeps old QR keys separate from the picker", () => {
  assert(seeds.CARS_BY_MODEL.CHATEAU.includes("8202"));
  assert.equal(seeds.CATALOGUE_ITEMS.filter((p) => p.cars.includes("8202")).length, 5);
  assert(!seeds.CATALOGUE_ITEMS.some((p) => p.cars.includes("0")));
  assert.equal(seeds.CATALOGUE_BY_KEY.P01.partNumber, "M-380-2349-U");
  assert.equal(seeds.CATALOGUE_BY_KEY.P02.partNumber, "M-380-2353-U");
  assert(!seeds.CATALOGUE_ITEMS.some((p) => p.key === "P12"));
  assert.equal(seeds.CATALOGUE_BY_KEY.P12.partNumber, "M-220-0457-RR");
});

test("portable labels retain QA, notes and P22-Storage without putting device photos in the URL", () => {
  const records = seeds.buildSeedRecords(seeds.getTodayISO());
  const values = (contents) => contents.map(({ id, ...value }) => value);
  for (const record of records) {
    assert.deepEqual(values(seeds.decodeRecordSnapshot(seeds.encodeRecordSnapshot(record)).contents), values(record.contents));
  }
  const record = { ...records[0], status: "P22-Storage", qaReportName: "Sample QA",
    validationNote: "Missing fastener", validationPhoto: "data:image/jpeg;base64,example" };
  const decoded = seeds.decodeRecordSnapshot(seeds.encodeRecordSnapshot(record));
  assert.equal(decoded.status, "P22-Storage");
  assert.equal(decoded.qaReportName, "Sample QA");
  assert.equal(decoded.validationNote, "Missing fastener");
  assert.equal(decoded.validationPhoto, undefined);
});

test("part number sequence helper finds latest in section and formats M-XXX-XXXX with suffix", () => {
  const s380 = getSectionSequenceInfo(seeds.CATALOGUE_ITEMS, "380");
  assert.equal(s380.latestNumber, "2381");
  assert.equal(s380.nextSequence, "2382");
  assert.equal(formatCadPartNumber("380", s380.nextSequence, "-U"), "M-380-2382-U");

  const s130 = getSectionSequenceInfo(seeds.CATALOGUE_ITEMS, "130");
  assert.equal(s130.latestNumber, "0410");
  assert.equal(s130.nextSequence, "0411");
  assert.equal(formatCadPartNumber("130", s130.nextSequence, ""), "M-130-0411");

  const s010 = getSectionSequenceInfo(seeds.CATALOGUE_ITEMS, "010");
  assert.equal(s010.latestNumber, null);
  assert.equal(s010.nextSequence, "0001");
  assert.equal(formatCadPartNumber("010", s010.nextSequence, "-URR"), "M-010-0001-URR");
});

