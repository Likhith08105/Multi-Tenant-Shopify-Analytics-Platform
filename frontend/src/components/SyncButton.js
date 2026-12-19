import React, { useState } from 'react';
import { ArrowPathIcon } from '@heroicons/react/24/outline';
import { syncAPI } from '../services/api';
import { toast } from 'react-toastify';
import { formatDistanceToNow } from 'date-fns';

const SyncButton = ({ storeId, lastSyncAt, onSyncComplete }) => {
  const [syncing, setSyncing] = useState(false);
  const [localSync, setLocalSync] = useState(null);
  const disabled = syncing || !storeId;
  const stamp = localSync || lastSyncAt;

  const handleSync = async () => {
    if (!storeId) return;
    setSyncing(true);
    try {
      const response = await syncAPI.triggerSync(storeId);
      toast.success('Data sync completed successfully!');
      setLocalSync(new Date().toISOString());
      if (onSyncComplete) onSyncComplete(response.data.data);
    } catch (error) {
      console.error('Sync failed:', error);
      toast.error(error.response?.data?.message || 'Data sync failed');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <div className="relative group">
        <button onClick={handleSync} disabled={disabled} className="btn-primary h-10" aria-busy={syncing}>
          <ArrowPathIcon className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
          {syncing ? 'Syncing…' : 'Sync data'}
        </button>
        {!storeId && (
          <div role="tooltip" className="pointer-events-none absolute right-0 top-full z-20 mt-2 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1.5 text-xs text-white opacity-0 shadow-pop transition-opacity group-hover:opacity-100">
            Select a specific store to sync
          </div>
        )}
      </div>
      <span className="hidden text-xs text-slate-500 xl:inline">
        {stamp ? `Synced ${formatDistanceToNow(new Date(stamp), { addSuffix: true })}` : storeId ? 'Never synced' : ''}
      </span>
    </div>
  );
};

export default SyncButton;
