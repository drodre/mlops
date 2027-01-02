// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../src/App';
import { examDurationSeconds } from '../src/exam';
import { questionBank } from '../src/data';

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const answerCurrent = async () => {
  const heading = await screen.findByRole('heading', { level: 1 });
  const question = questionBank.find((item) => item.question === heading.textContent);
  expect(question).toBeTruthy();
  const correct = question!.options[question!.correct];
  fireEvent.click(screen.getByRole('button', { name: new RegExp(escapeRegex(correct)) }));
  fireEvent.click(screen.getByRole('button', { name: /Comprobar respuesta/ }));
  fireEvent.click(screen.getByRole('button', { name: /Siguiente pregunta|Ver resultados/ }));
};

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = () => {};
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

describe('exam mode', () => {
  it('starts a timed exam with 10 questions and a countdown', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Practicar', exact: true }));
    fireEvent.click(await screen.findByRole('button', { name: /Modo examen/ }));

    expect(await screen.findByText(/Pregunta 1 de 10/)).toBeTruthy();
    expect(screen.getByText('Examen')).toBeTruthy();
    expect(screen.getByText(/^(10:00|09:5\d)$/)).toBeTruthy();
  });

  it('ends the exam with the accumulated score when time runs out', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Practicar', exact: true }));
    fireEvent.click(await screen.findByRole('button', { name: /Modo examen/ }));
    expect(await screen.findByText(/Pregunta 1 de 10/)).toBeTruthy();

    await act(async () => { await vi.advanceTimersByTimeAsync(examDurationSeconds * 1000 + 1500); });

    expect(await screen.findByText(/EXAMEN COMPLETADO/)).toBeTruthy();
    expect(screen.getByText(/No apto/)).toBeTruthy();
  });

  it('grades a full exam as passed when every answer is right', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Practicar', exact: true }));
    fireEvent.click(await screen.findByRole('button', { name: /Modo examen/ }));
    expect(await screen.findByText(/Pregunta 1 de 10/)).toBeTruthy();

    for (let index = 0; index < 10; index++) {
      await answerCurrent();
    }

    expect(await screen.findByText(/EXAMEN COMPLETADO/)).toBeTruthy();
    expect(screen.getByText(/Apto/)).toBeTruthy();
    expect(screen.getByText(/100%/)).toBeTruthy();
    const cards = JSON.parse(window.localStorage.getItem('nexo-srs-cards') ?? '{}');
    expect(Object.keys(cards)).toHaveLength(10);
  });
});
