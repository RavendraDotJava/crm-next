'use client';

import React, { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import type {
  Contact,
  Deal,
  Task,
  Activity,
  User,
  SalesChartRow,
  MonthlyPerformanceRow,
  UserPreferences,
  UserPreferencesPatch,
} from './types';
import { PreferencesThemeSync } from '@/components/preferences-theme-sync';
import {
  hasPermission,
  type Resource,
  type CrudAction,
} from './rbac';
import {
  fetchBootstrap,
  patchMeApi,
  patchPreferencesApi,
  changePasswordApi,
  createContactApi,
  updateContactApi,
  deleteContactApi,
  createDealApi,
  updateDealApi,
  deleteDealApi,
  createTaskApi,
  updateTaskApi,
  deleteTaskApi,
  createActivityApi,
  updateActivityApi,
  deleteActivityApi,
} from './api-client';

interface CRMContextType {
  currentUser: User;
  preferences: UserPreferences;
  team: User[];
  contacts: Contact[];
  deals: Deal[];
  tasks: Task[];
  activities: Activity[];
  salesChart: SalesChartRow[];
  monthlyPerformance: MonthlyPerformanceRow[];

  updateProfileName: (name: string) => Promise<void>;
  updatePreferences: (patch: UserPreferencesPatch) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;

  addContact: (contact: Omit<Contact, 'id' | 'createdAt'>) => Promise<void>;
  updateContact: (id: string, contact: Partial<Contact>) => Promise<void>;
  deleteContact: (id: string) => Promise<void>;

  addDeal: (deal: Omit<Deal, 'id' | 'createdAt'>) => Promise<void>;
  updateDeal: (id: string, deal: Partial<Deal>) => Promise<void>;
  deleteDeal: (id: string) => Promise<void>;

  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => Promise<void>;
  updateTask: (id: string, task: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;

  addActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => Promise<void>;
  updateActivity: (
    id: string,
    patch: Partial<Pick<Activity, 'type' | 'title' | 'description'>>
  ) => Promise<void>;
  deleteActivity: (id: string) => Promise<void>;

  can: (resource: Resource, action: CrudAction) => boolean;

  refresh: () => Promise<void>;
}

const CRMContext = createContext<CRMContextType | undefined>(undefined);

export function CRMProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [team, setTeam] = useState<User[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [salesChart, setSalesChart] = useState<SalesChartRow[]>([]);
  const [monthlyPerformance, setMonthlyPerformance] = useState<MonthlyPerformanceRow[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const applyPayload = useCallback((data: Awaited<ReturnType<typeof fetchBootstrap>>) => {
    setCurrentUser(data.currentUser);
    setPreferences(data.preferences);
    setTeam(data.team);
    setContacts(data.contacts);
    setDeals(data.deals);
    setTasks(data.tasks);
    setActivities(data.activities);
    setSalesChart(data.salesChart);
    setMonthlyPerformance(data.monthlyPerformance);
  }, []);

  const refresh = useCallback(async () => {
    const data = await fetchBootstrap();
    applyPayload(data);
  }, [applyPayload]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchBootstrap();
        if (!cancelled) {
          applyPayload(data);
          setHydrated(true);
          setLoadError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setLoadError(e instanceof Error ? e.message : 'Failed to load data');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applyPayload]);

  const addContact = async (contact: Omit<Contact, 'id' | 'createdAt'>) => {
    await createContactApi(contact);
    await refresh();
  };

  const updateContact = async (id: string, contact: Partial<Contact>) => {
    await updateContactApi(id, contact);
    await refresh();
  };

  const deleteContact = async (id: string) => {
    await deleteContactApi(id);
    await refresh();
  };

  const addDeal = async (deal: Omit<Deal, 'id' | 'createdAt'>) => {
    await createDealApi(deal);
    await refresh();
  };

  const updateDeal = async (id: string, deal: Partial<Deal>) => {
    await updateDealApi(id, deal);
    await refresh();
  };

  const deleteDeal = async (id: string) => {
    await deleteDealApi(id);
    await refresh();
  };

  const addTask = async (task: Omit<Task, 'id' | 'createdAt'>) => {
    await createTaskApi(task);
    await refresh();
  };

  const updateTask = async (id: string, task: Partial<Task>) => {
    await updateTaskApi(id, task);
    await refresh();
  };

  const deleteTask = async (id: string) => {
    await deleteTaskApi(id);
    await refresh();
  };

  const addActivity = async (activity: Omit<Activity, 'id' | 'timestamp'>) => {
    await createActivityApi(activity);
    await refresh();
  };

  const updateActivity = async (
    id: string,
    patch: Partial<Pick<Activity, 'type' | 'title' | 'description'>>
  ) => {
    await updateActivityApi(id, patch);
    await refresh();
  };

  const deleteActivity = async (id: string) => {
    await deleteActivityApi(id);
    await refresh();
  };

  const can = (resource: Resource, action: CrudAction) =>
    hasPermission(currentUser!.role, resource, action);

  const updateProfileName = async (name: string) => {
    const user = await patchMeApi(name);
    setCurrentUser(user);
  };

  const updatePreferences = async (patch: UserPreferencesPatch) => {
    const next = await patchPreferencesApi(patch);
    setPreferences(next);
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    await changePasswordApi(currentPassword, newPassword);
  };

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-8 motion-safe:animate-crm-fade-in">
        <div className="max-w-md rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-5 text-center">
          <p className="text-sm font-medium text-destructive">{loadError}</p>
        </div>
        <button
          type="button"
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-md transition-all hover:bg-primary/90 active:scale-[0.98] motion-reduce:active:scale-100"
          onClick={() => window.location.reload()}
        >
          Reload page
        </button>
      </div>
    );
  }

  if (!hydrated || !currentUser || !preferences) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-6">
        <div className="relative size-14">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary to-accent opacity-20 motion-safe:animate-crm-pulse-soft" />
          <div className="relative flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25">
            PC
          </div>
        </div>
        <div className="flex flex-col items-center gap-2">
          <p className="text-sm font-medium text-foreground">Loading workspace</p>
          <p className="text-xs text-muted-foreground">Syncing your CRM data…</p>
        </div>
        <div className="flex h-1 w-40 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-1/3 shrink-0 rounded-full bg-primary motion-safe:animate-crm-progress-slide motion-reduce:animate-none" />
        </div>
      </div>
    );
  }

  return (
    <CRMContext.Provider
      value={{
        currentUser,
        preferences,
        team,
        contacts,
        deals,
        tasks,
        activities,
        salesChart,
        monthlyPerformance,
        updateProfileName,
        updatePreferences,
        changePassword,
        addContact,
        updateContact,
        deleteContact,
        addDeal,
        updateDeal,
        deleteDeal,
        addTask,
        updateTask,
        deleteTask,
        addActivity,
        updateActivity,
        deleteActivity,
        can,
        refresh,
      }}
    >
      <PreferencesThemeSync theme={preferences.theme} />
      {children}
    </CRMContext.Provider>
  );
}

export function useCRM() {
  const context = useContext(CRMContext);
  if (context === undefined) {
    throw new Error('useCRM must be used within a CRMProvider');
  }
  return context;
}
