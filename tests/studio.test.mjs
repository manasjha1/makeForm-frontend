import { registerHooks } from "node:module";
import { test } from "node:test";
import assert from "node:assert/strict";
registerHooks({ resolve(specifier, context, nextResolve) {
    return nextResolve(specifier.startsWith(".") && !/\.[a-z]+$/i.test(specifier) ? `${specifier}.ts` : specifier, context);
} });
const { studioForm } = await import("../app/src/data/studio-form.ts");
const { moveField, removeField, duplicateField, visibleFields, normalizeConditions, initialAnswers } = await import("../app/src/lib/studio-model.ts");
const { validateAnswers } = await import("../app/src/lib/form-validation.ts");
const { saveDraft, readDraft } = await import("../app/src/lib/form-draft.ts");
const { dropTargetIndex } = await import("../app/src/lib/studio-model.ts");
const { nextOptionLabel, renameOption } = await import("../app/src/lib/field-options.ts");
const { inspectFormLayout } = await import("../app/src/lib/form-layout.ts");
const field = (id, extra = {}) => ({ id, type: "text", label: id, required: false, ...extra });

test("form layouts follow field-count thresholds", () => {
    const compactLayout = inspectFormLayout(Array.from({ length: 4 }, (_, i) => field(String(i))));
    assert.equal(compactLayout.tier, "small");
    assert.match(compactLayout.cardClass, /max-w-xl/);
    for (const count of [5, 6, 8]) {
        const standardLayout = inspectFormLayout(Array.from({ length: count }, (_, i) => field(String(i))));
        assert.equal(standardLayout.tier, "medium");
        assert.match(standardLayout.cardClass, /max-w-4xl/);
    }
    const wideLayout = inspectFormLayout(Array.from({ length: 9 }, (_, i) => field(String(i))));
    assert.equal(wideLayout.tier, "large");
    assert.match(wideLayout.cardClass, /max-w-6xl/);
    assert.match(wideLayout.gridClass, /md:grid-cols-2/);
    assert.doesNotMatch(wideLayout.gridClass, /lg:grid-cols-3/);
});
test("wide fields span full width in multi-column layouts", () => {
    for (const count of [5, 9]) {
        const layout = inspectFormLayout(Array.from({ length: count }, (_, i) => field(String(i))));
        assert.equal(layout.getFieldSpanClass(field("description", { type: "textarea" })), "col-span-full");
        assert.equal(layout.getFieldSpanClass(field("upload", { type: "file" })), "col-span-full");
    }
});

test("numeric step validation handles decimals and a minimum offset", () => {
    const number = field("n", { type: "number", min: 0.1, step: 0.2 });
    assert.deepEqual(validateAnswers([number], { n: "0.3" }), {});
    assert.ok(validateAnswers([number], { n: "0.2" }).n);
    assert.deepEqual(validateAnswers([field("n", { type: "number" })], { n: "0.123" }), {});
});
test("hide conditions invert matches while hidden parents suppress children", () => {
    const fields = [field("a"), field("b", { condition: { fieldId: "a", operator: "equals", value: "yes", action: "hide" } }), field("c", { condition: { fieldId: "b", operator: "notEmpty", value: "" } })];
    assert.deepEqual(visibleFields(fields, { a: "yes", b: "stale" }).map((item) => item.id), ["a"]);
    assert.deepEqual(visibleFields(fields, { a: "no", b: "answer" }).map((item) => item.id), ["a", "b", "c"]);
});
test("agreement defaults affect only single checkboxes", () => {
    assert.deepEqual(initialAnswers([field("single", { type: "checkbox", defaultValue: "true" }), field("group", { type: "checkbox", defaultValue: "true", options: ["One"] })]), { single: true, group: [] });
});
test("new rule settings survive draft persistence and reject invalid steps", () => {
    const values = new Map();
    globalThis.sessionStorage = { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) };
    const form = { ...studioForm, fields: [field("a", { type: "number", step: 0.01 }), field("b", { condition: { fieldId: "a", operator: "notEmpty", value: "", action: "hide" } })] };
    saveDraft(form);
    assert.deepEqual(readDraft(), form);
    form.fields[0].step = -1;
    saveDraft(form);
    assert.equal(readDraft(), null);
    delete globalThis.sessionStorage;
});
test("blank starter remains isolated when adding questions", async () => {
    const { blankForm } = await import("../app/src/data/studio-form.ts");
    const draft = structuredClone(blankForm);
    draft.fields.push(field("custom"));
    assert.equal(blankForm.fields.length, 0);
    assert.equal(draft.fields.length, 1);
});

