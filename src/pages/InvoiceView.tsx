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
import { downloadInvoicePDF } from '@/lib/pdfGenerator';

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

  const handleDownloadPDF = () => {
    downloadInvoicePDF(invoice, businessProfile);
    toast({ title: 'PDF downloaded', description: `${invoice.invoiceNumber}.pdf` });
  };

  const handleDuplicate = async () => {
    const newInvoice = await duplicateInvoice(invoice.id);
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
        <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/invoices')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold sm:text-2xl">{invoice.invoiceNumber}</h1>
                <Badge
                  variant="outline"
                  className={cn('capitalize', statusStyles[invoice.status])}
                >
                  {invoice.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Created {format(new Date(invoice.createdAt), 'MMM dd, yyyy')}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="icon" onClick={handleDownloadPDF} title="Download PDF">
              <Download className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handlePrint} title="Print">
              <Printer className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleShare} title="Share">
              <Mail className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleDuplicate} title="Duplicate">
              <Copy className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => navigate(`/edit/${invoice.id}`)} title="Edit">
              <Pencil className="h-4 w-4" />
            </Button>
            {invoice.status !== 'paid' ? (
              <Button onClick={() => markAsPaid(invoice.id)} className="gap-2">
                <CheckCircle className="h-4 w-4" />
                <span className="hidden sm:inline">Mark Paid</span>
              </Button>
            ) : (
              <Button variant="outline" onClick={() => markAsUnpaid(invoice.id)} className="gap-2">
                <XCircle className="h-4 w-4" />
                <span className="hidden sm:inline">Mark Unpaid</span>
              </Button>
            )}
            <Button variant="destructive" size="icon" onClick={handleDelete} title="Delete">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Invoice Document */}
        <div
          ref={printRef}
          className="mx-auto max-w-4xl rounded-xl border border-border bg-card p-4 sm:p-8 md:p-12"
        >
          {/* Header Section */}
          <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-primary sm:text-2xl">{businessProfile.name}</h2>
              <p className="text-sm text-muted-foreground sm:text-base">{businessProfile.email}</p>
              {businessProfile.phone && (
                <p className="text-sm text-muted-foreground sm:text-base">{businessProfile.phone}</p>
              )}
              <p className="text-sm text-muted-foreground sm:text-base">{businessProfile.address}</p>
              {businessProfile.city && (
                <p className="text-sm text-muted-foreground sm:text-base">
                  {businessProfile.city}, {businessProfile.country}
                </p>
              )}
              {businessProfile.taxId && (
                <p className="text-xs text-muted-foreground sm:text-sm">Tax ID: {businessProfile.taxId}</p>
              )}
            </div>
            <div className="sm:text-right">
              <h1 className="text-2xl font-bold text-foreground sm:text-4xl">INVOICE</h1>
              <p className="mt-1 text-base font-semibold sm:mt-2 sm:text-lg">{invoice.invoiceNumber}</p>
            </div>
          </div>

          <Separator className="my-4 sm:my-6" />

          {/* Bill To & Dates */}
          <div className="mb-6 grid gap-4 sm:mb-8 sm:gap-8 md:grid-cols-2">
            <div>
              <p className="mb-1 text-xs font-medium text-muted-foreground sm:mb-2 sm:text-sm">BILL TO</p>
              <p className="font-semibold">{invoice.client.name}</p>
              <p className="text-sm text-muted-foreground">{invoice.client.email}</p>
              {invoice.client.phone && (
                <p className="text-sm text-muted-foreground">{invoice.client.phone}</p>
              )}
              <p className="text-sm text-muted-foreground">{invoice.client.address}</p>
            </div>
            <div className="md:text-right">
              <div className="mb-2 sm:mb-4">
                <p className="text-xs text-muted-foreground sm:text-sm">Issue Date</p>
                <p className="font-semibold">
                  {format(new Date(invoice.issueDate), 'MMMM dd, yyyy')}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground sm:text-sm">Due Date</p>
                <p className="font-semibold">
                  {format(new Date(invoice.dueDate), 'MMMM dd, yyyy')}
                </p>
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="mb-6 overflow-x-auto rounded-lg border border-border sm:mb-8">
            <table className="w-full min-w-[400px]">
              <thead className="bg-secondary">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium sm:px-4 sm:py-3 sm:text-sm">Description</th>
                  <th className="px-3 py-2 text-right text-xs font-medium sm:px-4 sm:py-3 sm:text-sm">Qty</th>
                  <th className="px-3 py-2 text-right text-xs font-medium sm:px-4 sm:py-3 sm:text-sm">Rate</th>
                  <th className="px-3 py-2 text-right text-xs font-medium sm:px-4 sm:py-3 sm:text-sm">Tax</th>
                  <th className="px-3 py-2 text-right text-xs font-medium sm:px-4 sm:py-3 sm:text-sm">Amount</th>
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
                      <td className="px-3 py-2 text-sm sm:px-4 sm:py-3">{item.description}</td>
                      <td className="px-3 py-2 text-right text-sm sm:px-4 sm:py-3">{item.quantity}</td>
                      <td className="px-3 py-2 text-right text-sm sm:px-4 sm:py-3">{formatCurrency(item.rate)}</td>
                      <td className="px-3 py-2 text-right text-sm sm:px-4 sm:py-3">{item.taxPercent}%</td>
                      <td className="px-3 py-2 text-right text-sm font-medium sm:px-4 sm:py-3">{formatCurrency(total)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="mb-6 flex justify-end sm:mb-8">
            <div className="w-full max-w-[250px] space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(totals.subtotal)}</span>
              </div>
              {totals.totalDiscount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Discount</span>
                  <span className="text-destructive">-{formatCurrency(totals.totalDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax</span>
                <span>{formatCurrency(totals.totalTax)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base font-bold sm:text-lg">
                <span>Total</span>
                <span className="text-primary">{formatCurrency(totals.grandTotal)}</span>
              </div>
            </div>
          </div>

          {/* Notes & Terms */}
          {(invoice.notes || invoice.terms) && (
            <div className="space-y-3 border-t border-border pt-4 sm:space-y-4 sm:pt-6">
              {invoice.notes && (
                <div>
                  <p className="mb-1 text-xs font-medium text-muted-foreground sm:text-sm">Notes</p>
                  <p className="text-xs sm:text-sm">{invoice.notes}</p>
                </div>
              )}
              {invoice.terms && (
                <div>
                  <p className="mb-1 text-xs font-medium text-muted-foreground sm:text-sm">
                    Terms & Conditions
                  </p>
                  <p className="text-xs sm:text-sm">{invoice.terms}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
