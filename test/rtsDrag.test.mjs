// Hold-to-drag box select: press anchors, release commits; short holds fall through as taps.
import assert from "node:assert/strict";
import { createSelection, beginDrag, endDrag, isDragging, pendingRect, clearSelection } from "../engine/scripts/openchara/ui/camera/rtsSelection.js";

let failed = 0;
function test(name, fn) {
    try { fn(); console.log(`ok - ${name}`); }
    catch (e) { failed++; console.error(`not ok - ${name}\n${e.stack}`); }
}

const waifus = [
    { characterId: "a", squadId: "s1", u: 0.2, v: 0.2 },
    { characterId: "b", squadId: "s1", u: 0.3, v: 0.3 },
    { characterId: "c", squadId: "s2", u: 0.9, v: 0.9 },
];

test("press-drag-release selects everyone inside the held rectangle", () => {
    const sel = createSelection();
    beginDrag(sel, { u: 0.1, v: 0.1 });
    assert.equal(isDragging(sel), true);
    assert.deepEqual(pendingRect(sel, { u: 0.4, v: 0.4 }), { u0: 0.1, v0: 0.1, u1: 0.4, v1: 0.4 });
    const r = endDrag(sel, { u: 0.4, v: 0.4 }, waifus);
    assert.equal(r.kind, "box");
    assert.deepEqual([...sel.charIds].sort(), ["a", "b"]);
    assert.equal(isDragging(sel), false);
    assert.equal(pendingRect(sel, { u: 0.9, v: 0.9 }), null);
});

test("drag works in any direction (release up-left of the press)", () => {
    const sel = createSelection();
    beginDrag(sel, { u: 0.4, v: 0.4 });
    endDrag(sel, { u: 0.1, v: 0.1 }, waifus);
    assert.deepEqual([...sel.charIds].sort(), ["a", "b"]);
});

test("a tiny press-release is a tap, adds nothing, and clears the drag", () => {
    const sel = createSelection();
    beginDrag(sel, { u: 0.2, v: 0.2 });
    const r = endDrag(sel, { u: 0.205, v: 0.201 }, waifus);
    assert.equal(r.kind, "tap");
    assert.equal(sel.charIds.size, 0);
    assert.equal(isDragging(sel), false);
});

test("endDrag without a press is a no-op", () => {
    const sel = createSelection();
    assert.deepEqual(endDrag(sel, { u: 0.5, v: 0.5 }, waifus), { kind: "none" });
});

test("non-additive drag replaces the selection; additive keeps it", () => {
    const sel = createSelection();
    beginDrag(sel, { u: 0.1, v: 0.1 }); endDrag(sel, { u: 0.4, v: 0.4 }, waifus);
    beginDrag(sel, { u: 0.8, v: 0.8 }); endDrag(sel, { u: 1, v: 1 }, waifus);
    assert.deepEqual([...sel.charIds].sort(), ["a", "b", "c"]);
    beginDrag(sel, { u: 0.8, v: 0.8 }); endDrag(sel, { u: 1, v: 1 }, waifus, { additive: false });
    assert.deepEqual([...sel.charIds], ["c"]);
});

test("squads are only added when fully inside the box; clearSelection cancels a live drag", () => {
    const sel = createSelection();
    beginDrag(sel, { u: 0.1, v: 0.1 }); endDrag(sel, { u: 0.35, v: 0.35 }, waifus);
    assert.deepEqual([...sel.squadIds], ["s1"]);
    beginDrag(sel, { u: 0, v: 0 });
    clearSelection(sel);
    assert.equal(isDragging(sel), false);
    assert.equal(sel.charIds.size, 0);
});

if (failed) { console.error(`${failed} test(s) failed`); process.exit(1); }
console.log("rtsDrag: all passed");
