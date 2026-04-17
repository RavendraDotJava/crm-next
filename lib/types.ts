export type Contact = {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: 'lead' | 'active' | 'inactive';
  avatar?: string;
  createdAt: Date;
};

export type Deal = {
  id: string;
  title: string;
  company: string;
  value: number;
  probability: number;
  status: 'discovery' | 'negotiation' | 'closing';
  contactId: string;
  createdAt: Date;
  dueDate: Date;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in-progress' | 'completed';
  dueDate: Date;
  assignedTo: string;
  relatedDealId?: string;
  createdAt: Date;
};

export type Activity = {
  id: string;
  type: 'move' | 'campaign' | 'task' | 'opportunity';
  title: string;
  description: string;
  user: {
    name: string;
    avatar?: string;
  };
  timestamp: Date;
  actionUrl?: string;
};

export type Metric = {
  label: string;
  value: string | number;
  change: number;
  changeLabel: string;
  icon?: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
};
