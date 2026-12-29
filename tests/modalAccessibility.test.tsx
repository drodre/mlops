// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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

describe('modal keyboard accessibility', () => {
  it('focuses the dialog, traps Tab and restores focus on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);
    const libraryButton = screen.getByRole('button', { name: 'Biblioteca', exact: true });
    await user.click(libraryButton);
    const title = (await screen.findAllByRole('button', { name: 'Abrir Arquitectura de modelos de lenguaje', exact: true }))[0];

    // Keep a known trigger focused so the modal can restore it on close.
    libraryButton.focus();
    fireEvent.click(title);
    await screen.findByRole('dialog');
    const closeButton = screen.getByRole('button', { name: 'Cerrar' });
    const saveButton = screen.getByRole('button', { name: 'Guardar' });
    expect(document.activeElement).toBe(closeButton);

    saveButton.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(closeButton);
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(saveButton);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(libraryButton);
  });
});
