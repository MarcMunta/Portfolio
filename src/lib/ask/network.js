import card from './card.json';

// The network that answers questions, run by hand: no library, no server. The
// weights are trained and exported by scripts/ask/train.py, and both files must
// turn a word into numbers in exactly the same way.

const { topics, buckets, size, hidden, longest, scale } = card;

const plain = (word) =>
  word
    .toLowerCase()
    .replaceAll('·', '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]/g, '');

function fnv(text) {
  let value = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) value = Math.imul(value ^ text.charCodeAt(index), 0x01000193);
  return value >>> 0;
}

function features(word) {
  const framed = `<${word}>`;
  const grams = new Set([framed]);
  [3, 4, 5].forEach((length) => {
    for (let at = 0; at + length <= framed.length; at += 1) grams.add(framed.slice(at, at + length));
  });
  return Array.from(grams, (gram) => fnv(gram) % buckets);
}

export const wordsOf = (text) => (text.match(/[\p{L}\p{N}·]+/gu) || []).filter(plain).slice(0, longest);

const softmax = (values) => {
  const top = Math.max(...values);
  const powers = values.map((value) => Math.exp(value - top));
  const sum = powers.reduce((total, value) => total + value, 0);
  return powers.map((value) => value / sum);
};

export function createNetwork(buffer) {
  const embedding = new Int8Array(buffer, 0, buckets * size);
  let at = buckets * size;
  const take = (count) => {
    const part = new Float32Array(buffer, at, count);
    at += count * 4;
    return part;
  };
  const key = { weight: take(size * size), bias: take(size) };
  const query = take(size);
  const middle = { weight: take(hidden * size), bias: take(hidden) };
  const last = { weight: take(topics.length * hidden), bias: take(topics.length) };

  const layer = ({ weight, bias }, input) =>
    Array.from(bias, (start, row) => input.reduce((sum, value, column) => sum + value * weight[row * input.length + column], start));

  // Returns how much each word mattered and how likely each topic is.
  return function read(text) {
    const words = wordsOf(text);
    if (!words.length) return null;
    const vectors = words.map((word) => {
      const rows = features(plain(word));
      return Array.from({ length: size }, (_, column) => rows.reduce((sum, row) => sum + embedding[row * size + column], 0) * (scale / rows.length));
    });
    const attention = softmax(vectors.map((vector) => layer(key, vector).reduce((sum, value, column) => sum + Math.tanh(value) * query[column], 0)));
    const seen = Array.from({ length: size }, (_, column) => vectors.reduce((sum, vector, row) => sum + attention[row] * vector[column], 0));
    const chances = softmax(layer(last, layer(middle, seen).map((value) => Math.max(0, value))));
    return {
      words: words.map((word, index) => ({ word, weight: attention[index] })),
      topics: topics.map((id, index) => ({ id, chance: chances[index] })).sort((a, b) => b.chance - a.chance),
    };
  };
}

export async function loadNetwork(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`The network could not be loaded (${response.status})`);
  return createNetwork(await response.arrayBuffer());
}

export { card };
