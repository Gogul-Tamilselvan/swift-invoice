import { useState } from 'react';
import { useInvoiceStore } from '@/store/invoiceStore';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Save, Building2, Palette, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { TemplatePreview } from '@/components/settings/TemplatePreview';

const currencies = [
  { value: 'USD', label: 'US Dollar ($)' },
  { value: 'EUR', label: 'Euro (€)' },
  { value: 'GBP', label: 'British Pound (£)' },
  { value: 'INR', label: 'Indian Rupee (₹)' },
  { value: 'CAD', label: 'Canadian Dollar ($)' },
  { value: 'AUD', label: 'Australian Dollar ($)' },
];

const templateOptions: Array<'modern' | 'classic' | 'minimal' | 'professional' | 'corporate' | 'creative'> = [
  'modern', 'classic', 'minimal', 'professional', 'corporate', 'creative'
];

const fonts = [
  { value: 'inter', label: 'Inter' },
  { value: 'roboto', label: 'Roboto' },
  { value: 'poppins', label: 'Poppins' },
];

export default function Settings() {
  const { toast } = useToast();
  const businessProfile = useInvoiceStore((state) => state.businessProfile);
  const settings = useInvoiceStore((state) => state.settings);
  const updateBusinessProfile = useInvoiceStore((state) => state.updateBusinessProfile);
  const updateSettings = useInvoiceStore((state) => state.updateSettings);

  const [profile, setProfile] = useState(businessProfile);
  const [invoiceSettings, setInvoiceSettings] = useState(settings);

  const handleSaveProfile = () => {
    updateBusinessProfile(profile);
    toast({ title: 'Business profile updated' });
  };

  const handleSaveSettings = () => {
    updateSettings(invoiceSettings);
    toast({ title: 'Invoice settings updated' });
  };

  return (
    <AppLayout>
      <div className="animate-fade-in space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="mt-1 text-muted-foreground">
            Configure your business profile and invoice preferences
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Business Profile */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle>Business Profile</CardTitle>
                  <CardDescription>Your business information for invoices</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Business Name</Label>
                  <Input
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    placeholder="Your Business Name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    placeholder="hello@business.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input
                    value={profile.phone || ''}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    placeholder="+1 234 567 890"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Tax ID</Label>
                  <Input
                    value={profile.taxId || ''}
                    onChange={(e) => setProfile({ ...profile, taxId: e.target.value })}
                    placeholder="Tax ID / VAT Number"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input
                  value={profile.address}
                  onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  placeholder="Street address"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>City</Label>
                  <Input
                    value={profile.city || ''}
                    onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                    placeholder="City"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Country</Label>
                  <Input
                    value={profile.country || ''}
                    onChange={(e) => setProfile({ ...profile, country: e.target.value })}
                    placeholder="Country"
                  />
                </div>
              </div>
              <Button onClick={handleSaveProfile} className="w-full">
                <Save className="mr-2 h-4 w-4" />
                Save Profile
              </Button>
            </CardContent>
          </Card>

          {/* Invoice Settings */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                  <FileText className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <CardTitle>Invoice Settings</CardTitle>
                  <CardDescription>Default settings for new invoices</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Invoice Prefix</Label>
                  <Input
                    value={invoiceSettings.invoicePrefix}
                    onChange={(e) =>
                      setInvoiceSettings({ ...invoiceSettings, invoicePrefix: e.target.value })
                    }
                    placeholder="INV-"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Next Invoice Number</Label>
                  <Input
                    type="number"
                    value={invoiceSettings.nextInvoiceNumber}
                    onChange={(e) =>
                      setInvoiceSettings({
                        ...invoiceSettings,
                        nextInvoiceNumber: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Default Currency</Label>
                <Select
                  value={invoiceSettings.defaultCurrency}
                  onValueChange={(value) =>
                    setInvoiceSettings({ ...invoiceSettings, defaultCurrency: value })
                  }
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
              <div className="flex items-center justify-between">
                <div>
                  <Label>Show Tax on Invoice</Label>
                  <p className="text-sm text-muted-foreground">
                    Display tax breakdown on invoices
                  </p>
                </div>
                <Switch
                  checked={invoiceSettings.showTax}
                  onCheckedChange={(checked) =>
                    setInvoiceSettings({ ...invoiceSettings, showTax: checked })
                  }
                />
              </div>
              <Separator />
              <Button onClick={handleSaveSettings} className="w-full">
                <Save className="mr-2 h-4 w-4" />
                Save Settings
              </Button>
            </CardContent>
          </Card>

          {/* Appearance Settings */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10">
                  <Palette className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <CardTitle>Invoice Appearance</CardTitle>
                  <CardDescription>Customize how your invoices look</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Template Selection with Previews */}
              <div className="space-y-3">
                <Label>Select Template</Label>
                <div className="grid gap-4 sm:grid-cols-3">
                  {templateOptions.map((template) => (
                    <TemplatePreview
                      key={template}
                      template={template}
                      brandColor={invoiceSettings.brandColor}
                      isSelected={invoiceSettings.template === template}
                      onSelect={() => setInvoiceSettings({ ...invoiceSettings, template })}
                    />
                  ))}
                </div>
              </div>

              <Separator />

              {/* Font and Color */}
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Font</Label>
                  <Select
                    value={invoiceSettings.font}
                    onValueChange={(value: 'inter' | 'roboto' | 'poppins') =>
                      setInvoiceSettings({ ...invoiceSettings, font: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {fonts.map((f) => (
                        <SelectItem key={f.value} value={f.value}>
                          {f.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Brand Color</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={invoiceSettings.brandColor}
                      onChange={(e) =>
                        setInvoiceSettings({ ...invoiceSettings, brandColor: e.target.value })
                      }
                      className="h-10 w-14 cursor-pointer p-1"
                    />
                    <Input
                      value={invoiceSettings.brandColor}
                      onChange={(e) =>
                        setInvoiceSettings({ ...invoiceSettings, brandColor: e.target.value })
                      }
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>
              
              <Button onClick={handleSaveSettings} className="w-full">
                <Save className="mr-2 h-4 w-4" />
                Save Appearance
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
