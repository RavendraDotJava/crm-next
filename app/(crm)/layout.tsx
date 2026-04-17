import { CRMProvider } from '@/lib/context';

export default function CrmLayout({ children }: { children: React.ReactNode }) {
  return <CRMProvider>{children}</CRMProvider>;
}
