// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = () => {};
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

async function openBaseLesson(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Biblioteca', exact: true }));
  const title = (await screen.findAllByRole('button', { name: 'Abrir Arquitectura de modelos de lenguaje', exact: true }))[0];
  await user.click(title);
  await user.click(screen.getByRole('button', { name: 'Marcar completado' }));
}

describe('App learning flows', () => {
  it('completes a lesson, persists it and restores it after a reload', async () => {
    const user = userEvent.setup();
    const firstRender = render(<App />);
    expect(screen.getByText('0 lecciones completadas')).toBeTruthy();

    await openBaseLesson(user);
    expect(JSON.parse(window.localStorage.getItem('nexo-completed-lessons') ?? '[]')).toEqual(['base-1']);

    firstRender.unmount();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Biblioteca', exact: true }));
    const title = (await screen.findAllByRole('button', { name: 'Abrir Arquitectura de modelos de lenguaje', exact: true }))[0];
    await user.click(title);
    expect(screen.getByRole('button', { name: 'Completado' })).toBeTruthy();
  });

  it('resets progress without deleting saved resources', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openBaseLesson(user);
    await user.click(screen.getByRole('button', { name: 'Cerrar' }));
    await user.click(screen.getByRole('button', { name: 'Mi progreso', exact: true }));
    await user.click(await screen.findByRole('button', { name: 'Reiniciar progreso' }));
    await user.click(screen.getByRole('button', { name: 'Sí, reiniciar a 0%' }));

    expect(JSON.parse(window.localStorage.getItem('nexo-completed-lessons') ?? '[]')).toEqual([]);
    expect(JSON.parse(window.localStorage.getItem('nexo-saved-resources') ?? '[]')).toEqual(['base-3']);
    await user.click(screen.getByRole('button', { name: 'Panel', exact: true }));
    expect(screen.getByText('0 lecciones completadas')).toBeTruthy();
  });

  it('saves generated content in the library and restores it after a reload', async () => {
    const user = userEvent.setup();
    const firstRender = render(<App />);
    await user.click(screen.getByRole('button', { name: 'Generar contenido', exact: true }));
    await screen.findByLabelText('Tema o competencia');
    const generateButtons = screen.getAllByRole('button', { name: 'Generar contenido', exact: true });
    await user.click(generateButtons[generateButtons.length - 1]);
    await waitFor(() => expect(screen.getByText('Guardar en mi ruta')).toBeTruthy(), { timeout: 2000 });
    await user.click(screen.getByRole('button', { name: 'Guardar en mi ruta' }));

    const stored = JSON.parse(window.localStorage.getItem('nexo-imported-resources') ?? '[]');
    expect(stored.some((resource: { source?: string }) => resource.source === 'Generado con Nexo')).toBe(true);

    firstRender.unmount();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Biblioteca', exact: true }));
    expect((await screen.findAllByText('GPU, memoria y rendimiento')).length).toBeGreaterThan(0);
    expect(await screen.findByText('Generado con Nexo')).toBeTruthy();
  });
});
