import React from 'react';
import { PaymentMethodId } from '../types';

export const PAYMENT_PROVIDERS: {
  id: PaymentMethodId;
  name: string;
  nameAm: string;
  subtitle: string;
  badgeText: string;
  bgColor: string;
  textColor: string;
}[] = [
  {
    id: 'telebirr',
    name: 'Telebirr',
    nameAm: 'ቴሌብር',
    subtitle: 'Instant mobile money authorization via Ethio telecom',
    badgeText: 'telebirr',
    bgColor: '#009FE3',
    textColor: '#FFFFFF',
  },
  {
    id: 'cbe',
    name: 'Commercial Bank of Ethiopia (CBE)',
    nameAm: 'የኢትዮጵያ ንግድ ባንክ (CBE)',
    subtitle: 'CBE Birr & Mobile Banking approval',
    badgeText: 'CBE',
    bgColor: '#5B1A69',
    textColor: '#F5C242',
  },
  {
    id: 'abyssinia',
    name: 'Bank of Abyssinia',
    nameAm: 'አቢሲኒያ ባንክ',
    subtitle: 'Apollo & BoA Mobile authorization',
    badgeText: 'BoA',
    bgColor: '#C58B17',
    textColor: '#FFFFFF',
  },
  {
    id: 'awash',
    name: 'Awash Bank',
    nameAm: 'አዋሽ ባንክ',
    subtitle: 'AwashBirr Pro checkout authorization',
    badgeText: 'AWASH',
    bgColor: '#004A8F',
    textColor: '#FFFFFF',
  },
  {
    id: 'dashen',
    name: 'Dashen Bank',
    nameAm: 'ዳሽን ባንክ',
    subtitle: 'Amole & Dashen SuperApp payment',
    badgeText: 'DASHEN',
    bgColor: '#1B365D',
    textColor: '#F5C242',
  },
];

export const PaymentProviderBadge: React.FC<{ id: PaymentMethodId }> = ({ id }) => {
  const p = PAYMENT_PROVIDERS.find((x) => x.id === id) || PAYMENT_PROVIDERS[0];
  return (
    <span
      className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-[11px] font-extrabold tracking-wide shadow-xs shrink-0"
      style={{ backgroundColor: p.bgColor, color: p.textColor }}
    >
      {p.badgeText}
    </span>
  );
};
