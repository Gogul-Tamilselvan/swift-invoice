import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInvoiceStore, calculateInvoiceTotals } from '@/store/invoiceStore';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Plus,
  Search,
  RefreshCw,
  MoreVertical,
  Play,
  Pause,
  Trash2,
  Pencil,
  FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { RecurringInvoice, Client, LineItem, RecurringFrequency } from '@/types/invoice';
import { useToast } from '@/hooks/use-toast';

const frequencyLabels: Record<RecurringFrequency, string> = {
  weekly: 'Weekly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
};

const currencies = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'EUR', label: 'EUR (€)' },
  { value: 'GBP', label: 'GBP (£)' },
  { value: 'INR', label: 'INR (₹)' },
];

export default function RecurringInvoices() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const recurringInvoices = useInvoiceStore((state) => state.recurringInvoices);
  const clients = useInvoiceStore((state) => state.clients);
  const settings = useInvoiceStore((state) => state.settings);
  const addRecurringInvoice = useInvoiceStore((state) => state.addRecurringInvoice);
  const deleteRecurringInvoice = useInvoiceStore((state) => state.deleteRecurringInvoice);
  const toggleRecurringActive = useInvoiceStore((state) => state.toggleRecurringActive);
  const generateFromRecurring = useInvoiceStore((state) => state.generateFromRecurring);

  const [formData, setFormData] = useState({
    name: '',
    clientId: '',
    frequency: 'monthly' as RecurringFrequency,
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    currency: settings.defaultCurrency,
    notes: '',
    terms: 'Payment is due within 30 days of the invoice date.',
    lineItems: [
      { id: crypto.randomUUID(), description: '', quantity: 1, rate: 0, taxPercent: 0, discount: 0 },
    ] as LineItem[],
  });

  const filteredRecurring = recurringInvoices.filter((rec) =>
    rec.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rec.client.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
  };

  const handleAddLineItem = () => {
    setFormData({
      ...formData,
      lineItems: [
        ...formData.lineItems,
        { id: crypto.randomUUID(), description: '', quantity: 1, rate: 0, taxPercent: 0, discount: 0 },
      ],
    });
  };

  const handleUpdateLineItem = (id: string, updates: Partial<LineItem>) => {
    setFormData({
      ...formData,
      lineItems: formData.lineItems.map((item) => (item.id === id ? { ...item, ...updates } : item)),
    });
  };

  const handleRemoveLineItem = (id: string) => {
    if (formData.lineItems.length > 1) {
      setFormData({
        ...formData,
        lineItems: formData.lineItems.filter((item) => item.id !== id),
      });
    }
  };

  const handleSubmit = () => {
    const client = clients.find((c) => c.id === formData.clientId);
    if (!formData.name || !client) {
      toast({
        title: 'Missing required fields',
        description: 'Please fill in the name and select a client.',
        variant: 'destructive',
      });
      return;
    }

    const recurring: RecurringInvoice = {
      id: crypto.randomUUID(),
      name: formData.name,
      client,
      lineItems: formData.lineItems,
      notes: formData.notes,
      terms: formData.terms,
      currency: formData.currency,
      frequency: formData.frequency,
      startDate: formData.startDate,
      endDate: formData.endDate || undefined,
      nextDueDate: formData.startDate,
      isActive: true,
      createdAt: new Date().toISOString(),
      invoicePrefix: settings.invoicePrefix,
      generatedCount: 0,
    };

    addRecurringInvoice(recurring);
    toast({ title: 'Recurring invoice created' });
    setIsDialogOpen(false);
    setFormData({
      name: '',
      clientId: '',
      frequency: 'monthly',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      currency: settings.defaultCurrency,
      notes: '',
      terms: 'Payment is due within 30 days of the invoice date.',
      lineItems: [
        { id: crypto.randomUUID(), description: '', quantity: 1, rate: 0, taxPercent: 0, discount: 0 },
      ],
    });
  };

  const handleGenerateNow = async (id: string) => {
    const invoice = await generateFromRecurring(id);
    if (invoice) {
      toast({ title: 'Invoice generated', description: `Created ${invoice.invoiceNumber}` });
    }
  };

  return (
    <AppLayout>
      <div className="animate-fade-in space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Recurring Invoices</h1>
            <p className="mt-1 text-sm text-muted-foreground md:text-base">
              Automate your billing with recurring invoices
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New Recurring
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Recurring Invoice</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Name *</Label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Monthly Retainer"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Client *</Label>
                    <Select
                      value={formData.clientId}
                      onValueChange={(value) => setFormData({ ...formData, clientId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select client" />
                      </SelectTrigger>
                      <SelectContent>
                        {clients.map((client) => (
                          <SelectItem key={client.id} value={client.id}>
                            {client.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Frequency</Label>
                    <Select
                      value={formData.frequency}
                      onValueChange={(value: RecurringFrequency) =>
                        setFormData({ ...formData, frequency: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select
                      value={formData.currency}
                      onValueChange={(value) => setFormData({ ...formData, currency: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {currencies.map((c) => (
                          <SelectItem key={c.value} value={c.value}>
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Start Date</Label>
                    <Input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>End Date (Optional)</Label>
                    <Input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    />
                  </div>
                </div>

                {/* Line Items */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Line Items</Label>
                    <Button variant="outline" size="sm" onClick={handleAddLineItem}>
                      <Plus className="mr-1 h-3 w-3" />
                      Add
                    </Button>
                  </div>
                  {formData.lineItems.map((item) => (
                    <div key={item.id} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-5">
                      <Input
                        placeholder="Description"
                        value={item.description}
                        onChange={(e) => handleUpdateLineItem(item.id, { description: e.target.value })}
                        className="sm:col-span-2"
                      />
                      <Input
                        type="number"
                        placeholder="Qty"
                        value={item.quantity}
                        onChange={(e) => handleUpdateLineItem(item.id, { quantity: Number(e.target.value) })}
                      />
                      <Input
                        type="number"
                        placeholder="Rate"
                        value={item.rate}
                        onChange={(e) => handleUpdateLineItem(item.id, { rate: Number(e.target.value) })}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveLineItem(item.id)}
                        disabled={formData.lineItems.length === 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Any notes for the invoice..."
                    rows={2}
                  />
                </div>

                <Button onClick={handleSubmit} className="w-full">
                  Create Recurring Invoice
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search recurring invoices..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Empty State */}
        {filteredRecurring.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card py-16 text-center">
            <div className="mb-4 rounded-full bg-secondary p-4">
              <RefreshCw className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="mb-2 text-lg font-medium">No recurring invoices</p>
            <p className="mb-6 text-muted-foreground">
              {clients.length === 0
                ? 'Add a client first to create recurring invoices'
                : 'Create your first recurring invoice'}
            </p>
            {clients.length === 0 ? (
              <Button onClick={() => navigate('/clients')}>Add Client</Button>
            ) : (
              <Button onClick={() => setIsDialogOpen(true)}>Create Recurring</Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredRecurring.map((recurring) => {
              const totals = calculateInvoiceTotals(recurring.lineItems);
              return (
                <div
                  key={recurring.id}
                  className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary sm:h-12 sm:w-12">
                      <RefreshCw className={cn('h-5 w-5 sm:h-6 sm:w-6', recurring.isActive ? 'text-primary' : 'text-muted-foreground')} />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{recurring.name}</p>
                        <Badge variant={recurring.isActive ? 'default' : 'secondary'}>
                          {recurring.isActive ? 'Active' : 'Paused'}
                        </Badge>
                        <Badge variant="outline">{frequencyLabels[recurring.frequency]}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{recurring.client.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Next: {format(new Date(recurring.nextDueDate), 'MMM dd, yyyy')} •{' '}
                        {recurring.generatedCount} invoices created
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="text-right">
                      <p className="text-lg font-semibold">
                        {formatCurrency(totals.grandTotal, recurring.currency)}
                      </p>
                      <p className="text-xs text-muted-foreground">per {recurring.frequency.replace('ly', '')}</p>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleGenerateNow(recurring.id)}>
                          <FileText className="mr-2 h-4 w-4" />
                          Generate Now
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toggleRecurringActive(recurring.id)}>
                          {recurring.isActive ? (
                            <>
                              <Pause className="mr-2 h-4 w-4" />
                              Pause
                            </>
                          ) : (
                            <>
                              <Play className="mr-2 h-4 w-4" />
                              Resume
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => deleteRecurringInvoice(recurring.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
