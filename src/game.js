export const questions = [
  {
    id: 'delivery', title: 'Brick delivery', category: 'SUPPLY STATION', symbol: 'N',
    color: 'mint', icon: 'truck', finalIndex: 5,
    text: "Santa's workshop has 48 red bricks and 37 blue bricks. A robot uses 29 bricks to build a vehicle. How many bricks remain?",
    answer: 56,
    hints: ['First find the total number of red and blue bricks.', 'Add 48 and 37, then subtract 29. Try subtracting 30 and adding 1 back.'],
    visual: ['48 red', '37 blue', '29 used'],
  },
  {
    id: 'production', title: 'Robot production', category: 'ASSEMBLY BAY', symbol: '3',
    color: 'blue', icon: 'robot', finalIndex: 0,
    text: 'Each robot needs 14 pieces. Santa builds 6 robots and a charging station that needs 18 more pieces. How many pieces does he use altogether?',
    answer: 102,
    hints: ['Find the pieces for all 6 robots before counting the charging station.', 'Calculate 6 times 14, then add 18. You can split 14 into 10 and 4.'],
    visual: ['6 robots', '14 each', '+18 station'],
  },
  {
    id: 'energy', title: 'Energy sharing', category: 'POWER CORE', symbol: 'R',
    color: 'yellow', icon: 'bolt', finalIndex: 3,
    text: 'There are 96 energy cubes to share equally among 8 robots. How many cubes does each robot receive?',
    answer: 12,
    hints: ['Every robot must receive the same amount.', 'Divide 96 by 8. Start by giving each robot 10 cubes, then share what is left.'],
    visual: ['96 cubes', '8 robots', 'Equal shares'],
  },
  {
    id: 'repair', title: 'Repair supplies', category: 'REPAIR GARAGE', symbol: 'T',
    color: 'pink', icon: 'wrench', finalIndex: 6,
    text: 'A mechanic has 125 spare parts. She uses 47 to repair a truck and 38 to repair a robot. How many parts remain?',
    answer: 40,
    hints: ['There are two repairs. Count the parts used for both.', 'Add 47 and 38, then subtract that total from 125.'],
    visual: ['125 parts', '47 truck', '38 robot'],
  },
  {
    id: 'wheels', title: 'Wheel warehouse', category: 'VEHICLE LAB', symbol: 'D',
    color: 'purple', icon: 'wheel', finalIndex: 1,
    text: 'There are 7 boxes with 8 wheels in each. The builders use 19 wheels. How many wheels are left?',
    answer: 37,
    hints: ['How many wheels are in all 7 boxes?', 'Multiply 7 by 8, then subtract 19. Subtracting 20 and adding 1 back might help.'],
    visual: ['7 boxes', '8 each', '19 used'],
  },
  {
    id: 'sequence', title: 'Secret sequence', category: 'CODE TERMINAL', symbol: 'E',
    color: 'orange', icon: 'terminal', finalIndex: 7,
    text: 'A robot displays 12, 19, 28, 39, 52, ... The jumps grow by the same amount each time. What number comes next?',
    answer: 67,
    hints: ['Look at the difference between each pair of numbers.', 'The jumps are 7, 9, 11, 13. What is the next jump? Add it to 52.'],
    visual: ['12 / 19 / 28', '39 / 52 / ?'],
  },
  {
    id: 'fleet', title: 'Building the fleet', category: 'MEGA BUILD', symbol: 'P',
    color: 'blue', icon: 'fleet', finalIndex: 2,
    text: 'Three large robots need 24 bricks each. Two small robots need 18 bricks each. How many bricks are needed altogether?',
    answer: 108,
    hints: ['Count the large robots and small robots separately.', 'Calculate 3 times 24 and 2 times 18. Then add the two totals.'],
    visual: ['3 large x24', '2 small x18'],
  },
  {
    id: 'crates', title: 'Mystery crates', category: 'CARGO HOLD', symbol: 'R',
    color: 'mint', icon: 'crates', finalIndex: 8,
    text: 'Four identical crates contain the same number of bricks. There are also 17 loose bricks. Altogether, Santa counts 85 bricks. How many bricks are in each crate?',
    answer: 17,
    hints: ['Remove the loose bricks before sharing the rest between the crates.', 'Subtract 17 from 85, then divide the result by 4.'],
    visual: ['4 crates', '+17 loose', '85 total'],
  },
  {
    id: 'build', title: 'The final build', category: 'INVENTOR CHALLENGE', symbol: 'I',
    color: 'yellow', icon: 'rocket', finalIndex: 4,
    text: 'Santa has 126 bricks. He builds 7 vehicles using 14 bricks each, then shares all the remaining bricks equally among 4 robots. How many bricks does each robot get?',
    answer: 7,
    hints: ['Find the bricks used for the vehicles, then find what is left.', 'Multiply 7 by 14. Subtract that from 126. Divide the remaining bricks by 4.'],
    visual: ['126 bricks', '7 vehicles x14', '4 robots'],
  },
];

function getQuestion(id) {
  const question = questions.find(item => item.id === id);
  if (!question) throw new Error(`Unknown question: ${id}`);
  return question;
}

export function createState() {
  return { version: 1, solved: [], revealed: false };
}

export function checkAnswer(id, input) {
  const question = getQuestion(id);
  const value = input.trim();
  if (!value) return 'empty';
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) return 'invalid';
  return Number(value) === question.answer ? 'correct' : 'incorrect';
}

export function solveQuestion(state, id, input) {
  if (checkAnswer(id, input) !== 'correct' || state.solved.includes(id)) return state;
  return { ...state, solved: [...state.solved, id] };
}

export function canReveal(state) {
  return questions.every(question => state.solved.includes(question.id));
}

export function revealGift(state) {
  if (!canReveal(state)) throw new Error('Collect all nine symbols before the reveal.');
  return { ...state, revealed: true };
}

export function finalTiles() {
  const tiles = [...questions]
    .sort((a, b) => a.finalIndex - b.finalIndex)
    .map(({ id, symbol, color }) => ({ id, symbol, color }));
  tiles.splice(2, 0, { id: 'hyphen', symbol: '-', color: 'mint' });
  return tiles;
}

export function restoreState(saved) {
  if (saved === null) return createState();
  let state;
  try {
    state = JSON.parse(saved);
  } catch {
    throw new Error('Saved progress could not be read.');
  }
  if (
    !state || state.version !== 1 || !Array.isArray(state.solved)
    || typeof state.revealed !== 'boolean'
    || state.solved.some(id => !questions.some(question => question.id === id))
    || new Set(state.solved).size !== state.solved.length
    || (state.revealed && !canReveal(state))
  ) {
    throw new Error('Saved progress is invalid.');
  }
  return { version: 1, solved: [...state.solved], revealed: state.revealed };
}
