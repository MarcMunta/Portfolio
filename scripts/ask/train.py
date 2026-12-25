"""Trains the small network that answers questions about this portfolio.

It is written from scratch in PyTorch and has one attention head:

    word -> hashed character n-grams -> vector        (embedding)
    vectors -> how much each word matters             (attention, softmax)
    weighted sum -> hidden layer -> topic             (classifier)

It does not write text: it picks one of the answers in src/data/ask.js. The page
runs it in the browser with src/lib/ask/network.js, which must hash words the
same way as `features` below.

Run:  python scripts/ask/train.py
"""

from __future__ import annotations

import json
import random
import re
import unicodedata
from pathlib import Path

import numpy as np
import torch
from torch import nn

from questions import EXAM, EXAMPLES, EXTRA, FRAMES, FRAMES_OUT, MORE, REVIEW, TERMS, TOPICS

ROOT = Path(__file__).resolve().parents[2]
BUCKETS, SIZE, HIDDEN, LONGEST = 2048, 24, 32, 24


def words_of(text: str) -> list[str]:
    flat = unicodedata.normalize('NFD', text.lower().replace('·', ''))
    flat = ''.join(char for char in flat if not unicodedata.combining(char))
    return re.findall(r'[a-z0-9]+', flat)[:LONGEST]


def fnv(text: str) -> int:
    value = 0x811C9DC5
    for byte in text.encode():
        value = ((value ^ byte) * 0x01000193) & 0xFFFFFFFF
    return value


def features(word: str) -> list[int]:
    framed = f'<{word}>'
    grams = [framed] + [framed[at : at + size] for size in (3, 4, 5) for at in range(len(framed) - size + 1)]
    return [fnv(gram) % BUCKETS for gram in dict.fromkeys(grams)]


class Network(nn.Module):
    def __init__(self) -> None:
        super().__init__()
        self.embed = nn.EmbeddingBag(BUCKETS, SIZE, mode='mean')
        self.key = nn.Linear(SIZE, SIZE)
        self.query = nn.Linear(SIZE, 1, bias=False)
        self.hidden = nn.Linear(SIZE, HIDDEN)
        self.topic = nn.Linear(HIDDEN, len(TOPICS))

    def forward(self, grams, offsets, counts, drop=0.0):
        vectors = self.embed(grams, offsets)
        rows = torch.split(vectors, counts)
        padded = nn.utils.rnn.pad_sequence(rows, batch_first=True)
        there = torch.arange(padded.shape[1])[None] < torch.tensor(counts)[:, None]
        score = self.query(torch.tanh(self.key(padded))).squeeze(-1).masked_fill(~there, -1e9)
        weight = torch.softmax(score, dim=1)
        seen = (weight[..., None] * padded).sum(1)
        seen = nn.functional.dropout(seen, drop, self.training)
        return self.topic(torch.relu(self.hidden(seen))), weight


OPENERS = {
    'es': ['', '', '', 'oye ', 'hola, ', 'me gustaría saber ', 'puedes decirme ', 'me puedes explicar '],
    'ca': ['', '', '', 'escolta, ', 'hola, ', "m'agradaria saber ", 'em pots dir ', 'em pots explicar '],
    'en': ['', '', '', 'hey ', 'hi, ', 'I would like to know ', 'can you tell me ', 'could you explain '],
}


def shake(text: str, language: str, rng: random.Random) -> str:
    """A visitor's version of a question: an opener, a typo, a missing word."""
    if len(text.split()) > 1:
        text = rng.choice(OPENERS[language]) + text
    words = text.split()
    if len(words) > 3 and rng.random() < 0.2:
        words.pop(rng.randrange(len(words)))
    if rng.random() < 0.25:
        at = max(range(len(words)), key=lambda index: len(words[index]) + rng.random())
        word = words[at]
        if len(word) > 4:
            spot = rng.randrange(1, len(word) - 1)
            words[at] = rng.choice([
                word[:spot] + word[spot + 1 :],
                word[:spot] + word[spot + 1] + word[spot] + word[spot + 2 :],
                word[:spot] + word[spot] + word[spot:],
            ])
    return ' '.join(words)


