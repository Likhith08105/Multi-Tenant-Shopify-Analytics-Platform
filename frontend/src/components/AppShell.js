import React, { Fragment, useState, createContext, useContext } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Dialog, Menu, Transition } from '@headlessui/react';
import {
  Bars3Icon, XMarkIcon, ChartBarSquareIcon, BuildingStorefrontIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';

const nav = [
  { name: 'Analytics Overview', short: 'Overview', to: '/dashboard', icon: ChartBarSquareIcon },
  { name: 'Store Connections', short: 'Stores', to: '/profile', icon: BuildingStorefrontIcon },
];

const WorkspaceContext = createContext({ activeStore: null, setActiveStore: () => {} });
export const useWorkspace = () => useContext(WorkspaceContext);

export const Logo = ({ dark = false }) => (
  <div className="flex items-center gap-2.5">
    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-700 shadow-sm">
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 17l5-6 4 3 8-9" /><path d="M14 5h6v6" />
      </svg>
    </div>
    <span className={`text-[15px] font-semibold tracking-tight ${dark ? 'text-white' : 'text-slate-900'}`}>
      Shopify Insights
    </span>
  </div>
);

const initials = (email = '') => (email.split('@')[0] || '?').slice(0, 2).toUpperCase();

const SidebarContent = ({ onNavigate, user, activeStore }) => (
  <div className="flex h-full flex-col bg-ink-900 px-3 py-4">
    <div className="px-2 pb-6 pt-1"><Logo dark /></div>
    <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Workspace</p>
    <nav className="space-y-1" aria-label="Primary">
      {nav.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
              isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <item.icon className={`h-5 w-5 ${isActive ? 'text-primary-300' : 'text-slate-500 group-hover:text-slate-300'}`} aria-hidden="true" />
              {item.name}
            </>
          )}
        </NavLink>
      ))}
    </nav>
    <div className="mt-auto rounded-xl border border-white/10 bg-white/5 p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Active store</p>
      <p className="mt-1 truncate text-sm font-medium text-white">{activeStore?.name || 'All stores'}</p>
      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
        <span className={`h-1.5 w-1.5 rounded-full ${activeStore?.status === 'inactive' ? 'bg-slate-500' : 'bg-emerald-400'}`} />
        {activeStore ? (activeStore.status === 'inactive' ? 'Inactive' : 'Connected') : 'Combined view'}
      </p>
      <p className="mt-2 truncate border-t border-white/10 pt-2 text-xs text-slate-500">{user?.email}</p>
    </div>
  </div>
);

const AppShell = () => {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [activeStore, setActiveStore] = useState(null);
  const { pathname } = useLocation();
  const current = nav.find((n) => pathname.startsWith(n.to)) || nav[0];

  return (
    <div className="relative min-h-screen bg-stone-100">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 lg:left-64" style={{
        backgroundImage: [
          'radial-gradient(60% 50% at 90% 0%, rgba(16,140,96,0.32), transparent 70%)',
          'radial-gradient(50% 45% at 0% 100%, rgba(196,164,108,0.34), transparent 70%)',
          'linear-gradient(rgba(20,60,45,0.07) 1px, transparent 1px)',
          'linear-gradient(90deg, rgba(20,60,45,0.07) 1px, transparent 1px)',
          'linear-gradient(160deg, #e3ede6 0%, #ece9df 55%, #efe6d3 100%)',
        ].join(','),
        backgroundSize: 'auto, auto, 44px 44px, 44px 44px, auto',
      }} />
      {/* Mobile drawer */}
      <Transition.Root show={open} as={Fragment}>
        <Dialog as="div" className="relative z-40 lg:hidden" onClose={setOpen}>
          <Transition.Child as={Fragment} enter="transition-opacity duration-200" enterFrom="opacity-0" enterTo="opacity-100" leave="transition-opacity duration-150" leaveFrom="opacity-100" leaveTo="opacity-0">
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" />
          </Transition.Child>
          <Transition.Child as={Fragment} enter="transition duration-200" enterFrom="-translate-x-full" enterTo="translate-x-0" leave="transition duration-150" leaveFrom="translate-x-0" leaveTo="-translate-x-full">
            <Dialog.Panel className="fixed inset-y-0 left-0 w-64 shadow-pop">
              <button onClick={() => setOpen(false)} className="absolute right-3 top-4 rounded-md p-1 text-slate-400 hover:text-white" aria-label="Close navigation">
                <XMarkIcon className="h-5 w-5" />
              </button>
              <SidebarContent onNavigate={() => setOpen(false)} user={user} activeStore={activeStore} />
            </Dialog.Panel>
          </Transition.Child>
        </Dialog>
      </Transition.Root>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <SidebarContent user={user} activeStore={activeStore} />
      </aside>

      <div className="relative lg:pl-64">
        {/* Command bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-stone-200/80 bg-white/60 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <button onClick={() => setOpen(true)} className="-ml-1 rounded-md p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Open navigation">
            <Bars3Icon className="h-5 w-5" />
          </button>
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <span className="hidden text-slate-400 sm:inline">Workspace</span>
            <span className="hidden text-slate-300 sm:inline">/</span>
            <h1 className="truncate font-semibold text-slate-900">{current.name}</h1>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Menu as="div" className="relative">
              <Menu.Button className="flex items-center rounded-full ring-offset-2 transition hover:opacity-90" aria-label="Account menu">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-700 text-xs font-semibold text-white">{initials(user?.email)}</span>
              </Menu.Button>
              <Transition as={Fragment} enter="transition duration-100" enterFrom="opacity-0 scale-95" enterTo="opacity-100 scale-100" leave="transition duration-75" leaveFrom="opacity-100" leaveTo="opacity-0 scale-95">
                <Menu.Items className="absolute right-0 mt-2 w-52 origin-top-right rounded-xl border border-slate-200 bg-white p-1.5 shadow-pop focus:outline-none">
                  <Menu.Item>
                    {({ active }) => (
                      <NavLink to="/profile" className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 ${active ? 'bg-slate-100' : ''}`}>
                        <BuildingStorefrontIcon className="h-4 w-4" /> Store connections
                      </NavLink>
                    )}
                  </Menu.Item>
                  <Menu.Item>
                    {({ active }) => (
                      <button onClick={logout} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 ${active ? 'bg-red-50' : ''}`}>
                        <ArrowRightOnRectangleIcon className="h-4 w-4" /> Sign out
                      </button>
                    )}
                  </Menu.Item>
                </Menu.Items>
              </Transition>
            </Menu>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <WorkspaceContext.Provider value={{ activeStore, setActiveStore }}>
            <Outlet />
          </WorkspaceContext.Provider>
        </main>

        {/* Mobile bottom spacing for tab bar */}
        <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-2 border-t border-slate-200 bg-white/90 backdrop-blur lg:hidden" aria-label="Mobile">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive ? 'text-primary-600' : 'text-slate-500'}`}>
              <item.icon className="h-5 w-5" aria-hidden="true" />
              {item.short}
            </NavLink>
          ))}
        </nav>
        <div className="h-14 lg:hidden" />
      </div>
    </div>
  );
};

export default AppShell;
