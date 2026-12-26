import test from "node:test";
import assert from "node:assert/strict";
import { categoriesOf } from "../js/stats.js";
import { validatePlayerName, validateOptions } from "../js/validate.js";

test("categoriesOf returns unique categories sorted A-Z", () => {
  const questions = [
    { category: "Sports" },
    { category: "Art" },
    { category: "Sports" }
  ];

  assert.deepEqual(categoriesOf(questions), ["Art", "Sports"]);
});

test("validatePlayerName rejects blank names", () => {
  assert.equal(validatePlayerName("   "), "Please enter your name.");
});

test("validateOptions rejects duplicate options ignoring case and spaces", () => {
  assert.equal(
    validateOptions(["Cat", " cat ", "", ""]),
    "Options must be different."
  );
});