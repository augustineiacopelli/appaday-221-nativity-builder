'use strict';
var fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
var file = process.argv[2] || path.join(__dirname, 'index.html');
var html = fs.readFileSync(file, 'utf8');
var m = /<script id="NB_CORE">([\s\S]*?)<\/script>/.exec(html);
assert(m, 'NB_CORE block not found');
var ctx = vm.createContext({});
vm.runInContext(m[1], ctx);
var C = ctx.NB_CORE, n = 0;
function t(name, fn) { fn(); n++; console.log('ok  ' + name); }
function same(a, b) { assert.strictEqual(JSON.stringify(a), JSON.stringify(b)); }
function rnd(k) { return Math.floor(Math.random() * k); }
function D(s) { return C.parseISO(s); }
function iso(d) { return d.y + '-' + ('0' + d.m).slice(-2) + '-' + ('0' + d.d).slice(-2); }

t('advent1 2025 to 2030', function () {
  var want = {2025: '2025-11-30', 2026: '2026-11-29', 2027: '2027-11-28', 2028: '2028-12-03', 2029: '2029-12-02', 2030: '2030-12-01'};
  Object.keys(want).forEach(function (y) { assert.strictEqual(iso(C.advent1(+y)), want[y]); });
  for (var y = 1990; y < 2100; y++) {
    var a = C.advent1(y), dt = new Date(Date.UTC(a.y, a.m - 1, a.d));
    assert.strictEqual(dt.getUTCDay(), 0);
    var n0 = C.dayNum(a), lo = C.dayNum({y: y, m: 11, d: 27}), hi = C.dayNum({y: y, m: 12, d: 3});
    assert(n0 >= lo && n0 <= hi, 'range ' + y);
  }
});
t('epiphany us and jan6', function () {
  assert.strictEqual(iso(C.epiphany(2026, 'us')), '2027-01-03');
  assert.strictEqual(iso(C.epiphany(2027, 'us')), '2028-01-02');
  assert.strictEqual(iso(C.epiphany(2025, 'us')), '2026-01-04');
  assert.strictEqual(iso(C.epiphany(2028, 'us')), '2029-01-07');
  assert.strictEqual(iso(C.epiphany(2026, 'jan6')), '2027-01-06');
  for (var y = 2000; y < 2100; y++) {
    var e = C.epiphany(y, 'us');
    assert.strictEqual(new Date(Date.UTC(e.y, e.m - 1, e.d)).getUTCDay(), 0);
    assert(e.m === 1 && e.d >= 2 && e.d <= 8 && e.y === y + 1);
  }
});
t('season phases and progress', function () {
  var s;
  s = C.season(D('2026-11-28'), 'us'); assert.strictEqual(s.phase, 'ordinary'); assert(s.childOpen && s.magiOpen);
  s = C.season(D('2026-11-29'), 'us'); assert.strictEqual(s.phase, 'advent');
  s = C.season(D('2026-12-14'), 'us'); assert.strictEqual(s.phase, 'advent'); assert.strictEqual(s.daysToChristmas, 11);
  assert(!s.childOpen && !s.magiOpen); assert.strictEqual(C.banner(s), '11 days until the Child comes');
  s = C.season(D('2026-12-24'), 'us'); assert.strictEqual(s.phase, 'advent'); assert.strictEqual(s.daysToChristmas, 1);
  assert.strictEqual(C.banner(s), '1 day until the Child comes');
  s = C.season(D('2026-12-25'), 'us'); assert.strictEqual(s.phase, 'christmas'); assert.strictEqual(s.magiProgress, 0);
  assert(s.childOpen && !s.magiOpen); assert.strictEqual(s.daysToEpiphany, 9); assert.strictEqual(C.banner(s), 'The Magi are 9 days away');
  s = C.season(D('2027-01-02'), 'us'); assert.strictEqual(s.phase, 'christmas'); assert.strictEqual(s.daysToEpiphany, 1);
  assert(Math.abs(s.magiProgress - 8 / 9) < 1e-9); assert.strictEqual(C.banner(s), 'The Magi are 1 day away');
  s = C.season(D('2027-01-03'), 'us'); assert.strictEqual(s.phase, 'epiphany'); assert(s.magiOpen);
  s = C.season(D('2027-01-03'), 'jan6'); assert.strictEqual(s.phase, 'christmas'); assert(!s.magiOpen);
  s = C.season(D('2027-01-06'), 'jan6'); assert.strictEqual(s.phase, 'epiphany');
  s = C.season(D('2027-02-02'), 'us'); assert.strictEqual(s.phase, 'epiphany');
  s = C.season(D('2027-02-03'), 'us'); assert.strictEqual(s.phase, 'ordinary'); assert.strictEqual(C.banner(s), 'Free play until Advent');
  s = C.season(D('2027-11-27'), 'us'); assert.strictEqual(s.phase, 'ordinary');
  s = C.season(D('2027-11-28'), 'us'); assert.strictEqual(s.phase, 'advent');
  assert.strictEqual(C.banner(s, true), 'Free play: every figure is open');
});
t('every day of a year has exactly one phase, in order', function () {
  var order = ['advent', 'christmas', 'epiphany', 'ordinary'], last = -1, start = C.dayNum({y: 2026, m: 11, d: 29});
  for (var i = 0; i < 364; i++) {
    var d = new Date((start + i) * 86400000), s = C.season({y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate()}, 'us');
    var k = order.indexOf(s.phase); assert(k >= last, s.phase + ' regressed on day ' + i); last = k;
  }
});
function randScene() {
  var st = {v: 1, bg: rnd(2) ? 'd' : 'n', figs: {}};
  C.FIGS.forEach(function (f) {
    if (rnd(3) === 0) return;
    var y = f.sky ? 40 + rnd(291) : 330 + rnd(370);
    st.figs[f.id] = {x: rnd(1000), y: y, f: rnd(2)};
  });
  return st;
}
t('encode/decode round trip, random scenes', function () {
  for (var k = 0; k < 500; k++) {
    var s = randScene(), h = C.encode(s), d = C.decode(h);
    assert.strictEqual(d.status, 'ok'); same(d.state, s);
    same(C.decode(h.slice(1)).state, s);
  }
});
t('example hash and starter', function () {
  var s = {v: 1, bg: 'n', figs: {manger: {x: 500, y: 560, f: 0}, mary: {x: 410, y: 575, f: 0}, joseph: {x: 600, y: 570, f: 1}}};
  assert.strictEqual(C.encode(s), '#v1-n-N500560-M410575-J600570f');
  same(C.decode('#v1-n-N500560-M410575-J600570f').state, s);
  same(C.decode('').state, C.starter('n')); assert.strictEqual(C.decode('').status, 'empty');
  assert.strictEqual(C.decode('#v1-d').status, 'ok'); same(C.decode('#v1-d').state, {v: 1, bg: 'd', figs: {}});
});
t('clamping, duplicates, unknown and garbage tokens', function () {
  var d = C.decode('#v1-n-M999999-J000000-R500999-O500100'), f = d.state.figs;
  assert.strictEqual(f.mary.x, 999); assert.strictEqual(f.mary.y, 699);
  assert.strictEqual(f.joseph.x, 0); assert.strictEqual(f.joseph.y, 330);
  assert.strictEqual(f.star.y, 330); assert.strictEqual(f.ox.y, 330);
  var e = C.decode('#v1-n-M100400-M200500-Q300300-zzz-M12-N500560fff-D600450f-!!').state.figs;
  assert.strictEqual(e.mary.x, 100); assert.strictEqual(e.mary.y, 400); assert(!e.manger); assert(e.donkey.f === 1);
  assert.strictEqual(Object.keys(e).length, 2);
  var g = C.decode('#v1-M300400').state; assert.strictEqual(g.bg, 'n'); assert.strictEqual(g.figs.mary.x, 300);
});
t('bad and newer versions', function () {
  var a = C.decode('#v2-n-M300400'); assert.strictEqual(a.status, 'version'); same(a.state, C.starter('n'));
  assert.strictEqual(C.decode('#v12-n').status, 'version');
  var b = C.decode('#hello'); assert.strictEqual(b.status, 'bad'); same(b.state, C.starter('n'));
  same(C.decode('#v2-x', 'd').state, C.starter('d'));
});
t('depth scale and z order', function () {
  assert.strictEqual(C.depthScale(330), 0.65); assert.strictEqual(C.depthScale(100), 0.65);
  assert(Math.abs(C.depthScale(700) - 1.2) < 1e-9); assert(Math.abs(C.depthScale(515) - 0.925) < 1e-9);
  assert.strictEqual(C.depthScale(1000), 1.2);
  assert.strictEqual(C.figScale('star', 70), 1); assert.strictEqual(C.figScale('angel', 300), 0.8);
  var figs = {angel: {x: 1, y: 100}, mary: {x: 1, y: 575}, ox: {x: 1, y: 470}, star: {x: 1, y: 50}, sheep1: {x: 1, y: 650}};
  same(C.zOrder(figs), ['ox', 'mary', 'sheep1', 'angel', 'star']);
  var f2 = {manger: {x: 500, y: 560}, child: {x: 500, y: 548}, mary: {x: 410, y: 575}};
  same(C.zOrder(f2), ['child', 'manger', 'mary']);
  f2.child = {x: 800, y: 548}; same(C.zOrder(f2), ['child', 'manger', 'mary']);
  f2.child = {x: 800, y: 600}; same(C.zOrder(f2), ['manger', 'mary', 'child']);
});
t('snapping', function () {
  var figs = {manger: {x: 500, y: 560}};
  var s = C.snap('mary', 430, 560, figs); assert(s.snapped); assert.strictEqual(s.x, 410); assert.strictEqual(s.y, 575);
  figs.joseph = {x: 600, y: 570};
  s = C.snap('mary', 590, 565, figs); assert(!s.snapped || (s.x !== 600), 'occupied spot skipped');
  s = C.snap('mary', 120, 380, figs); assert(!s.snapped); assert.strictEqual(s.x, 120);
  s = C.snap('ox', 345, 480, figs); assert(s.snapped); assert.strictEqual(s.x, 330);
  s = C.snap('angel', 520, 215, figs); assert(s.snapped); assert.strictEqual(s.y, 200);
  s = C.snap('angel', 520, 300, figs); assert(!s.snapped);
  s = C.snap('child', 540, 580, figs); assert(s.snapped); assert.strictEqual(s.x, 500); assert.strictEqual(s.y, 548);
  figs.manger = {x: 300, y: 600};
  s = C.snap('child', 330, 620, figs); assert(s.snapped); assert.strictEqual(s.x, 300); assert.strictEqual(s.y, 588);
  s = C.snap('child', 500, 548, figs); assert(!s.snapped);
  s = C.snap('child', 500, 548, {}); assert(s.snapped);
  var occ = {mary: {x: 410, y: 575}}; s = C.snap('joseph', 415, 580, occ);
  assert(!s.snapped || s.x !== 410, 'sibling spot is occupied');
  var sp = C.placeSpot('mary', {mary: {x: 1, y: 1}}); assert.strictEqual(sp.x, 410);
  sp = C.placeSpot('joseph', {mary: {x: 600, y: 570}}); assert(sp.x !== 600 || sp.y !== 570);
});
t('arrange and manger carries the child', function () {
  var open = C.FIGS.filter(function (f) { return !f.lock; }).map(function (f) { return f.id; });
  var a = C.arrange({magi1: {x: 5, y: 400, f: 1}}, open);
  assert.strictEqual(a.mary.x, 410); assert.strictEqual(a.magi1.x, 5); assert(!a.child);
  assert.strictEqual(Object.keys(a).length, open.length + 1);
  var b = C.arrange({manger: {x: 300, y: 600, f: 0}}, open.concat(['child']));
  assert.strictEqual(b.manger.x, 500); assert.strictEqual(b.child.y, 548);
  var c = C.moveFig({manger: {x: 500, y: 560, f: 0}, child: {x: 500, y: 548, f: 0}}, 'manger', 300, 600);
  assert.strictEqual(c.child.x, 300); assert.strictEqual(c.child.y, 588);
  var d = C.moveFig({manger: {x: 500, y: 560, f: 0}, child: {x: 800, y: 548, f: 0}}, 'manger', 300, 600);
  assert.strictEqual(d.child.x, 800);
});
t('verses: every figure has one, ASCII, with a reference', function () {
  C.FIGS.forEach(function (f) {
    var v = C.VERSES[f.id]; assert(v && v.length >= 1, f.id);
    v.forEach(function (x) { assert(x.t.length > 10 && /^[A-Za-z]+ \d+:\d+(-\d+)?$/.test(x.r), f.id + ' ' + x.r); assert(/^[\x20-\x7e]+$/.test(x.t + x.r), f.id + ' ASCII'); });
  });
  assert.strictEqual(C.VERSES.mary[0].r, 'Luke 2:19'); assert.strictEqual(C.VERSES.angel.length, 2);
  assert.strictEqual(C.spokenRef('Luke 2:19'), 'Luke chapter 2, verse 19');
  assert.strictEqual(C.spokenRef('Luke 2:10-11'), 'Luke chapter 2, verses 10 to 11');
  assert(/^Mary\. But Mary kept/.test(C.spokenText('mary')));
  assert(/^[\x20-\x7e]+$/.test(C.WEB));
  assert.strictEqual(C.FIGS.length, 16);
});
t('figure table: unique hash chars, defaults inside the stage', function () {
  var seen = {};
  C.FIGS.forEach(function (f) { assert(!seen[f.ch]); seen[f.ch] = 1; var p = C.normalize(f.id, f.x, f.y); assert.strictEqual(p.x, f.x); assert.strictEqual(p.y, f.y); });
});
t('page: head tags and ASCII', function () {
  assert(/^[\x00-\x7f]*$/.test(html), 'file is ASCII');
  function one(re, what) { var k = html.match(re); assert(k && k.length === 1, what + ' count ' + (k && k.length)); }
  one(/<link rel="apple-touch-icon" href="https:\/\/augustineiacopelli\.github\.io\/appaday\/icons\/221\.png">/g, 'apple-touch-icon');
  one(/<meta name="apple-mobile-web-app-title" content="Nativity">/g, 'title meta');
  one(/<meta name="apple-mobile-web-app-capable" content="yes">/g, 'capable');
  one(/<meta name="mobile-web-app-capable" content="yes">/g, 'mobile capable');
  one(/<meta name="apple-mobile-web-app-status-bar-style" content="black">/g, 'status bar');
  one(/<link rel="manifest" href="https:\/\/augustineiacopelli\.github\.io\/appaday\/manifests\/221\.webmanifest">/g, 'manifest');
  one(/<script src="https:\/\/augustineiacopelli\.github\.io\/appaday\/save\.js" defer><\/script>/g, 'save.js');
  assert(!/keys\.js|models\.js|claude-(sonnet|opus|haiku|fable)|api\.anthropic/.test(html));
  assert(html.indexOf('<title>Nativity Builder | AppADay 221</title>') > 0);
  assert(html.indexOf('Version 2026-12-14.1') > 0);
  assert.strictEqual((html.match(/href="https:\/\/augustineiacopelli\.github\.io\/appaday\/"/g) || []).length, 2);
  assert.strictEqual((html.match(/<script id=/g) || []).length, 2);
});
console.log('\n' + n + ' groups passed');
