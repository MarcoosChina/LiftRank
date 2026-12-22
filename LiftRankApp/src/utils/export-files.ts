import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export type ExportKind = 'backup' | 'csv';

interface ExportFormat {
  fileNamePrefix: string;
  extension: string;
  mimeType: string;
  dialogTitle: string;
}

const EXPORT_FORMATS: Record<ExportKind, ExportFormat> = {
  backup: {
    fileNamePrefix: 'liftrank-backup',
    extension: 'json',
    mimeType: 'application/json',
    dialogTitle: 'Exportar backup do LiftRank',
  },
  csv: {
    fileNamePrefix: 'liftrank-historico',
    extension: 'csv',
    mimeType: 'text/csv',
    dialogTitle: 'Exportar histórico do LiftRank',
  },
};

/** Data local no formato AAAA-MM-DD, igual ao usado no banco. */
function toDateStamp(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Nome claro do arquivo exportado, com a data local da exportação. */
export function buildExportFileName(kind: ExportKind, date = new Date()): string {
  const format = EXPORT_FORMATS[kind];
  return `${format.fileNamePrefix}-${toDateStamp(date)}.${format.extension}`;
}

export interface ShareExportOptions {
  kind: ExportKind;
  content: string;
  date?: Date;
}

/**
 * Grava a exportação em um arquivo temporário no cache privado do app e abre
 * o seletor de compartilhamento do sistema com nome e tipo corretos.
 * O arquivo permanece no cache (pode ser removido pelo sistema) e é
 * sobrescrito na próxima exportação do mesmo tipo no mesmo dia.
 */
export async function shareExportFile({
  kind,
  content,
  date = new Date(),
}: ShareExportOptions): Promise<void> {
  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error('Compartilhamento não disponível neste aparelho.');
  }

  const format = EXPORT_FORMATS[kind];
  const fileName = buildExportFileName(kind, date);
  const file = new File(Paths.cache, fileName);
  file.create({ overwrite: true });
  await file.write(content);
  await Sharing.shareAsync(file.uri, {
    mimeType: format.mimeType,
    dialogTitle: format.dialogTitle,
  });
}
