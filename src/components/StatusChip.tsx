import { statusColor, statusLabel } from '@/data/status';
import type { ItemStatus } from '@/data/types';

import { Chip } from './Chip';

/** Chip in the status colour with the spec wording ("Probably running low", …). */
export function StatusChip({ status }: { status: ItemStatus }) {
  return <Chip label={statusLabel[status]} dotColor={statusColor[status]} />;
}
