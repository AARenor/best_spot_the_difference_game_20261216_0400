// Dealing a night: for each print, pick the slips it hides from every object that can take them,
// and keep the kinds in balance so a print never hides three copies of one kind.
import { OBJECTS, shownBox } from './scene.js';
import { PRINTS, KINDS, KIND_WORD } from './content.js';
import { makeRng, shuffled } from './rng.js';
import { PRINTS, KINDS, KIND_WORD } from './content.js';
import { OBJECTS, OBJECT_BY_ID, drawnBox } from './scene.js';

// Every (object, kind) pair the scene can show, as a flat list the rng can shuffle.
function allTickets() {
  const tickets = [];
  for (const obj of OBJECTS) {
    for (const kind of obj.kinds) tickets.push({ id: obj.id, kind });
  }
  return tickets;
}

function slipFrom(ticket) {
  const obj = OBJECTS.find((o) => o.id === ticket.id);
  const words = obj.lines[ticket.kind];
  return {
    id: ticket.id,
    kind: ticket.kind,
    kindWord: KIND_WORD[ticket.kind],
    story: words[0],
    tag: words[1],
    home: obj.rect,
    rect: shownBox(obj.rect, ticket.kind, ticket.id),
  };
}

// Deal one night: a list of slips per print, at most one slip per object in a print.
function dealPrint(count, tickets, rng) {
  const order = shuffled(tickets, rng);
  const used = new Set();
  const byKind = new Map(KINDS.map((k) => [k, 0]));
  const picked = [];
  // First pass: take one of each kind in turn, so every print can show its variety.
  for (const kind of shuffled(KINDS, rng)) {
    if (picked.length >= count) break;
    const t = order.find((x) => x.kind === kind && !used.has(x.id));
    if (!t) continue;
    used.add(t.id); picked.push(t); byKind.set(kind, byKind.get(kind) + 1);
  }
  // Second pass: fill up, but never a third of one kind and never a second slip on one object.
  for (const t of order) {
    if (picked.length >= count) break;
    if (used.has(t.id) || byKind.get(t.kind) >= 2) continue;
    used.add(t.id); picked.push(t); byKind.set(t.kind, byKind.get(t.kind) + 1);
  }
  return picked.map(slipFrom);
}

// The whole night: PRINTS.length prints, each with its own slips, all from one seed.
export function dealNight(seed) {
  const rng = makeRng(seed * 7919 + 13);
  const tickets = allTickets();
  return PRINTS.map((print) => dealPrint(print.slips, tickets, rng));
}

// How many slips of each kind a print still hides.
export function kindsHiding(slips, found) {
  const left = new Map(KINDS.map((k) => [k, 0]));
  slips.forEach((s, i) => { if (!found.has(i)) left.set(s.kind, left.get(s.kind) + 1); });
  return left;
}

export { OBJECT_BY_ID };
