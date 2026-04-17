'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { Contact, Deal, Task, Activity, User } from './types';
import { MOCK_DATA } from './mock-data';

interface CRMContextType {
  currentUser: User;
  contacts: Contact[];
  deals: Deal[];
  tasks: Task[];
  activities: Activity[];
  
  // Contact methods
  addContact: (contact: Omit<Contact, 'id' | 'createdAt'>) => void;
  updateContact: (id: string, contact: Partial<Contact>) => void;
  deleteContact: (id: string) => void;
  
  // Deal methods
  addDeal: (deal: Omit<Deal, 'id' | 'createdAt'>) => void;
  updateDeal: (id: string, deal: Partial<Deal>) => void;
  deleteDeal: (id: string) => void;
  
  // Task methods
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  
  // Activity methods
  addActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void;
}

const CRMContext = createContext<CRMContextType | undefined>(undefined);

export function CRMProvider({ children }: { children: ReactNode }) {
  const [currentUser] = useState<User>(MOCK_DATA.currentUser);
  const [contacts, setContacts] = useState<Contact[]>(MOCK_DATA.contacts);
  const [deals, setDeals] = useState<Deal[]>(MOCK_DATA.deals);
  const [tasks, setTasks] = useState<Task[]>(MOCK_DATA.tasks);
  const [activities, setActivities] = useState<Activity[]>(MOCK_DATA.activities);

  const addContact = (contact: Omit<Contact, 'id' | 'createdAt'>) => {
    const newContact: Contact = {
      ...contact,
      id: `contact-${Date.now()}`,
      createdAt: new Date(),
    };
    setContacts([...contacts, newContact]);
  };

  const updateContact = (id: string, contact: Partial<Contact>) => {
    setContacts(contacts.map(c => c.id === id ? { ...c, ...contact } : c));
  };

  const deleteContact = (id: string) => {
    setContacts(contacts.filter(c => c.id !== id));
  };

  const addDeal = (deal: Omit<Deal, 'id' | 'createdAt'>) => {
    const newDeal: Deal = {
      ...deal,
      id: `deal-${Date.now()}`,
      createdAt: new Date(),
    };
    setDeals([...deals, newDeal]);
    addActivity({
      type: 'opportunity',
      title: `New opportunity: ${deal.title}`,
      description: `Added ${deal.title} for ${deal.company}`,
      user: currentUser,
    });
  };

  const updateDeal = (id: string, deal: Partial<Deal>) => {
    setDeals(deals.map(d => d.id === id ? { ...d, ...deal } : d));
  };

  const deleteDeal = (id: string) => {
    setDeals(deals.filter(d => d.id !== id));
  };

  const addTask = (task: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...task,
      id: `task-${Date.now()}`,
      createdAt: new Date(),
    };
    setTasks([...tasks, newTask]);
  };

  const updateTask = (id: string, task: Partial<Task>) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, ...task } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const addActivity = (activity: Omit<Activity, 'id' | 'timestamp'>) => {
    const newActivity: Activity = {
      ...activity,
      id: `activity-${Date.now()}`,
      timestamp: new Date(),
    };
    setActivities([newActivity, ...activities]);
  };

  return (
    <CRMContext.Provider
      value={{
        currentUser,
        contacts,
        deals,
        tasks,
        activities,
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
      }}
    >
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
