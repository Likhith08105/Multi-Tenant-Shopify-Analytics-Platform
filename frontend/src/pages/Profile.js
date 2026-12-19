import React, { useState, useEffect, useCallback, Fragment } from 'react';
import { Dialog, Transition, Disclosure } from '@headlessui/react';
import {
  PlusIcon, PencilSquareIcon, TrashIcon, BuildingStorefrontIcon, ExclamationTriangleIcon,
  ChevronRightIcon, KeyIcon, XMarkIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import { storeAPI } from '../services/api';
import { toast } from 'react-toastify';
import { formatDistanceToNow, format } from 'date-fns';

const emptyForm = { storeName: '', shopifyDomain: '', accessToken: '', status: 'active' };

const StatusBadge = ({ status }) => {
  const active = status === 'active';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${active ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-slate-100 text-slate-600 ring-slate-200'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
      {active ? 'Active' : 'Inactive'}
    </span>
  );
};

const lastSync = (s) => (s ? formatDistanceToNow(new Date(s), { addSuffix: true }) : 'Never');

const ModalShell = ({ open, onClose, title, description, children }) => (
  <Transition.Root show={open} as={Fragment}>
    <Dialog as="div" className="relative z-40" onClose={onClose}>
      <Transition.Child as={Fragment} enter="duration-200 ease-out" enterFrom="opacity-0" enterTo="opacity-100" leave="duration-150 ease-in" leaveFrom="opacity-100" leaveTo="opacity-0">
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" />
      </Transition.Child>
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-end justify-center p-4 sm:items-center">
          <Transition.Child as={Fragment} enter="duration-200 ease-out" enterFrom="opacity-0 translate-y-4 sm:scale-95" enterTo="opacity-100 translate-y-0 sm:scale-100" leave="duration-150 ease-in" leaveFrom="opacity-100" leaveTo="opacity-0 sm:scale-95">
            <Dialog.Panel className="relative w-full max-w-lg transform rounded-2xl bg-white shadow-pop transition-all">
              <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
                <div>
                  <Dialog.Title className="text-base font-semibold text-slate-900">{title}</Dialog.Title>
                  {description && <Dialog.Description className="mt-0.5 text-sm text-slate-500">{description}</Dialog.Description>}
                </div>
                <button onClick={onClose} className="-mr-1 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Close">
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
              {children}
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </div>
    </Dialog>
  </Transition.Root>
);

const Profile = () => {
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStoreId, setEditingStoreId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const response = await storeAPI.getStores();
      setStores(response.data.stores || []);
    } catch (error) {
      toast.error(error.response?.status === 429 ? 'Too many requests. Please wait a moment and refresh.' : 'Failed to load stores', { toastId: 'stores-load-error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  const openAddModal = () => { setEditingStoreId(null); setFormData(emptyForm); setIsModalOpen(true); };
  const openEditModal = (store) => {
    setEditingStoreId(store.id);
    setFormData({
      storeName: store.storeName || '',
      shopifyDomain: store.shopifyDomain || '',
      accessToken: '', // never populate token when editing
      status: store.status || 'active',
    });
    setIsModalOpen(true);
  };
  const closeModal = () => { if (!submitting) setIsModalOpen(false); };

  const handleChange = (e) => setFormData((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { ...formData };
      if (editingStoreId && !payload.accessToken) delete payload.accessToken;
      if (editingStoreId) {
        await storeAPI.updateStore(editingStoreId, payload);
        toast.success('Store updated successfully');
      } else {
        await storeAPI.createStore(payload);
        toast.success('Store added successfully');
      }
      setIsModalOpen(false);
      setEditingStoreId(null);
      fetchStores();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await storeAPI.deleteStore(deleteTarget.id);
      toast.success('Store deleted successfully');
      setDeleteTarget(null);
      fetchStores();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete store');
    } finally {
      setDeleting(false);
    }
  };

  const activeCount = stores.filter((s) => s.status === 'active').length;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Tenant summary */}
      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-700 text-lg font-semibold uppercase text-white shadow-sm">
            {(user?.email || '?').slice(0, 2)}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">Tenant account</h2>
            <p className="truncate text-sm text-slate-500">{user?.email}</p>
          </div>
          <dl className="grid w-full grid-cols-3 gap-4 border-t border-slate-100 pt-4 sm:w-auto sm:border-0 sm:pt-0">
            {[
              ['Stores', stores.length],
              ['Active', activeCount],
              ['Member since', user?.createdAt ? format(new Date(user.createdAt), 'MMM yyyy') : '—'],
            ].map(([k, v]) => (
              <div key={k} className="sm:text-right">
                <dt className="text-xs text-slate-500">{k}</dt>
                <dd className="text-lg font-semibold text-slate-900 tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <div>
            <label htmlFor="acct-email" className="label">Email</label>
            <input id="acct-email" type="email" value={user?.email || ''} disabled className="input" />
            <p className="mt-1.5 text-xs text-slate-500">Email cannot be changed.</p>
          </div>
          {user?.shopifyStoreName && (
            <div>
              <label htmlFor="acct-store" className="label">Primary store</label>
              <input id="acct-store" value={user.shopifyStoreName} disabled className="input" />
            </div>
          )}
        </div>
      </section>

      {/* Stores */}
      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Connected stores</h2>
            <p className="mt-0.5 text-xs text-slate-500">Manage the Shopify stores synced to this workspace.</p>
          </div>
          <button onClick={openAddModal} className="btn-primary"><PlusIcon className="h-4 w-4" /> Add store</button>
        </div>

        {loading && stores.length === 0 ? (
          <div className="space-y-3 p-5">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-14 w-full" />)}</div>
        ) : stores.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 ring-1 ring-primary-100">
              <BuildingStorefrontIcon className="h-6 w-6 text-primary-600" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-900">No stores connected</h3>
            <p className="mt-1 text-sm text-slate-500">Add your first Shopify store to begin syncing data.</p>
            <button onClick={openAddModal} className="btn-primary mt-5"><PlusIcon className="h-4 w-4" /> Add store</button>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50/60">
                  <tr><th className="th">Store</th><th className="th">Status</th><th className="th">Last sync</th><th className="th text-right">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stores.map((s) => (
                    <tr key={s.id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500"><BuildingStorefrontIcon className="h-5 w-5" /></span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-900">{s.storeName}</p>
                            <p className="truncate font-mono text-xs text-slate-500">{s.shopifyDomain}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5"><StatusBadge status={s.status} /></td>
                      <td className="px-5 py-3.5 text-sm text-slate-600" title={s.lastSyncAt ? new Date(s.lastSyncAt).toLocaleString() : ''}>{lastSync(s.lastSyncAt)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => openEditModal(s)} className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800" aria-label={`Edit ${s.storeName}`}><PencilSquareIcon className="h-4 w-4" /></button>
                          <button onClick={() => setDeleteTarget(s)} className="rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${s.storeName}`}><TrashIcon className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile cards */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {stores.map((s) => (
                <li key={s.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{s.storeName}</p>
                      <p className="truncate font-mono text-xs text-slate-500">{s.shopifyDomain}</p>
                    </div>
                    <StatusBadge status={s.status} />
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs text-slate-500">Synced {lastSync(s.lastSyncAt).toLowerCase()}</span>
                    <div className="flex gap-2">
                      <button onClick={() => openEditModal(s)} className="btn-secondary px-2.5 py-1.5 text-xs">Edit</button>
                      <button onClick={() => setDeleteTarget(s)} className="btn-secondary px-2.5 py-1.5 text-xs text-red-600">Delete</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {/* Setup guide */}
      <Disclosure as="section" defaultOpen className="card overflow-hidden">
        {({ open }) => (
          <>
            <Disclosure.Button className="flex w-full items-center gap-3 px-5 py-4 text-left">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 ring-1 ring-amber-100"><KeyIcon className="h-5 w-5" /></span>
              <span className="flex-1">
                <span className="block text-sm font-semibold text-slate-900">How to get your Shopify access token</span>
                <span className="block text-xs text-slate-500">Five steps · about two minutes</span>
              </span>
              <ChevronRightIcon className={`h-4 w-4 text-slate-400 transition ${open ? 'rotate-90' : ''}`} />
            </Disclosure.Button>
            <Disclosure.Panel className="border-t border-slate-100 px-5 py-4">
              <ol className="space-y-3">
                {[
                  'Open your Shopify admin and go to Settings → Apps and sales channels → Develop apps.',
                  'Create a custom app (or open an existing one).',
                  <>Under <em>Configuration</em>, enable the Admin API scopes <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs">read_products</code>, <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs">read_customers</code> and <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs">read_orders</code>.</>,
                  'Install the app and copy the Admin API access token — Shopify shows it only once.',
                  'Paste it into the Access Token field when adding or editing a store.',
                ].map((step, i) => (
                  <li key={i} className="flex gap-3 text-sm text-slate-600">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-50 text-xs font-semibold text-primary-700 ring-1 ring-primary-100">{i + 1}</span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </Disclosure.Panel>
          </>
        )}
      </Disclosure>

      {/* Add / Edit modal */}
      <ModalShell open={isModalOpen} onClose={closeModal} title={editingStoreId ? 'Edit store' : 'Add a store'}
        description={editingStoreId ? 'Update connection details for this store.' : 'Connect a Shopify store using an Admin API token.'}>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 px-6 py-5">
            <div>
              <label htmlFor="storeName" className="label">Store name (ID)</label>
              <input id="storeName" type="text" name="storeName" required value={formData.storeName} onChange={handleChange} placeholder="your-store-name" className="input" />
            </div>
            <div>
              <label htmlFor="shopifyDomain" className="label">Shopify domain</label>
              <input id="shopifyDomain" type="url" name="shopifyDomain" value={formData.shopifyDomain} onChange={handleChange} placeholder="https://your-store-name.myshopify.com" className="input" />
            </div>
            <div>
              <label htmlFor="accessToken" className="label">Access token</label>
              <input id="accessToken" type="password" name="accessToken" autoComplete="off" required={!editingStoreId} value={formData.accessToken} onChange={handleChange} placeholder={editingStoreId ? '•••••••• (unchanged)' : 'shpat_…'} className="input font-mono" />
              {editingStoreId && <p className="mt-1.5 text-xs text-slate-500">Leave blank to keep the existing token.</p>}
            </div>
            <div>
              <label htmlFor="status" className="label">Status</label>
              <select id="status" name="status" value={formData.status} onChange={handleChange} className="input">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex flex-col-reverse gap-2 rounded-b-2xl border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Saving…' : editingStoreId ? 'Save changes' : 'Add store'}</button>
          </div>
        </form>
      </ModalShell>

      {/* Delete confirmation */}
      <Transition.Root show={!!deleteTarget} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => !deleting && setDeleteTarget(null)}>
          <Transition.Child as={Fragment} enter="duration-200" enterFrom="opacity-0" enterTo="opacity-100" leave="duration-150" leaveFrom="opacity-100" leaveTo="opacity-0">
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" />
          </Transition.Child>
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Dialog.Panel className="w-full max-w-md rounded-2xl bg-white p-6 shadow-pop">
              <div className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600 ring-1 ring-red-100"><ExclamationTriangleIcon className="h-5 w-5" /></span>
                <div>
                  <Dialog.Title className="text-base font-semibold text-slate-900">Delete {deleteTarget?.storeName}?</Dialog.Title>
                  <Dialog.Description className="mt-1.5 text-sm text-slate-500">
                    This removes the store connection from your workspace. This action cannot be undone.
                  </Dialog.Description>
                </div>
              </div>
              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button onClick={() => setDeleteTarget(null)} disabled={deleting} className="btn-secondary">Cancel</button>
                <button onClick={confirmDelete} disabled={deleting} className="btn-danger">{deleting ? 'Deleting…' : 'Delete store'}</button>
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      </Transition.Root>
    </div>
  );
};

export default Profile;
