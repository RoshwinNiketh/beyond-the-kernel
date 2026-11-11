import { test } from "node:test";
import assert from "node:assert/strict";
import {
  caseStudySchema,
  registryRows,
  similarCaseStudies,
  topicKey,
  type CaseStudy,
} from "../src/lib/case-studies";

const valid = {
  register_number: " ra002 ",
  name: " Alex   Kumar ",
  topic: " WannaCry   ransomware in a hospital ",
};
test("case registration normalizes details and validates boundaries", () => {
  assert.deepEqual(caseStudySchema.parse(valid), {
    register_number: "RA002",
    name: "Alex Kumar",
    topic: "WannaCry ransomware in a hospital",
  });
  for (const input of [
    { ...valid, register_number: "<script>" },
    { ...valid, name: "  A  " },
    { ...valid, name: "x".repeat(81) },
    { ...valid, topic: "Too short" },
    { ...valid, topic: "x".repeat(241) },
    { ...valid, topic: "!".repeat(12) },
  ])
    assert.equal(caseStudySchema.safeParse(input).success, false);
  assert.equal(
    caseStudySchema.safeParse({ ...valid, topic: "x".repeat(240) }).success,
    true,
  );
});

test("topic keys ignore case, punctuation, symbols and whitespace", () => {
  assert.equal(
    topicKey("  WannaCry: SMB / Windows—Hospital! "),
    "wannacry smb windows hospital",
  );
  assert.equal(
    topicKey("wannacry-SMB   windows hospital"),
    "wannacry smb windows hospital",
  );
  assert.notEqual(
    topicKey("Linux root escalation"),
    topicKey("Linux file permissions"),
  );
});

const entries: CaseStudy[] = [
  {
    register_number: "RA10",
    name: "alex",
    topic: "Windows hospital ransomware case 10",
  },
  {
    register_number: "RA2",
    name: "Alex",
    topic: "Windows hospital ransomware case 2",
  },
  { register_number: "RA1", name: "Zara", topic: "Linux privilege escalation" },
];
test("registry supports six natural sorting orders and register-number tie breakers", () => {
  const cases = [
    ["register_number", "ascending", ["RA1", "RA2", "RA10"]],
    ["register_number", "descending", ["RA10", "RA2", "RA1"]],
    ["name", "ascending", ["RA2", "RA10", "RA1"]],
    ["name", "descending", ["RA1", "RA2", "RA10"]],
    ["topic", "ascending", ["RA1", "RA2", "RA10"]],
    ["topic", "descending", ["RA10", "RA2", "RA1"]],
  ] as const;
  for (const [column, direction, expected] of cases) {
    assert.deepEqual(
      registryRows(entries, "", column, direction).map(
        (entry) => entry.register_number,
      ),
      expected,
    );
  }
  assert.equal(
    entries[0].register_number,
    "RA10",
    "does not reorder source data",
  );
});

test("search matches each public column without case sensitivity", () => {
  for (const query of ["ra10", " ALEX ", "HOSPITAL"]) {
    assert.ok(
      registryRows(entries, query, "register_number", "ascending").some(
        (entry) => entry.register_number === "RA10",
      ),
    );
  }
  assert.deepEqual(
    registryRows(entries, "does not exist", "name", "ascending"),
    [],
  );
});

test("similarity is advisory, deterministic, excludes exact matches and returns at most three", () => {
  const candidates = Array.from({ length: 5 }, (_, i) => ({
    ...entries[0],
    register_number: `R${i}`,
    topic: `Windows hospital ransomware incident ${i}`,
  }));
  assert.equal(
    similarCaseStudies(
      "Hospital ransomware Windows incident analysis",
      candidates,
    ).length,
    3,
  );
  assert.equal(
    similarCaseStudies(candidates[0].topic, candidates).some(
      (entry) => entry.register_number === "R0",
    ),
    false,
  );
  assert.deepEqual(similarCaseStudies("the case study of os", candidates), []);
  assert.deepEqual(
    similarCaseStudies("Linux kernel memory corruption", candidates),
    [],
  );
  assert.deepEqual(
    similarCaseStudies(
      "Hospital ransomware Windows incident analysis",
      candidates,
    ),
    similarCaseStudies(
      "Hospital ransomware Windows incident analysis",
      candidates,
    ),
  );
  assert.equal(
    caseStudySchema.safeParse({
      ...valid,
      topic: "Hospital ransomware Windows incident analysis",
    }).success,
    true,
  );
});