def corpus():
    pool = {topic: [] for topic in TOPICS}
    for topic, by_language in TERMS.items():
        for language, terms in by_language.items():
            more = FRAMES_OUT if topic == 'fuera' else MORE.get(topic, {})
            for frame in FRAMES[language] + more.get(language, []):
                pool[topic] += [(frame.format(term), language) for term in terms]
    for topic in TOPICS:
        written = [
            (line, language)
            for source in (EXAMPLES, EXTRA)
            for language, lines in source.get(topic, {}).items()
            for line in lines
        ]
        # Whole questions weigh as much as the crossed ones, however few.
        pool[topic] += written * max(1, round(len(pool[topic]) / max(1, len(written)) * 0.7))
    return pool


def pack(texts):
    grams, offsets, counts = [], [], []
    for text in texts:
        words = words_of(text) or ['']
        counts.append(len(words))
        for word in words:
            offsets.append(len(grams))
            grams += features(word)
    return torch.tensor(grams), torch.tensor(offsets), counts


def main() -> None:
    random.seed(7)
    torch.manual_seed(7)
    rng = random.Random(7)
    pool = corpus()
    questions = len({line for lines in pool.values() for line, _ in lines})
    network = Network()
    nn.init.normal_(network.embed.weight, std=0.3)
    steps, batch = 2400, 256
    optimiser = torch.optim.AdamW(network.parameters(), lr=6e-3, weight_decay=2e-3)
    schedule = torch.optim.lr_scheduler.CosineAnnealingLR(optimiser, steps)
    loss_of = nn.CrossEntropyLoss(label_smoothing=0.05)
    for step in range(steps):
        topics = [rng.randrange(len(TOPICS)) for _ in range(batch)]
        texts = []
        for topic in topics:
            line, language = rng.choice(pool[TOPICS[topic]])
            texts.append(shake(line, language, rng))
        logits, _ = network(*pack(texts), drop=0.15)
        loss = loss_of(logits, torch.tensor(topics))
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
        schedule.step()
        if step % 650 == 0:
            print(f'step {step:4d}  loss {loss.item():.3f}')

    # The embedding ships as one byte per number, and is judged that way too.
    with torch.no_grad():
        scale = network.embed.weight.abs().max().item() / 127
        whole = torch.clamp(torch.round(network.embed.weight / scale), -127, 127)
        network.embed.weight.copy_(whole * scale)
    network.eval()

    def mark(name, exam):
        right = 0
        with torch.no_grad():
            for text, wanted in exam:
                chance = torch.softmax(network(*pack([text]))[0][0], 0)
                best = TOPICS[int(chance.argmax())]
                right += best == wanted
                if best != wanted:
                    print(f'  {name} miss: {text} -> {best} {chance.max():.2f}, wanted {wanted}')
        print(f'{name}: {right} of {len(exam)} right')
        return right

    mark('review', REVIEW)
    right = mark('exam', EXAM)

    rest = [network.key.weight, network.key.bias, network.query.weight, network.hidden.weight, network.hidden.bias, network.topic.weight, network.topic.bias]
    parameters = sum(p.numel() for p in network.parameters())
    target = ROOT / 'public/models/ask.bin'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(
        whole.numpy().astype(np.int8).tobytes()
        + np.concatenate([p.detach().numpy().astype('<f4').ravel() for p in rest]).tobytes()
    )
    card = {
        'topics': TOPICS, 'buckets': BUCKETS, 'size': SIZE, 'hidden': HIDDEN, 'longest': LONGEST, 'scale': scale,
        'parameters': parameters, 'questions': questions, 'checked': len(EXAM), 'right': right,
    }
    (ROOT / 'src/lib/ask/card.json').write_text(json.dumps(card, indent=2) + '\n', encoding='utf-8')
    with torch.no_grad():
        logits, weight = network(*pack(['¿Qué has hecho con IA?']))
    print(json.dumps({'parameters': parameters, 'questions': questions, 'KB': target.stat().st_size // 1024}), weight[0].tolist(), torch.softmax(logits[0], 0).topk(3))


if __name__ == '__main__':
    main()
