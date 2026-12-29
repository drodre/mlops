// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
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

describe('resource card keyboard accessibility', () => {
  it('opens with Enter, restores focus and keeps saving separate', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Biblioteca', exact: true }));
    const openButton = await screen.findByRole('button', { name: 'Abrir Arquitectura de modelos de lenguaje', exact: true });

    openButton.focus();
    await user.keyboard('{Enter}');
    expect(await screen.findByRole('dialog')).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(openButton);

    const saveButton = screen.getByRole('button', { name: 'Guardar Arquitectura de modelos de lenguaje', exact: true });
    saveButton.focus();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(JSON.parse(window.localStorage.getItem('nexo-saved-resources') ?? '[]')).toContain('base-1');
    expect(document.activeElement).toBe(saveButton);
  });
});
