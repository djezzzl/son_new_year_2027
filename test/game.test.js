import test from 'node:test';
import assert from 'node:assert/strict';
import {
  questions, createState, checkAnswer, solveQuestion, canReveal,
  revealGift, restoreState, finalTiles,
} from '../src/game.js';

test('accepts the approved answers, whitespace and leading zeroes', () => {
  const answers = [56, 102, 12, 40, 37, 67, 108, 17, 7];
  questions.forEach((question, index) => {
    assert.equal(checkAnswer(question.id, ` 0${answers[index]} `), 'correct');
    assert.equal(checkAnswer(question.id, `${answers[index] + 1}`), 'incorrect');
  });
});

test('rejects blanks, partial numbers, expressions and non-integer inputs', () => {
  assert.equal(checkAnswer(questions[0].id, '  '), 'empty');
  for (const value of ['56 bricks', '56.0', '48+37-29', '-56', '5e1', 'Infinity']) {
    assert.equal(checkAnswer(questions[0].id, value), 'invalid');
  }
});

test('wrong answers do not award symbols and duplicate answers do not duplicate rewards', () => {
  const initial = createState();
  const id = questions[0].id;
  assert.deepEqual(solveQuestion(initial, id, '55'), initial);
  const solved = solveQuestion(initial, id, '56');
  assert.deepEqual(solved.solved, [id]);
  assert.deepEqual(solveQuestion(solved, id, '56'), solved);
  assert.deepEqual(initial.solved, []);
});

test('allows arbitrary question order but gates the reveal until all nine are complete', () => {
  let state = createState();
  assert.equal(canReveal(state), false);
  assert.throws(() => revealGift(state), /nine/i);
  for (const question of [...questions].reverse()) {
    state = solveQuestion(state, question.id, String(question.answer));
  }
  assert.equal(canReveal(state), true);
  assert.equal(state.solved.length, 9);
  assert.equal(revealGift(state).revealed, true);
  const tiles = finalTiles();
  assert.equal(tiles.map(tile => tile.symbol).join(''), '3D-PRINTER');
  assert.equal(new Set(tiles.filter(tile => tile.id !== 'hyphen').map(tile => tile.id)).size, 9);
  assert.notEqual(questions.map(question => question.symbol).join(''), '3DPRINTER');
});

test('restores valid progress including a completed reveal', () => {
  let state = createState();
  for (const question of questions) {
    state = solveQuestion(state, question.id, String(question.answer));
  }
  assert.deepEqual(restoreState(JSON.stringify(revealGift(state))), revealGift(state));
  assert.deepEqual(restoreState(null), createState());
});

test('rejects corrupt, foreign, duplicate or premature revealed progress', () => {
  for (const value of [
    '{', 'null', '{}',
    JSON.stringify({ version: 2, solved: [], revealed: false }),
    JSON.stringify({ version: 1, solved: ['unknown'], revealed: false }),
    JSON.stringify({ version: 1, solved: [questions[0].id, questions[0].id], revealed: false }),
    JSON.stringify({ version: 1, solved: [], revealed: true }),
    JSON.stringify({ version: 1, solved: [], revealed: 'yes' }),
  ]) {
    assert.throws(() => restoreState(value), /progress/i);
  }
});
