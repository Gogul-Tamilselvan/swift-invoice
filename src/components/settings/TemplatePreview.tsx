import { cn } from '@/lib/utils';

interface TemplatePreviewProps {
  template: 'modern' | 'classic' | 'minimal';
  brandColor: string;
  isSelected: boolean;
  onSelect: () => void;
}

export function TemplatePreview({ template, brandColor, isSelected, onSelect }: TemplatePreviewProps) {
  const renderModern = () => (
    <div className="h-full w-full bg-white p-3">
      {/* Header with colored band */}
      <div 
        className="mb-2 flex items-center justify-between rounded px-2 py-1"
        style={{ backgroundColor: brandColor }}
      >
        <span className="text-[6px] font-bold text-white">ACME INC</span>
        <span className="text-[6px] font-bold text-white">INVOICE</span>
      </div>
      
      {/* Info row */}
      <div className="mb-2 flex justify-between text-[5px] text-gray-600">
        <span>info@acme.com</span>
        <span style={{ color: brandColor }}>INV-001</span>
      </div>
      
      {/* Divider */}
      <div className="mb-2 h-px bg-gray-200" />
      
      {/* Bill to section */}
      <div className="mb-2">
        <span className="text-[4px] font-medium text-gray-400">BILL TO:</span>
        <p className="text-[5px] font-medium">John Doe</p>
      </div>
      
      {/* Table */}
      <div className="mb-2 rounded overflow-hidden">
        <div 
          className="flex text-[4px] px-1 py-0.5"
          style={{ backgroundColor: brandColor }}
        >
          <span className="flex-1 text-white">Description</span>
          <span className="w-6 text-right text-white">Qty</span>
          <span className="w-10 text-right text-white">Amount</span>
        </div>
        <div className="flex text-[5px] px-1 py-0.5 border-b border-gray-100">
          <span className="flex-1">Service item</span>
          <span className="w-6 text-right">1</span>
          <span className="w-10 text-right" style={{ color: brandColor }}>$100</span>
        </div>
      </div>
      
      {/* Total */}
      <div className="flex justify-end">
        <div className="text-right">
          <span className="text-[5px] font-bold">Total: </span>
          <span className="text-[6px] font-bold" style={{ color: brandColor }}>$100.00</span>
        </div>
      </div>
    </div>
  );

  const renderClassic = () => (
    <div className="h-full w-full bg-white p-3">
      {/* Header */}
      <div className="mb-2 flex items-start justify-between">
        <span className="text-[8px] font-bold" style={{ color: brandColor }}>ACME INC</span>
        <div className="text-right">
          <p className="text-[7px] font-bold text-gray-800">Invoice</p>
          <p className="text-[5px]" style={{ color: brandColor }}>INV-001</p>
        </div>
      </div>
      
      {/* FROM / TO */}
      <div className="mb-2 flex gap-4">
        <div>
          <span className="text-[4px] text-gray-400">FROM</span>
          <p className="text-[5px]" style={{ color: brandColor }}>Acme Inc</p>
          <p className="text-[4px] text-gray-500">info@acme.com</p>
        </div>
        <div>
          <span className="text-[4px] text-gray-400">TO</span>
          <p className="text-[5px] font-medium text-amber-600">John Doe</p>
          <p className="text-[4px] text-gray-500">john@email.com</p>
        </div>
      </div>
      
      {/* Table */}
      <div className="mb-2">
        <div className="flex text-[4px] border-b border-gray-200 pb-0.5 text-gray-500">
          <span className="flex-1">Description</span>
          <span className="w-6 text-right">Qty</span>
          <span className="w-10 text-right text-amber-600">Amount</span>
        </div>
        <div className="flex text-[5px] py-0.5">
          <span className="flex-1">Service</span>
          <span className="w-6 text-right" style={{ color: brandColor }}>1</span>
          <span className="w-10 text-right" style={{ color: brandColor }}>$100</span>
        </div>
      </div>
      
      {/* Total */}
      <div className="text-right">
        <span className="text-[6px] font-bold text-amber-600">$100.00</span>
      </div>
    </div>
  );

  const renderMinimal = () => (
    <div className="h-full w-full bg-white p-3">
      {/* Header */}
      <div className="mb-3 flex items-start justify-between">
        <div>
          <span className="text-[8px] font-bold" style={{ color: brandColor }}>ACME</span>
          <p className="text-[4px] text-gray-500">info@acme.com</p>
          <p className="text-[4px] text-gray-500">123 Street</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold text-gray-800">INVOICE</p>
          <p className="text-[5px] text-gray-500">INV-001</p>
        </div>
      </div>
      
      {/* Divider */}
      <div className="mb-2 h-px bg-gray-200" />
      
      {/* Bill to & Dates */}
      <div className="mb-2 flex justify-between">
        <div>
          <span className="text-[4px] text-gray-400">BILL TO</span>
          <p className="text-[5px] font-medium">John Doe</p>
          <p className="text-[4px] text-gray-500">john@email.com</p>
        </div>
        <div className="text-right">
          <p className="text-[4px] text-gray-400">Issue Date</p>
          <p className="text-[5px]">Jan 01, 2026</p>
        </div>
      </div>
      
      {/* Table */}
      <div className="mb-2 border-y border-gray-200 py-1">
        <div className="flex text-[4px] text-gray-500 mb-0.5">
          <span className="flex-1">Description</span>
          <span className="w-6 text-center">Qty</span>
          <span className="w-10 text-right">Amount</span>
        </div>
        <div className="flex text-[5px]">
          <span className="flex-1">Service item</span>
          <span className="w-6 text-center" style={{ color: brandColor }}>1</span>
          <span className="w-10 text-right" style={{ color: brandColor }}>$100</span>
        </div>
      </div>
      
      {/* Total */}
      <div className="flex justify-end items-center gap-2">
        <span className="text-[5px] font-bold text-gray-800">Total</span>
        <span className="text-[7px] font-bold" style={{ color: brandColor }}>$100.00</span>
      </div>
    </div>
  );

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'relative flex flex-col overflow-hidden rounded-lg border-2 transition-all hover:shadow-md',
        isSelected 
          ? 'border-primary ring-2 ring-primary/20' 
          : 'border-border hover:border-primary/50'
      )}
    >
      {/* Preview */}
      <div className="h-36 w-full overflow-hidden bg-gray-50">
        {template === 'modern' && renderModern()}
        {template === 'classic' && renderClassic()}
        {template === 'minimal' && renderMinimal()}
      </div>
      
      {/* Label */}
      <div className={cn(
        'py-2 px-3 text-sm font-medium capitalize border-t',
        isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'
      )}>
        {template}
      </div>
      
      {/* Selected indicator */}
      {isSelected && (
        <div className="absolute top-2 right-2 h-4 w-4 rounded-full bg-primary flex items-center justify-center">
          <svg className="h-2.5 w-2.5 text-primary-foreground" fill="currentColor" viewBox="0 0 12 12">
            <path d="M10.28 2.28L3.989 8.575 1.695 6.28A1 1 0 00.28 7.695l3 3a1 1 0 001.414 0l7-7A1 1 0 0010.28 2.28z" />
          </svg>
        </div>
      )}
    </button>
  );
}
