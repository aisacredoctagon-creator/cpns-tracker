import test from 'node:test';
import assert from 'node:assert/strict';
import { load, save, defaultState, normalize, parseImport, exportJSON } from '../js/store.js';
import { STORAGE_KEY } from '../js/config.js';

function memStorage(initial) {
  const m = new Map(initial ? [[STORAGE_KEY, initial]] : []);
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), m };
}
const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('quota'); }, removeItem() { throw new Error('denied'); } };

test('muat tanpa data = default; simpan lalu muat kembali', () => {
  const st = memStorage();
  const { state, ok } = load(st);
  assert.equal(ok, true);
  assert.deepEqual(state, defaultState());
  state.checks['A01.1'] = true;
  state.settings.skdDate = '2027-02-10';
  assert.equal(save(state, st), true);
  const again = load(st).state;
  assert.equal(again.checks['A01.1'], true);
  assert.equal(again.settings.skdDate, '2027-02-10');
  assert.ok(again.updatedAt);
});

test('localStorage melempar error: aplikasi tetap jalan dengan default', () => {
  const r = load(broken);
  assert.equal(r.ok, false);
  assert.deepEqual(r.state, defaultState());
  assert.equal(save(r.state, broken), false);
  assert.equal(save(r.state, null), false);
});

test('data rusak atau versi asing diabaikan', () => {
  assert.deepEqual(load(memStorage('{rusak')).state, defaultState());
  assert.deepEqual(load(memStorage('{"version":99}')).state, defaultState());
  assert.deepEqual(load(memStorage('[]')).state, defaultState());
});

test('normalize membersihkan isi', () => {
  const s = normalize({
    version: 1,
    settings: { studyDays: [1, 3], skdDate: '2027-13-01' },
    checks: { a: true, b: false, c: 'ya' },
    scores: { A01: { twk: 70, tiu: 999, tkp: 'x' }, A02: {}, A03: 5 },
    skbTopics: [{ id: 't1', title: '  UU ASN  ' }, { id: 't1', title: 'dobel' }, { id: '!!', title: 'x' }, { id: 't2', title: '' }],
  });
  assert.deepEqual(s.settings.studyDays, [1, 3, 6]); // hanya 2 hari -> kembali default
  assert.equal(s.settings.skdDate, null);
  assert.deepEqual(s.checks, { a: true });
  assert.deepEqual(s.scores, { A01: { twk: 70, tiu: null, tkp: null } });
  assert.deepEqual(s.skbTopics, [{ id: 't1', title: 'UU ASN' }]);
});

test('impor: tolak yang tidak valid, terima hasil ekspor', () => {
  assert.equal(parseImport('bukan json').ok, false);
  assert.equal(parseImport('{"foo":1}').ok, false);
  assert.equal(parseImport('{"version":2}').ok, false);
  const s = defaultState();
  s.checks.X = true;
  s.settings.studyDays = [2, 4, 0];
  const r = parseImport(exportJSON(s));
  assert.equal(r.ok, true);
  assert.deepEqual(r.state.settings.studyDays, [0, 2, 4]);
  assert.equal(r.state.checks.X, true);
});
