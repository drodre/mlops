// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';
import { buildBackup, parseBackup } from '../src/backup';
import { makeResource } from './helpers';

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = () => {};
  URL.createObjectURL = vi.fn(() => 'blob:backup');
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('progress backup export and import', () => {
  it('exports a backup with current progress and downloads it', async () => {
    const user = userEvent.setup();
    const generated = makeResource({ id: 'gen-1', title: 'Guía guardada', source: 'Generado con Nexo', imported: true });
    window.localStorage.setItem('nexo-completed-lessons', JSON.stringify(['base-1']));
    window.localStorage.setItem('nexo-imported-resources', JSON.stringify([generated]));
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Mi progreso', exact: true }));
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await user.click(await screen.findByRole('button', { name: 'Exportar progreso', exact: true }));

    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    const blob = (URL.createObjectURL as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0] as Blob;
    const exported = parseBackup(await blob.text());
    expect(exported?.completed).toEqual(['base-1']);
    expect(exported?.saved).toEqual(['base-3']);
    expect(exported?.resources.map((resource) => resource.id)).toEqual(['gen-1']);
    expect(clickSpy).toHaveBeenCalled();
  });

  it('exports seeded srs review cards in the backup', async () => {
    const user = userEvent.setup();
    const cards = { 'q-1': { box: 2, due: 1_700_000_000_000 }, 'q-2': { box: 4, due: 1_800_000_000_000 } };
    window.localStorage.setItem('nexo-srs-cards', JSON.stringify(cards));
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Mi progreso', exact: true }));
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await user.click(await screen.findByRole('button', { name: 'Exportar progreso', exact: true }));

    const blob = (URL.createObjectURL as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0] as Blob;
    const exported = parseBackup(await blob.text());
    expect(exported?.srsCards).toEqual(cards);
  });

  it('imports a backup file and merges it into current progress', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('nexo-completed-lessons', JSON.stringify(['base-1']));
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Mi progreso', exact: true }));
    const backup = buildBackup(
      ['base-2'],
      [],
      [makeResource({ id: 'bk-1', title: 'Recurso del backup', imported: true })],
      {},
      '2025-01-01T00:00:00.000Z',
    );
    const file = new File([JSON.stringify(backup)], 'nexo-backup.json', { type: 'application/json' });
    fireEvent.change(await screen.findByLabelText('Seleccionar archivo de backup'), { target: { files: [file] } });

    expect(await screen.findByText(/Backup importado/i)).toBeTruthy();
    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem('nexo-completed-lessons') ?? '[]')).toEqual(['base-1', 'base-2']);
    });
    const stored = JSON.parse(window.localStorage.getItem('nexo-imported-resources') ?? '[]');
    expect(stored.map((resource: { id: string }) => resource.id)).toEqual(['bk-1']);
  });

  it('imports srs cards merging them with the stored ones', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('nexo-srs-cards', JSON.stringify({
      'q-current-only': { box: 1, due: 100 },
      'q-shared': { box: 1, due: 100 },
    }));
    const backup = buildBackup([], [], [], {
      'q-shared': { box: 3, due: 500 },
      'q-backup-only': { box: 2, due: 200 },
    }, '2025-01-01T00:00:00.000Z');
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Mi progreso', exact: true }));
    const file = new File([JSON.stringify(backup)], 'nexo-backup.json', { type: 'application/json' });
    fireEvent.change(await screen.findByLabelText('Seleccionar archivo de backup'), { target: { files: [file] } });

    expect(await screen.findByText(/3 tarjetas de repaso/i)).toBeTruthy();
    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem('nexo-srs-cards') ?? '{}')).toEqual({
        'q-current-only': { box: 1, due: 100 },
        'q-shared': { box: 3, due: 500 },
        'q-backup-only': { box: 2, due: 200 },
      });
    });
  });

  it('rejects an invalid backup file and keeps stored data unchanged', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('nexo-completed-lessons', JSON.stringify(['base-1']));
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Mi progreso', exact: true }));
    const file = new File(['{invalid json'], 'corrupto.json', { type: 'application/json' });
    fireEvent.change(await screen.findByLabelText('Seleccionar archivo de backup'), { target: { files: [file] } });

    expect(await screen.findByText(/no es un backup válido/i)).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem('nexo-completed-lessons') ?? '[]')).toEqual(['base-1']);
    expect(window.localStorage.getItem('nexo-imported-resources')).toBeNull();
  });
});
