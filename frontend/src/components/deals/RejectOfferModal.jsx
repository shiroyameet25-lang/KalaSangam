import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useLanguage } from '../../hooks/useLanguage';

const REASON_KEYS = [
  'lowPrice',
  'qtyUnavailable',
  'timeline',
  'other',
];

export function RejectOfferModal({ open, onClose, onConfirm }) {
  const { t } = useLanguage();
  const [reasonKey, setReasonKey] = useState(REASON_KEYS[0]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('deals.rejectTitle')}
      description={t('deals.rejectDesc')}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          {REASON_KEYS.map((key) => {
            const label = t(`deals.rejectReasons.${key}`);
            return (
              <label
                key={key}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${
                  reasonKey === key
                    ? 'border-[#B8502C] bg-[#FCF4F0] font-semibold text-[#1E1A16]'
                    : 'border-[#E8E0D4] bg-white text-[#52493F]'
                }`}
              >
                <input
                  type="radio"
                  name="reject-reason"
                  checked={reasonKey === key}
                  onChange={() => setReasonKey(key)}
                  className="accent-[#B8502C]"
                />
                <span>{label}</span>
              </label>
            );
          })}
        </div>

        <div className="flex gap-2.5">
          <Button type="button" variant="outline" size="md" onClick={onClose} className="flex-1">
            {t('common.cancel')}
          </Button>
          <Button
            type="button"
            variant="danger"
            size="md"
            className="flex-1 bg-[#B8502C] text-white hover:bg-[#963E1F]"
            onClick={() => {
              onConfirm?.(t(`deals.rejectReasons.${reasonKey}`));
              onClose?.();
            }}
          >
            {t('deals.rejectConfirm')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
