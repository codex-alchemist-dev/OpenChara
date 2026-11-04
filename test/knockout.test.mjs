import assert from "node:assert/strict";
import { shouldKnockOut } from "../engine/scripts/openchara/knockout.js";

let failed = 0;
function test(name, fn) {
    try { fn(); console.log(`ok - ${name}`); }
    catch (e) { failed++; console.error(`not ok - ${name}\n${e.stack}`); }
}

const base = { hp: 5, knockoutHp: 8, ownerOnline: true, alreadyScheduled: false };

test("knocks out at the floor and below, while she is above zero", () => {
    assert.equal(shouldKnockOut({ ...base, hp: 8 }), true);
    assert.equal(shouldKnockOut({ ...base, hp: 1 }), true);
});

test("does not knock out above the floor, or at zero (that is a death, handled elsewhere)", () => {
    assert.equal(shouldKnockOut({ ...base, hp: 9 }), false);
    assert.equal(shouldKnockOut({ ...base, hp: 0 }), false);
});

test("needs the owner online", () => {
    assert.equal(shouldKnockOut({ ...base, ownerOnline: null }), false);
});

test("a second hit before the deferred despawn does not schedule it again", () => {
    assert.equal(shouldKnockOut({ ...base, alreadyScheduled: true }), false);
});

if (failed) { console.error(`${failed} test(s) failed`); process.exit(1); }
console.log("knockout: all passed");
