'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCRM } from '@/lib/context';
import type { Deal } from '@/lib/types';

interface AddDealModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deal?: Deal | null;
}

export function AddDealModal({ open, onOpenChange, deal }: AddDealModalProps) {
  const { addDeal, updateDeal, contacts } = useCRM();
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    value: '',
    probability: '50',
    status: 'discovery' as 'discovery' | 'negotiation' | 'closing',
    contactId: '',
    dueDate: new Date().toISOString().split('T')[0],
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (deal) {
      setFormData({
        title: deal.title,
        company: deal.company,
        value: String(deal.value),
        probability: String(deal.probability),
        status: deal.status,
        contactId: deal.contactId,
        dueDate: deal.dueDate.toISOString().split('T')[0],
      });
    } else {
      setFormData({
        title: '',
        company: '',
        value: '',
        probability: '50',
        status: 'discovery',
        contactId: contacts[0]?.id ?? '',
        dueDate: new Date().toISOString().split('T')[0],
      });
    }
  }, [open, deal, contacts]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const payload = {
        title: formData.title,
        company: formData.company,
        value: parseInt(formData.value, 10),
        probability: parseInt(formData.probability, 10),
        status: formData.status,
        contactId: formData.contactId || contacts[0]?.id || '',
        dueDate: new Date(formData.dueDate),
      };
      if (!payload.contactId) {
        setIsLoading(false);
        return;
      }
      if (deal) {
        await updateDeal(deal.id, payload);
      } else {
        await addDeal(payload);
      }
      onOpenChange(false);
    } finally {
      setIsLoading(false);
    }
  };

  const isEdit = Boolean(deal);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit deal' : 'Add new deal'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update this opportunity.' : 'Create a new sales opportunity.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Deal Title</label>
            <Input
              placeholder="Q4 Enterprise Contract"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Company</label>
            <Input
              placeholder="Acme Corporation"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Contact</label>
            <Select
              value={formData.contactId}
              onValueChange={(value) => setFormData({ ...formData, contactId: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select contact" />
              </SelectTrigger>
              <SelectContent>
                {contacts.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name} — {c.company}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Deal Value ($)</label>
            <Input
              type="number"
              placeholder="50000"
              value={formData.value}
              onChange={(e) => setFormData({ ...formData, value: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Probability (%)</label>
            <Input
              type="number"
              min="0"
              max="100"
              placeholder="50"
              value={formData.probability}
              onChange={(e) => setFormData({ ...formData, probability: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Status</label>
            <Select
              value={formData.status}
              onValueChange={(value) =>
                setFormData({ ...formData, status: value as typeof formData.status })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="discovery">Discovery</SelectItem>
                <SelectItem value="negotiation">Negotiation</SelectItem>
                <SelectItem value="closing">Closing</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Due Date</label>
            <Input
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            />
          </div>
          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || contacts.length === 0}>
              {isLoading ? 'Saving…' : isEdit ? 'Save changes' : 'Add deal'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
