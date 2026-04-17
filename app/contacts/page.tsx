'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, Plus, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AppLayout } from '@/components/app-layout';
import { useCRM } from '@/lib/context';
import { ContactListSkeleton } from '@/components/skeletons';
import { AddContactModal } from '@/components/modals/add-contact-modal';
import { ContactFilters } from './components/contact-filters';

export default function ContactsPage() {
  const { contacts } = useCRM();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'lead' | 'active' | 'inactive'>('all');
  const [addContactOpen, setAddContactOpen] = useState(false);

  // Filter contacts
  const filteredContacts = contacts.filter((contact) => {
    const matchesSearch =
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || contact.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'lead':
        return 'bg-purple-100 text-purple-700';
      case 'active':
        return 'bg-green-100 text-green-700';
      case 'inactive':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const formatContactDate = (date: Date) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const day = date.getDate();
    const year = date.getFullYear();
    return `${month} ${day}, ${year}`;
  };

  return (
    <AppLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground">Contacts</h1>
            <p className="text-muted-foreground mt-2">Manage and track all your business relationships</p>
          </div>
          <Button
            onClick={() => setAddContactOpen(true)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Contact
          </Button>
        </div>

        {/* Filters */}
        <div className="flex gap-4 items-end">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search contacts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-border text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
        </div>

        {/* Status Filters */}
        <ContactFilters
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          totalContacts={contacts.length}
        />

        {/* Contacts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredContacts.map((contact) => (
            <Card
              key={contact.id}
              className="p-6 bg-white border-none shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm">
                  {contact.name.split(' ').map(n => n[0]).join('')}
                </div>
                <button className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="text-lg font-bold text-foreground">{contact.name}</h3>
                  <p className="text-sm text-muted-foreground">{contact.company}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-foreground">
                    <span className="text-muted-foreground">Email: </span>
                    {contact.email}
                  </p>
                  <p className="text-sm text-foreground">
                    <span className="text-muted-foreground">Phone: </span>
                    {contact.phone}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <span
                    className={`text-xs px-3 py-1 rounded-full font-medium ${getStatusBadgeColor(
                      contact.status
                    )}`}
                  >
                    {contact.status.charAt(0).toUpperCase() + contact.status.slice(1)}
                  </span>
                  <p className="text-xs text-muted-foreground">
                    Added {formatContactDate(contact.createdAt)}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredContacts.length === 0 && (
          <Card className="p-12 bg-white border-none shadow-sm text-center">
            <p className="text-muted-foreground text-lg">No contacts found</p>
          </Card>
        )}

        <AddContactModal open={addContactOpen} onOpenChange={setAddContactOpen} />
      </div>
    </AppLayout>
  );
}
