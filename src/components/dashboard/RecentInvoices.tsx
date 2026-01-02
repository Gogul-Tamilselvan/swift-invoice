import { useNavigate } from 'react-router-dom';
import { useInvoiceStore, calculateInvoiceTotals } from '@/store/invoiceStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const statusStyles = {
  draft: 'bg-muted text-muted-foreground',
  sent: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  paid: 'bg-success/10 text-success border-success/20',
  overdue: 'bg-destructive/10 text-destructive border-destructive/20',
};

export function RecentInvoices() {
  const navigate = useNavigate();
  const invoices = useInvoiceStore((state) => state.invoices);
  const recentInvoices = [...invoices]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  if (recentInvoices.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Recent Invoices</h3>
        </div>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="mb-4 rounded-full bg-secondary p-4">
            <FileText className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="mb-2 text-sm font-medium text-foreground">No invoices yet</p>
          <p className="mb-4 text-sm text-muted-foreground">
            Create your first invoice to get started
          </p>
          <Button onClick={() => navigate('/create')} size="sm">
            Create Invoice
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-semibold">Recent Invoices</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/invoices')}
          className="text-muted-foreground hover:text-foreground"
        >
          View all
          <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
      <div className="space-y-3">
        {recentInvoices.map((invoice) => {
          const totals = calculateInvoiceTotals(invoice.lineItems);
          return (
            <div
              key={invoice.id}
              onClick={() => navigate(`/invoices/${invoice.id}`)}
              className="flex cursor-pointer items-center justify-between rounded-lg border border-border bg-secondary/30 p-4 transition-all hover:border-primary/30 hover:bg-secondary/50"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{invoice.invoiceNumber}</p>
                  <p className="text-sm text-muted-foreground">{invoice.client.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-semibold">
                    {formatCurrency(totals.grandTotal, invoice.currency)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(invoice.dueDate), 'MMM dd, yyyy')}
                  </p>
                </div>
                <Badge variant="outline" className={cn('capitalize', statusStyles[invoice.status])}>
                  {invoice.status}
                </Badge>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
