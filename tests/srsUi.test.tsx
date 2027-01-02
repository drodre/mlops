// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';
import { questionBank } from '../src/data';

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = () => {};
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('srs review flow', () => {
  it('records a card with box 1 when a question is answered wrong', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Practicar', exact: true }));
    await user.click(await screen.findByRole('button', { name: /Comenzar test/ }));

    const first = questionBank[0];
    const wrongIndex = (first.correct + 1) % first.options.length;
    await user.click(await screen.findByRole('button', { name: new RegExp(first.options[wrongIndex]) }));
    await user.click(screen.getByRole('button', { name: /Comprobar respuesta/ }));

    const cards = JSON.parse(window.localStorage.getItem('nexo-srs-cards') ?? '{}');
    expect(cards[first.id]).toMatchObject({ box: 1 });
    expect(cards[first.id].due).toBeGreaterThan(Date.now());
  });

  it('records a card one box up when a question is answered right', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Practicar', exact: true }));
    await user.click(await screen.findByRole('button', { name: /Comenzar test/ }));

    const first = questionBank[0];
    await user.click(await screen.findByRole('button', { name: new RegExp(first.options[first.correct]) }));
    await user.click(screen.getByRole('button', { name: /Comprobar respuesta/ }));

    const cards = JSON.parse(window.localStorage.getItem('nexo-srs-cards') ?? '{}');
    expect(cards[first.id]).toMatchObject({ box: 1 });
  });

  it('starts a review session with the due question first', async () => {
    const user = userEvent.setup();
    const dueQuestion = questionBank[1];
    window.localStorage.setItem('nexo-srs-cards', JSON.stringify({ [dueQuestion.id]: { box: 1, due: Date.now() - 60_000 } }));
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Practicar', exact: true }));
    await user.click(await screen.findByRole('button', { name: /Repaso inteligente/ }));

    expect(await screen.findByText(dueQuestion.question)).toBeTruthy();
    expect(screen.getByText('Repaso')).toBeTruthy();
  });
});

describe('srs reset', () => {
  it('clears review cards when progress is reset', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('nexo-srs-cards', JSON.stringify({ q1: { box: 3, due: Date.now() - 1000 } }));
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Mi progreso', exact: true }));
    await user.click(await screen.findByRole('button', { name: 'Reiniciar progreso', exact: true }));
    await user.click(await screen.findByRole('button', { name: /Sí, reiniciar a 0%/ }));

    await user.click(screen.getByRole('button', { name: 'Practicar', exact: true }));
    expect(JSON.parse(window.localStorage.getItem('nexo-srs-cards') ?? 'null') ?? {}).toEqual({});
    expect(await screen.findByText(/0 preguntas listas|Las preguntas que falles/i)).toBeTruthy();
  });
});
