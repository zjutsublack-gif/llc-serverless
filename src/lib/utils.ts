export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCurrencyExact(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function generateId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now().toString(36)}_${random}`;
}

export function makeReferralCode(name: string): string {
  const clean = name
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 6) || 'FOUND';
  const digits = Math.floor(100 + Math.random() * 900);
  return `${clean}${digits}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'F';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function downloadTextPreview(fileName: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName.replace(/\.[^/.]+$/, '') + '.txt';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getStateCode(state: string): string {
  switch (state) {
    case 'Wyoming':
      return 'WY';
    case 'Delaware':
      return 'DE';
    case 'Florida':
      return 'FL';
    case 'New Mexico':
      return 'NM';
    case 'Texas':
      return 'TX';
    default:
      return state.slice(0, 2).toUpperCase();
  }
}

export function getCompanyStatusMeta(status: string): {
  label: string;
  dotClass: string;
  textClass: string;
  isActive: boolean;
} {
  if (status === 'Formation Complete') {
    return {
      label: 'Active',
      dotClass: 'bg-emerald-500',
      textClass: 'text-emerald-600',
      isActive: true,
    };
  }
  if (status === 'EIN Assigned' || status === 'Articles Approved') {
    return {
      label: 'Approved',
      dotClass: 'bg-emerald-500',
      textClass: 'text-emerald-600',
      isActive: true,
    };
  }
  return {
    label: 'In Review',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-600',
    isActive: false,
  };
}

