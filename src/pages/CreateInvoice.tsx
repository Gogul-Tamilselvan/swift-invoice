import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useInvoiceStore, calculateInvoiceTotals } from '@/store/invoiceStore';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Plus, Trash2, Save, FileText } from 'lucide-react';
import { Invoice, LineItem, Client } from '@/types/invoice';
import { useToast } from '@/hooks/use-toast';

const currencies = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'EUR', label: 'EUR (€)' },
  { value: 'GBP', label: 'GBP (£)' },
  { value: 'INR', label: 'INR (₹)' },
  { value: 'CAD', label: 'CAD ($)' },
  { value: 'AUD', label: 'AUD ($)' },
];

export default function CreateInvoice() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const addInvoice = useInvoiceStore((state) => state.addInvoice);
  const updateInvoice = useInvoiceStore((state) => state.updateInvoice);
  const getInvoiceById = useInvoiceStore((state) => state.getInvoiceById);
  const clients = useInvoiceStore((state) => state.clients);
  const businessProfile = useInvoiceStore((state) => state.businessProfile);
  const settings = useInvoiceStore((state) => state.settings);
  const getNextInvoiceNumber = useInvoiceStore((state) => state.getNextInvoiceNumber);

  const isEditing = !!id;
  const existingInvoice = id ? getInvoiceById(id) : undefined;

  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [clientDetails, setClientDetails] = useState<Partial<Client>>({
    name: '',
    email: '',
    address: '',
    phone: '',
  });
  const [invoiceNumber, setInvoiceNumber] = useState(getNextInvoiceNumber());
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [currency, setCurrency] = useState(settings.defaultCurrency);
  const [lineItems, setLineItems] = useState<LineItem[]>([
    {
      id: crypto.randomUUID(),
      description: '',
      quantity: 1,
      rate: 0,
      taxPercent: 0,
      discount: 0,
    },
  ]);
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState('Payment is due within 30 days of the invoice date.');

  // Load existing invoice data when editing
  useEffect(() => {
    if (isEditing && existingInvoice) {
      setInvoiceNumber(existingInvoice.invoiceNumber);
      setIssueDate(existingInvoice.issueDate);
      setDueDate(existingInvoice.dueDate);
      setCurrency(existingInvoice.currency);
      setLineItems(existingInvoice.lineItems);
      setNotes(existingInvoice.notes || '');
      setTerms(existingInvoice.terms || '');
      setSelectedClientId(existingInvoice.client.id);
      setClientDetails({
        name: existingInvoice.client.name,
        email: existingInvoice.client.email,
        address: existingInvoice.client.address,
        phone: existingInvoice.client.phone,
      });
    }
  }, [isEditing, existingInvoice]);

  const handleClientSelect = (clientId: string) => {
    setSelectedClientId(clientId);
    const client = clients.find((c) => c.id === clientId);
    if (client) {
      setClientDetails(client);
    }
  };

  const addLineItem = () => {
    setLineItems([
      ...lineItems,
      {
        id: crypto.randomUUID(),
        description: '',
        quantity: 1,
        rate: 0,
        taxPercent: 0,
        discount: 0,
      },
    ]);
  };

  const updateLineItem = (id: string, updates: Partial<LineItem>) => {
    setLineItems(lineItems.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const removeLineItem = (id: string) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter((item) => item.id !== id));
    }
  };

  const totals = calculateInvoiceTotals(lineItems);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  const handleSave = async (status: 'draft' | 'sent') => {
    if (!clientDetails.name) {
      toast({
        title: 'Missing client details',
        description: 'Please fill in the client name.',
        variant: 'destructive',
      });
      return;
    }

    if (lineItems.some((item) => !item.description || item.rate === 0)) {
      toast({
        title: 'Invalid line items',
        description: 'Please ensure all line items have a description and rate.',
        variant: 'destructive',
      });
      return;
    }

    if (isEditing && existingInvoice) {
      // Update existing invoice
      await updateInvoice(existingInvoice.id, {
        invoiceNumber,
        client: {
          id: selectedClientId || existingInvoice.client.id,
          name: clientDetails.name!,
          email: clientDetails.email,
          address: clientDetails.address,
          phone: clientDetails.phone,
        },
        issueDate,
        dueDate,
        lineItems,
        notes,
        terms,
        status,
        currency,
        updatedAt: new Date().toISOString(),
      });
      toast({
        title: 'Invoice updated',
        description: `Invoice ${invoiceNumber} has been updated.`,
      });
    } else {
      // Create new invoice
      const invoice: Invoice = {
        id: crypto.randomUUID(),
        invoiceNumber,
        client: {
          id: selectedClientId || crypto.randomUUID(),
          name: clientDetails.name!,
          email: clientDetails.email,
          address: clientDetails.address,
          phone: clientDetails.phone,
        },
        issueDate,
        dueDate,
        lineItems,
        notes,
        terms,
        status,
        currency,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await addInvoice(invoice);
      toast({
        title: 'Invoice created',
        description: `Invoice ${invoiceNumber} has been saved as ${status}.`,
      });
    }
    navigate('/');
  };

  return (
    <AppLayout>
      <div className="animate-fade-in space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isEditing ? 'Edit Invoice' : 'Create Invoice'}
            </h1>
            <p className="mt-1 text-muted-foreground">
              {isEditing ? 'Update the invoice details' : 'Fill in the details to create a new invoice'}
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => handleSave('draft')}>
              <Save className="mr-2 h-4 w-4" />
              {isEditing ? 'Save Changes' : 'Save Draft'}
            </Button>
            <Button onClick={() => handleSave('sent')}>
              <FileText className="mr-2 h-4 w-4" />
              {isEditing ? 'Update & Send' : 'Create & Send'}
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="space-y-6 lg:col-span-2">
            {/* Invoice Details */}
            <Card>
              <CardHeader>
                <CardTitle>Invoice Details</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Invoice Number</Label>
                  <Input
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Currency</Label>
                  <Select value={currency} onValueChange={setCurrency}>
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
                  <Label>Issue Date</Label>
                  <Input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Due Date</Label>
                  <Input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Client Details */}
            <Card>
              <CardHeader>
                <CardTitle>Client Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {clients.length > 0 && (
                  <div className="space-y-2">
                    <Label>Select Existing Client</Label>
                    <Select value={selectedClientId} onValueChange={handleClientSelect}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a client or enter new" />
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
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Client Name *</Label>
                    <Input
                      value={clientDetails.name}
                      onChange={(e) =>
                        setClientDetails({ ...clientDetails, name: e.target.value })
                      }
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      value={clientDetails.email}
                      onChange={(e) =>
                        setClientDetails({ ...clientDetails, email: e.target.value })
                      }
                      placeholder="john@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input
                      value={clientDetails.phone}
                      onChange={(e) =>
                        setClientDetails({ ...clientDetails, phone: e.target.value })
                      }
                      placeholder="+1 234 567 890"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Address</Label>
                    <Input
                      value={clientDetails.address}
                      onChange={(e) =>
                        setClientDetails({ ...clientDetails, address: e.target.value })
                      }
                      placeholder="123 Client Street"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Line Items */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Line Items</CardTitle>
                <Button variant="outline" size="sm" onClick={addLineItem}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Item
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {lineItems.map((item, index) => (
                  <div
                    key={item.id}
                    className="grid gap-4 rounded-lg border border-border bg-secondary/30 p-4 sm:grid-cols-12"
                  >
                    <div className="space-y-2 sm:col-span-4">
                      <Label>Description</Label>
                      <Input
                        value={item.description}
                        onChange={(e) =>
                          updateLineItem(item.id, { description: e.target.value })
                        }
                        placeholder="Service description"
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label>Quantity</Label>
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateLineItem(item.id, { quantity: Number(e.target.value) })
                        }
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label>Rate</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.rate}
                        onChange={(e) =>
                          updateLineItem(item.id, { rate: Number(e.target.value) })
                        }
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-1">
                      <Label>Tax %</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={item.taxPercent}
                        onChange={(e) =>
                          updateLineItem(item.id, { taxPercent: Number(e.target.value) })
                        }
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label>Discount %</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={item.discount}
                        onChange={(e) =>
                          updateLineItem(item.id, { discount: Number(e.target.value) })
                        }
                      />
                    </div>
                    <div className="flex items-end sm:col-span-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeLineItem(item.id)}
                        disabled={lineItems.length === 1}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Notes & Terms */}
            <Card>
              <CardHeader>
                <CardTitle>Notes & Terms</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any additional notes for the client..."
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Terms & Conditions</Label>
                  <Textarea
                    value={terms}
                    onChange={(e) => setTerms(e.target.value)}
                    placeholder="Payment terms and conditions..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Summary */}
          <div className="space-y-6">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatCurrency(totals.subtotal)}</span>
                  </div>
                  {totals.totalDiscount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Discount</span>
                      <span className="text-destructive">
                        -{formatCurrency(totals.totalDiscount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span>{formatCurrency(totals.totalTax)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span className="text-primary">{formatCurrency(totals.grandTotal)}</span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Invoice #</span>
                    <span>{invoiceNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Issue Date</span>
                    <span>{issueDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Due Date</span>
                    <span>{dueDate}</span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">FROM</p>
                  <p className="font-medium">{businessProfile.name}</p>
                  <p className="text-sm text-muted-foreground">{businessProfile.email}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
