import { Button } from '@/components/ui/button';

interface ContactFiltersProps {
  statusFilter: 'all' | 'lead' | 'active' | 'inactive';
  onStatusChange: (status: 'all' | 'lead' | 'active' | 'inactive') => void;
  totalContacts: number;
}

const filterOptions = [
  { value: 'all' as const, label: 'All Contacts' },
  { value: 'lead' as const, label: 'Leads' },
  { value: 'active' as const, label: 'Active' },
  { value: 'inactive' as const, label: 'Inactive' },
];

export function ContactFilters({
  statusFilter,
  onStatusChange,
  totalContacts,
}: ContactFiltersProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      {filterOptions.map((option) => (
        <Button
          key={option.value}
          variant={statusFilter === option.value ? 'default' : 'outline'}
          size="sm"
          onClick={() => onStatusChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
