import { Check, Download, RotateCcw } from 'lucide-react';
import { Button } from '../ui/Button';
import { useLanguage } from '../../hooks/useLanguage';

export function StudioActions({
  hasImage,
  isExporting,
  onUsePhoto,
  onDownload,
  onStartOver,
}) {
  const { t } = useLanguage();

  return (
    <div className="space-y-2.5 border-t border-[#EFE8DC] pt-4">
      <Button
        type="button"
        variant="primary"
        size="lg"
        leftIcon={Check}
        loading={isExporting}
        disabled={!hasImage}
        onClick={onUsePhoto}
        className="w-full"
      >
        {isExporting ? t('aiStudio.preparingPhoto') : t('aiStudio.useThisPhoto')}
      </Button>

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          leftIcon={Download}
          disabled={!hasImage || isExporting}
          onClick={onDownload}
        >
          {t('common.download')}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          leftIcon={RotateCcw}
          onClick={onStartOver}
        >
          {t('aiStudio.startOver')}
        </Button>
      </div>
    </div>
  );
}
