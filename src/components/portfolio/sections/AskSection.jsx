import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

import { card, loadNetwork } from '../../../lib/ask/network';
import { filmStore } from '../../../lib/film/store';
import { SmartLink } from '../../ui/SmartLink';
import { Weighted } from '../../ui/Weighted';

const MODEL = 'models/ask.bin';
const SHOWN = 9;
// Below this the network is guessing, and the page says so instead.
const SURE = 0.45;

let network = null;
const getNetwork = () => {
  network = network || loadNetwork(MODEL).catch((error) => {
    network = null;
    throw error;
  });
  return network;
};

const percent = (value, language) => new Intl.NumberFormat(language, { style: 'percent' }).format(value);

// A long question shows its heaviest words, in the order they were written.
function heaviest(words) {
  if (words.length <= SHOWN) return words;
  const limit = words.map((item) => item.weight).sort((a, b) => b - a)[SHOWN - 1];
  return words.filter((item) => item.weight >= limit).slice(0, SHOWN);
}

function answerTo(read, question) {
  const result = read(question);
  if (!result) return null;
  const sure = result.topics[0].chance >= SURE;
  const topics = sure ? result.topics.slice(0, 3) : [result.topics.find((topic) => topic.id === 'fuera'), ...result.topics.filter((topic) => topic.id !== 'fuera').slice(0, 2)];
  return { question, words: heaviest(result.words), topics };
}

export function AskSection({ locale }) {
  const { ask, language, labels } = locale;
  const sectionRef = useRef(null);
  const fieldRef = useRef(null);
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [round, setRound] = useState(0);
  const [asked, setAsked] = useState(false);

  const run = useCallback(async (question, byVisitor) => {
    try {
      const read = await getNetwork();
      const next = answerTo(read, question);
      if (!next) return;
      setStatus('ready');
      setResult(next);
      setRound((value) => value + 1);
      filmStore.pulse = performance.now();
      if (byVisitor) setAsked(true);
    } catch {
      setStatus('failed');
    }
  }, []);

  // The network is fetched when the visitor gets near, and starts by answering
  // one question on its own. A new language starts again.
  useEffect(() => {
    setAsked(false);
    if (!('IntersectionObserver' in window)) {
      run(ask.first, false);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        run(ask.first, false);
      },
      { rootMargin: '60% 0px' }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [ask, run]);

  const submit = (event) => {
    event.preventDefault();
    const question = fieldRef.current.value.trim();
    if (question) run(question, true);
    else fieldRef.current.focus();
  };

  const tryOut = (question) => {
    fieldRef.current.value = question;
    run(question, true);
  };

  const [best, ...others] = result?.topics || [];
  const most = Math.max(...(result?.words || []).map((item) => item.weight), 0.001);

  return (
    <div id="ask" ref={sectionRef} className="shell ask" role="group" aria-labelledby="ask-title">
      <div className="ask-head" data-quiet="0">
        <h3 id="ask-title">
          <Weighted text={ask.title} />
        </h3>
        <p>{ask.desc}</p>
      </div>

      <div className="ask-panel">
        <form className="ask-form" onSubmit={submit}>
          <label htmlFor="ask-field" className="sr-only">
            {ask.label}
          </label>
          <input id="ask-field" ref={fieldRef} type="text" maxLength={140} placeholder={ask.placeholder} autoComplete="off" enterKeyHint="send" />
          <button type="submit" className="button">
            {ask.send}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </form>
        <div className="ask-try">
          <span>{ask.try}</span>
          {ask.suggestions.map((question) => (
            <button key={question} type="button" onClick={() => tryOut(question)}>
              {question}
            </button>
          ))}
        </div>

        {result ? (
          <ol key={`words-${round}`} className="ask-words" aria-label={`${ask.wordsLabel}: ${result.question}`}>
            {result.words.map((item, index) => (
              <li key={`${item.word}-${index}`} style={{ '--share': (item.weight / most).toFixed(3), '--turn': index }}>
                <span>{item.word}</span>
                <small>{percent(item.weight, language)}</small>
              </li>
            ))}
          </ol>
        ) : null}

        <div className="ask-answer" aria-live={asked ? 'polite' : 'off'}>
          {best ? (
            <>
              <h4>
                {ask.topics[best.id].name} <small>{percent(best.chance, language)}</small>
              </h4>
              <p>{ask.topics[best.id].text}</p>
              <p className="links">
                {ask.topics[best.id].links.map(([label, href]) => (
                  <SmartLink key={label} href={href} newTab={labels.opensNew}>
                    {label}
                  </SmartLink>
                ))}
              </p>
              <div className="ask-others">
                <span>{ask.alsoLabel}</span>
                {others.map((topic) => (
                  <button key={topic.id} type="button" onClick={() => setResult({ ...result, topics: [topic, best, ...others.filter((other) => other !== topic)] })}>
                    {ask.topics[topic.id].name} <small>{percent(topic.chance, language)}</small>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p className="ask-wait">{status === 'failed' ? ask.failed : ask.loading}</p>
          )}
        </div>
        <p className="note">
          {ask.note
            .replace('{parameters}', new Intl.NumberFormat(language).format(card.parameters))
            .replace('{checked}', card.checked)
            .replace('{right}', card.right)}
        </p>
      </div>
    </div>
  );
}