test("drop slots place fields before the marker in either direction", () => {
    const fields = [field("a"), field("b"), field("c"), field("d")];
    const form = { ...studioForm, fields };
    assert.deepEqual(moveField(form, "a", dropTargetIndex(fields, "a", 2)).fields.map((item) => item.id), ["b", "a", "c", "d"]);
    assert.deepEqual(moveField(form, "d", dropTargetIndex(fields, "d", 1)).fields.map((item) => item.id), ["a", "d", "b", "c"]);
    assert.equal(dropTargetIndex(fields, "a", 4), 3);
    assert.equal(dropTargetIndex(fields, "b", 2), 1);
});
test("choice renaming preserves defaults without mutating the field", () => {
    const source = field("choice", { type: "select", options: ["One", "Two"], defaultValue: "Two" });
    assert.deepEqual(renameOption(source, 1, "Second"), { options: ["One", "Second"], defaultValue: "Second" });
    assert.deepEqual(renameOption(source, 0, "First"), { options: ["First", "Two"] });
    assert.equal(source.defaultValue, "Two");
    assert.deepEqual(source.options, ["One", "Two"]);
});
test("new option labels remain unique after deletion and reordering", () => {
    assert.equal(nextOptionLabel([]), "Option 1");
    assert.equal(nextOptionLabel(["Option 3", "Option 1"]), "Option 2");
    assert.equal(nextOptionLabel(["Option 1", "Option 2", "Option 3"]), "Option 4");
});

test("the field catalog excludes layout, content, and system elements", async () => {
    const { fieldCatalog } = await import("../app/src/components/builder/field-catalog.ts");
    const { FRONTEND_FIELD_TYPES } = await import("../app/src/lib/field-registry.ts");
    const types = fieldCatalog.map((item) => item.type);
    assert.equal(fieldCatalog.length, 21);
    assert.equal(new Set(types).size, 21);
    assert.ok(!types.some((type) => ["heading", "paragraph", "divider", "image", "hidden"].includes(type)));
    assert.ok(!FRONTEND_FIELD_TYPES.some((type) => ["heading", "paragraph", "divider", "image", "hidden"].includes(type)));
    assert.deepEqual([...new Set(fieldCatalog.map((item) => item.category))], [
        "Basic",
        "Choice",
        "Date & Time",
        "Advanced",
    ]);
});

test("studio starter remains valid and unique", () => {
    assert.ok(studioForm.fields.length >= 9);
    assert.equal(new Set(studioForm.fields.map((item) => item.id)).size, studioForm.fields.length);
});
test("reorder and duplicate preserve source and isolate options", () => {
    const snapshot = structuredClone(studioForm);
    const moved = moveField(studioForm, "field-1", 8);
    assert.equal(moved.fields[8].id, "field-1");
    assert.deepEqual(studioForm, snapshot);
    assert.equal(moveField(studioForm, "missing", 1), studioForm);
    assert.equal(moveField(studioForm, "field-1", -1), studioForm);
    const copy = duplicateField(studioForm.fields[2]);
    copy.options.push("New choice");
    assert.notEqual(copy.id, "field-3");
    assert.equal(studioForm.fields[2].options.length, 4);
});
test("deletion and reordering clear dangling or forward conditions", () => {
    const form = { ...studioForm, fields: [field("a"), field("b", { condition: { fieldId: "a", operator: "equals", value: "yes" } })] };
    assert.equal(removeField(form, "a").fields[0].condition, undefined);
    assert.equal(normalizeConditions(moveField(form, "b", 0)).fields[0].condition, undefined);
    assert.ok(form.fields[1].condition);
});
test("conditional chains hide descendants even when stale answers remain", () => {
    const fields = [field("a"), field("b", { condition: { fieldId: "a", operator: "equals", value: "yes" } }), field("c", { required: true, condition: { fieldId: "b", operator: "notEmpty", value: "" } })];
    assert.deepEqual(visibleFields(fields, { a: "no", b: "old" }).map((item) => item.id), ["a"]);
    assert.deepEqual(visibleFields(fields, { a: "yes", b: "present" }).map((item) => item.id), ["a", "b", "c"]);
    assert.deepEqual(validateAnswers(visibleFields(fields, { a: "no" }), { a: "no" }), {});
});
test("choice and boolean conditions handle contains and notEquals", () => {
    const fields = [field("a", { type: "checkbox" }), field("b", { condition: { fieldId: "a", operator: "contains", value: "plan" } })];
    assert.equal(visibleFields(fields, { a: ["plan A"] }).length, 2);
    fields[1].condition = { fieldId: "a", operator: "notEquals", value: "false" };
    assert.equal(visibleFields(fields, { a: false }).length, 1);
    assert.equal(visibleFields(fields, { a: true }).length, 2);
});
test("preview validates required, email, numeric, text and choice constraints", () => {
    const fields = [field("name", { required: true, minLength: 3 }), field("email", { type: "email" }), field("number", { type: "number", min: 10, max: 20 }), field("choice", { type: "select", options: ["One"] }), field("agreement", { type: "checkbox", required: true })];
    assert.equal(Object.keys(validateAnswers(fields, { name: "ab", email: "bad", number: "9", choice: "Two", agreement: false })).length, 5);
    assert.deepEqual(validateAnswers(fields, { name: "Ada", email: "ada@example.com", number: "15", choice: "One", agreement: true }), {});
    assert.ok(validateAnswers([field("zero", { type: "number", required: true, min: 0 })], { zero: "0" }).zero === undefined);
});
test("upload restrictions and custom errors are enforced without uploading", () => {
    const fields = [field("upload", { type: "file", required: true, accept: ".pdf", maxFileSize: 1, errorMessage: "Use a small PDF" })];
    assert.equal(validateAnswers(fields, {}, {}).upload, "Use a small PDF");
    assert.equal(validateAnswers(fields, {}, { upload: { name: "bad.exe", size: 10, type: "application/octet-stream" } }).upload, "Use a small PDF");
    assert.equal(validateAnswers(fields, {}, { upload: { name: "large.pdf", size: 2000000, type: "application/pdf" } }).upload, "Use a small PDF");
    assert.deepEqual(validateAnswers(fields, {}, { upload: { name: "ok.PDF", size: 100, type: "application/pdf" } }), {});
});
test("studio drafts round-trip every new setting", () => {
    const values = new Map();
    globalThis.sessionStorage = { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) };
    const form = structuredClone(studioForm);
    Object.assign(form.fields[1], { defaultValue: "test@example.com", minLength: 4, maxLength: 80, errorMessage: "Enter work email", condition: { fieldId: "field-1", operator: "notEmpty", value: "" } });
    assert.equal(saveDraft(form), true);
    assert.deepEqual(readDraft(), form);
    assert.equal(initialAnswers(form.fields)["field-2"], "test@example.com");
    assert.deepEqual(initialAnswers(form.fields)["field-9"], []);
    delete globalThis.sessionStorage;
});

 test("draft recovery rejects duplicate IDs and repairs broken dependencies", () => {
    let saved;
    globalThis.sessionStorage = { getItem: () => saved, setItem: (_, value) => { saved = value; } };
    saveDraft({ ...studioForm, fields: [field("same"), field("same")] });
    assert.equal(readDraft(), null);
    saveDraft({ ...studioForm, fields: [field("a", { condition: { fieldId: "missing", operator: "equals", value: "yes" } })] });
    assert.equal(readDraft().fields[0].condition, undefined);
    delete globalThis.sessionStorage;
});

