import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { buildExportFileName, shareExportFile } from './export-files';

const mockFileCreate = jest.fn();
const mockFileWrite = jest.fn();

jest.mock('expo-file-system', () => ({
  File: jest.fn().mockImplementation((...parts: string[]) => ({
    uri: parts.join('/'),
    create: mockFileCreate,
    write: mockFileWrite,
  })),
  Paths: { cache: 'file:///cache' },
}));

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(),
  shareAsync: jest.fn(),
}));

const MockFile = File as unknown as jest.Mock;
const mockIsAvailableAsync = Sharing.isAvailableAsync as jest.Mock;
const mockShareAsync = Sharing.shareAsync as jest.Mock;

describe('buildExportFileName', () => {
  it('gera o nome do backup JSON com a data local', () => {
    expect(buildExportFileName('backup', new Date(2026, 11, 22))).toBe(
      'liftrank-backup-2026-12-22.json',
    );
  });

  it('gera o nome do histórico CSV com a data local', () => {
    expect(buildExportFileName('csv', new Date(2026, 11, 22))).toBe(
      'liftrank-historico-2026-12-22.csv',
    );
  });

  it('preenche mês e dia com zero à esquerda', () => {
    expect(buildExportFileName('backup', new Date(2026, 0, 5))).toBe(
      'liftrank-backup-2026-01-05.json',
    );
  });
});

describe('shareExportFile', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsAvailableAsync.mockResolvedValue(true);
    mockShareAsync.mockResolvedValue(undefined);
    mockFileWrite.mockResolvedValue(undefined);
  });

  it('grava o backup em arquivo temporário com nome claro e compartilha', async () => {
    const content = '{"version":2}';

    await shareExportFile({
      kind: 'backup',
      content,
      date: new Date(2026, 11, 22),
    });

    expect(MockFile).toHaveBeenCalledWith(Paths.cache, 'liftrank-backup-2026-12-22.json');
    expect(mockFileCreate).toHaveBeenCalledWith({ overwrite: true });
    expect(mockFileWrite).toHaveBeenCalledWith(content);
    expect(mockShareAsync).toHaveBeenCalledWith(
      'file:///cache/liftrank-backup-2026-12-22.json',
      {
        mimeType: 'application/json',
        dialogTitle: 'Exportar backup do LiftRank',
      },
    );
  });

  it('grava o CSV em arquivo temporário com tipo text/csv e compartilha', async () => {
    const content = 'data,exercicio\n2026-12-22,Supino';

    await shareExportFile({
      kind: 'csv',
      content,
      date: new Date(2026, 11, 22),
    });

    expect(MockFile).toHaveBeenCalledWith(Paths.cache, 'liftrank-historico-2026-12-22.csv');
    expect(mockFileCreate).toHaveBeenCalledWith({ overwrite: true });
    expect(mockFileWrite).toHaveBeenCalledWith(content);
    expect(mockShareAsync).toHaveBeenCalledWith(
      'file:///cache/liftrank-historico-2026-12-22.csv',
      {
        mimeType: 'text/csv',
        dialogTitle: 'Exportar histórico do LiftRank',
      },
    );
  });

  it('não cria arquivo nem compartilha quando o compartilhamento não está disponível', async () => {
    mockIsAvailableAsync.mockResolvedValueOnce(false);

    await expect(
      shareExportFile({ kind: 'backup', content: '{}', date: new Date(2026, 11, 22) }),
    ).rejects.toThrow('Compartilhamento não disponível');

    expect(MockFile).not.toHaveBeenCalled();
    expect(mockFileCreate).not.toHaveBeenCalled();
    expect(mockFileWrite).not.toHaveBeenCalled();
    expect(mockShareAsync).not.toHaveBeenCalled();
  });

  it('propaga erro ao gravar o arquivo sem abrir o compartilhamento', async () => {
    mockFileWrite.mockRejectedValueOnce(new Error('sem espaço'));

    await expect(
      shareExportFile({ kind: 'csv', content: 'a,b', date: new Date(2026, 11, 22) }),
    ).rejects.toThrow('sem espaço');

    expect(mockShareAsync).not.toHaveBeenCalled();
  });
});
