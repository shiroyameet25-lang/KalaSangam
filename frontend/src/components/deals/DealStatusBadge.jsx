import { Badge } from '../ui/Badge';
import { useLanguage } from '../../hooks/useLanguage';

const STATUS_TONE = {
  pending: 'zari',
  counter_offer: 'terracotta',
  accepted: 'forest',
  deal_confirmed: 'forest',
  rejected: 'neutral',
  expired: 'neutral',
};

export function DealStatusBadge({ status }) {
  const { t } = useLanguage();
  const key = STATUS_TONE[status] ? status : 'pending';
  return <Badge tone={STATUS_TONE[key]}>{t(`deals.status.${key}`)}</Badge>;
}