test("date validation rejects impossible dates and accepts leap days", () => {
    const date = field("date", { type: "date" });
    for (const value of ["2025-02-29", "2026-04-31", "not-a-date", "2026-13-01"]) assert.ok(validateAnswers([date], { date: value }).date);
    assert.deepEqual(validateAnswers([date], { date: "2024-02-29" }), {});
    assert.deepEqual(validateAnswers([date], { date: "" }), {});
});

test("file fields cannot become conditional dependencies", () => {
    const form = { ...studioForm, fields: [field("upload", { type: "file" }), field("child", { condition: { fieldId: "upload", operator: "notEmpty", value: "" } })] };
    assert.equal(normalizeConditions(form).fields[1].condition, undefined);
});

test("renaming a choice preserves dependent exact conditions without altering contains rules", async () => {
    const { updateFormField } = await import("../app/src/lib/studio-model.ts");
    const form = { ...studioForm, fields: [field("source", { type: "select", options: ["One", "Two"] }), field("child", { condition: { fieldId: "source", operator: "equals", value: "Two" } }), field("partial", { condition: { fieldId: "source", operator: "contains", value: "Two" } })] };
    const next = updateFormField(form, "source", { options: ["One", "Second"] });
    assert.equal(next.fields[1].condition.value, "Second");
    assert.equal(next.fields[2].condition.value, "Two");
    assert.equal(form.fields[1].condition.value, "Two");
    assert.equal(updateFormField(form, "source", { options: ["Two", "One"] }).fields[1].condition.value, "Two");
});

test("number validation accepts decimal notation and rejects JavaScript-only literals", () => {
    const number = field("n", { type: "number" });
    for (const n of ["0xff", "0b10", "0o10", "Infinity", "1e999"]) assert.ok(validateAnswers([number], { n }).n);
    for (const n of ["0", "-2.5", ".25", "1e3"]) assert.deepEqual(validateAnswers([number], { n }), {});
    assert.ok(validateAnswers([field("n", { type: "number", step: 1e-300 })], { n: "1e300" }).n);
});

test("notEmpty distinguishes unchecked agreements from text and choice answers", () => {
    const fields = [field("source"), field("child", { condition: { fieldId: "source", operator: "notEmpty", value: "" } })];
    for (const source of ["", "   ", false, []]) assert.equal(visibleFields(fields, { source }).length, 1);
    for (const source of ["false", "0", true, ["false"]]) assert.equal(visibleFields(fields, { source }).length, 2);
});

test("upload validation handles MIME casing and invalid sizes", () => {
    const upload = field("file", { type: "file", accept: "image/*", maxFileSize: 0.5 });
    const info = { name: "photo.png", type: "IMAGE/PNG", size: 512 * 1024 };
    assert.deepEqual(validateAnswers([upload], {}, { file: info }), {});
    for (const size of [-1, Infinity, NaN, 512 * 1024 + 1]) assert.ok(validateAnswers([upload], {}, { file: { ...info, size } }).file);
});
