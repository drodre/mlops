// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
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

describe('direct link insertion', () => {
  it('adds a link to the library and restores it after a reload', async () => {
    const user = userEvent.setup();
    const firstRender = render(<App />);
    await user.click(screen.getByRole('button', { name: 'Biblioteca', exact: true }));
    await user.click(await screen.findByRole('button', { name: 'Añadir enlace', exact: true }));
    const dialog = await screen.findByRole('dialog', { name: 'Añadir enlace' });

    await user.type(screen.getByLabelText('URL'), 'https://example.com/gpu');
    await user.type(screen.getByLabelText('Título (opcional)'), 'Guía de GPU');
    await user.type(screen.getByLabelText('Descripción (opcional)'), 'Guía práctica de memoria y rendimiento.');
    await user.selectOptions(within(dialog).getByLabelText(/Módulo/), 'inferencia');
    await user.selectOptions(within(dialog).getByLabelText(/Semana/), '5');
    await user.click(within(dialog).getByRole('button', { name: 'Añadir enlace', exact: true }));

    expect(screen.queryByRole('dialog')).toBeNull();
    const stored = JSON.parse(window.localStorage.getItem('nexo-imported-resources') ?? '[]');
    const link = stored.find((resource: { title?: string }) => resource.title === 'Guía de GPU');
    expect(link).toMatchObject({
      title: 'Guía de GPU',
      url: 'https://example.com/gpu',
      placement: { moduleId: 'inferencia', week: 5 },
      imported: true,
    });
    expect(await screen.findByRole('button', { name: 'Abrir Guía de GPU', exact: true })).toBeTruthy();

    firstRender.unmount();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Biblioteca', exact: true }));
    expect(await screen.findByRole('button', { name: 'Abrir Guía de GPU', exact: true })).toBeTruthy();
  });

  it('adds several links at once, one per line', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Biblioteca', exact: true }));
    await user.click(await screen.findByRole('button', { name: 'Añadir enlace', exact: true }));
    const dialog = await screen.findByRole('dialog', { name: 'Añadir enlace' });
    fireEvent.change(screen.getByLabelText('URL'), { target: { value: 'https://example.com/one\nhttps://example.com/two' } });
    await user.click(within(dialog).getByRole('button', { name: 'Añadir enlace', exact: true }));

    const stored = JSON.parse(window.localStorage.getItem('nexo-imported-resources') ?? '[]');
    const links = stored.filter((resource: { source?: string }) => resource.source === 'Enlace insertado');
    expect(links).toHaveLength(2);
    expect(links.map((resource: { url?: string }) => resource.url)).toEqual(['https://example.com/one', 'https://example.com/two']);
  });
});
