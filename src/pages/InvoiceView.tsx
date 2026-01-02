import { useParams, useNavigate } from 'react-router-dom';
import { useInvoiceStore, calculateInvoiceTotals } from '@/store/invoiceStore';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  Download,
  Printer,
  Mail,
  Copy,
  Pencil,
  CheckCircle,
  XCircle,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useRef } from 'react';

const statusStyles = {
  draft: 'bg-muted text-muted-foreground',
  sent: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  paid: 'bg-success/10 text-success border-success/20',
  overdue: 'bg-destructive/10 text-destructive border-destructive/20',
};

export default function InvoiceView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const printRef = useRef<HTMLDivElement>(null);

  const invoice = useInvoiceStore((state) => state.getInvoiceById(id!));
  const businessProfile = useInvoiceStore((state) => state.businessProfile);
  const deleteInvoice = useInvoiceStore((state) => state.deleteInvoice);
  const duplicateInvoice = useInvoiceStore((state) => state.duplicateInvoice);
  const markAsPaid = useInvoiceStore((state) => state.markAsPaid);
  const markAsUnpaid = useInvoiceStore((state) => state.markAsUnpaid);

  if (!invoice) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-lg text-muted-foreground">Invoice not found</p>
          <Button variant="link" onClick={() => navigate('/invoices')}>
            Back to Invoices
          </Button>
        </div>
      </AppLayout>
    );
  }

  const totals = calculateInvoiceTotals(invoice.lineItems);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: invoice.currency,
    }).format(amount);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDuplicate = () => {
    const newInvoice = duplicateInvoice(invoice.id);
    toast({ title: 'Invoice duplicated', description: `Created ${newInvoice.invoiceNumber}` });
    navigate(`/invoices/${newInvoice.id}`);
  };

  const handleDelete = () => {
    deleteInvoice(invoice.id);
    toast({ title: 'Invoice deleted' });
    navigate('/invoices');
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/invoice/${invoice.id}`;
    navigator.clipboard.writeText(shareUrl);
    toast({ title: 'Link copied to clipboard' });
  };

  return (
    <AppLayout>
      <div className="animate-fade-in space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between no-print">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/invoices')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold">{invoice.invoiceNumber}</h1>
                <Badge
                  variant="outline"
                  className={cn('capitalize', statusStyles[invoice.status])}
                >
                  {invoice.status}
                </Badge>
              </div>
              <p className="text-muted-foreground">
                Created {format(new Date(invoice.createdAt), 'MMM dd, yyyy')}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={handlePrint}>
              <Printer className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleShare}>
              <Mail className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleDuplicate}>
              <Copy className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => navigate(`/edit/${invoice.id}`)}>
              <Pencil className="h-4 w-4" />
            </Button>
            {invoice.status !== 'paid' ? (
              <Button onClick={() => markAsPaid(invoice.id)} className="gap-2">
                <CheckCircle className="h-4 w-4" />
                Mark Paid
              </Button>
            ) : (
              <Button variant="outline" onClick={() => markAsUnpaid(invoice.id)} className="gap-2">
                <XCircle className="h-4 w-4" />
                Mark Unpaid
              </Button>
            )}
            <Button variant="destructive" size="icon" onClick={handleDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Invoice Document */}
        <div
          ref={printRef}
          className="mx-auto max-w-4xl rounded-xl border border-border bg-card p-8 md:p-12"
        >
          {/* Header Section */}
          <div className="mb-8 flex justify-between">
            <div>
              <h2 className="text-2xl font-bold text-primary">{businessProfile.name}</h2>
              <p className="text-muted-foreground">{businessProfile.email}</p>
              {businessProfile.phone && (
                <p className="text-muted-foreground">{businessProfile.phone}</p>
              )}
              <p className="text-muted-foreground">{businessProfile.address}</p>
              {businessProfile.city && (
                <p className="text-muted-foreground">
                  {businessProfile.city}, {businessProfile.country}
                </p>
              )}
              {businessProfile.taxId && (
                <p className="text-sm text-muted-foreground">Tax ID: {businessProfile.taxId}</p>
              )}
            </div>
            <div className="text-right">
              <h1 className="text-4xl font-bold text-foreground">INVOICE</h1>
              <p className="mt-2 text-lg font-semibold">{invoice.invoiceNumber}</p>
            </div>
          </div>

          <Separator className="my-6" />

          {/* Bill To & Dates */}
          <div className="mb-8 grid gap-8 md:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-medium text-muted-foreground">BILL TO</p>
              <p className="font-semibold">{invoice.client.name}</p>
              <p className="text-muted-foreground">{invoice.client.email}</p>
              {invoice.client.phone && (
                <p className="text-muted-foreground">{invoice.client.phone}</p>
              )}
              <p className="text-muted-foreground">{invoice.client.address}</p>
            </div>
            <div className="text-right">
              <div className="mb-4">
                <p className="text-sm text-muted-foreground">Issue Date</p>
                <p className="font-semibold">
                  {format(new Date(invoice.issueDate), 'MMMM dd, yyyy')}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Due Date</p>
                <p className="font-semibold">
                  {format(new Date(invoice.dueDate), 'MMMM dd, yyyy')}
                </p>
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="mb-8 overflow-hidden rounded-lg border border-border">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">Description</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">Qty</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">Rate</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">Tax</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.lineItems.map((item) => {
                  const subtotal = item.quantity * item.rate;
                  const discountAmount = subtotal * (item.discount / 100);
                  const afterDiscount = subtotal - discountAmount;
                  const taxAmount = afterDiscount * (item.taxPercent / 100);
                  const total = afterDiscount + taxAmount;
                  return (
                    <tr key={item.id} className="border-t border-border">
                      <td className="px-4 py-3">{item.description}</td>
                      <td className="px-4 py-3 text-right">{item.quantity}</td>
                      <td className="px-4 py-3 text-right">{formatCurrency(item.rate)}</td>
                      <td className="px-4 py-3 text-right">{item.taxPercent}%</td>
                      <td className="px-4 py-3 text-right font-medium">{formatCurrency(total)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="mb-8 flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(totals.subtotal)}</span>
              </div>
              {totals.totalDiscount > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Discount</span>
                  <span className="text-destructive">-{formatCurrency(totals.totalDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax</span>
                <span>{formatCurrency(totals.totalTax)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">{formatCurrency(totals.grandTotal)}</span>
              </div>
            </div>
          </div>

          {/* Notes & Terms */}
          {(invoice.notes || invoice.terms) && (
            <div className="space-y-4 border-t border-border pt-6">
              {invoice.notes && (
                <div>
                  <p className="mb-1 text-sm font-medium text-muted-foreground">Notes</p>
                  <p className="text-sm">{invoice.notes}</p>
                </div>
              )}
              {invoice.terms && (
                <div>
                  <p className="mb-1 text-sm font-medium text-muted-foreground">
                    Terms & Conditions
                  </p>
                  <p className="text-sm">{invoice.terms}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
