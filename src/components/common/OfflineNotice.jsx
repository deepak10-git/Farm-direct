import React from 'react';
import { useNetworkStatus } from '../../contexts/NetworkStatusContext';
import { WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function OfflineNotice() {
  const { isOnline } = useNetworkStatus();
  const { t } = useTranslation();

  if (isOnline) return null;

  return (
    <div className="bg-red-600 text-white text-xs px-4 py-2 font-medium flex items-center justify-center gap-2 shadow-sm animate-fadeIn">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>{t('common.offlineNotice', 'You are currently offline. Showing cached demo marketplace produce.')}</span>
    </div>
  );
}
