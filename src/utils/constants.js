export const AVATAR_COLORS = [
  { name: 'Violet', bg: 'bg-gradient-to-br from-violet-400 to-purple-600', text: 'text-white', hex: '#A78BFA' },
  { name: 'Ice Blue', bg: 'bg-gradient-to-br from-sky-400 to-blue-600', text: 'text-white', hex: '#7DD3FC' },
  { name: 'Indigo', bg: 'bg-gradient-to-br from-indigo-400 to-indigo-700', text: 'text-white', hex: '#818CF8' },
  { name: 'Rose', bg: 'bg-gradient-to-br from-rose-400 to-pink-600', text: 'text-white', hex: '#FDA4AF' },
  { name: 'Cyan', bg: 'bg-gradient-to-br from-cyan-400 to-teal-600', text: 'text-white', hex: '#38BDF8' },
  { name: 'Fuchsia', bg: 'bg-gradient-to-br from-fuchsia-400 to-purple-700', text: 'text-white', hex: '#E879F9' },
  { name: 'Emerald', bg: 'bg-gradient-to-br from-emerald-400 to-teal-600', text: 'text-white', hex: '#6EE7B7' },
  { name: 'Amber', bg: 'bg-gradient-to-br from-amber-400 to-orange-500', text: 'text-white', hex: '#FBBF24' }
];

export const STORAGE_KEY_HISTORY = 'splizzy_bills_history_v1';
export const STORAGE_KEY_DRAFT = 'splizzy_current_draft_v1';
export const STORAGE_KEY_THEME = 'splizzy_theme_v1';

export const createDemoBill = () => ({
  id: 'demo-' + Date.now(),
  groupName: 'Friday Night Truffles Dinner',
  date: new Date().toISOString(),
  participants: [
    { id: 'p1', name: 'Aarav', colorIndex: 0 },
    { id: 'p2', name: 'Diya', colorIndex: 1 },
    { id: 'p3', name: 'Rohan', colorIndex: 2 },
    { id: 'p4', name: 'Meera', colorIndex: 3 }
  ],
  items: [
    {
      id: 'i1',
      name: 'Peri-Peri Fries & Nachos (Shared)',
      unitPrice: 440,
      quantity: 1,
      assignedTo: ['p1', 'p2', 'p3', 'p4'],
      splitMethod: 'equal',
      customAmounts: {},
      customPercentages: {}
    },
    {
      id: 'i2',
      name: 'Truffle Mushroom Risotto',
      unitPrice: 580,
      quantity: 1,
      assignedTo: ['p1', 'p2'],
      splitMethod: 'equal',
      customAmounts: {},
      customPercentages: {}
    },
    {
      id: 'i3',
      name: 'Double Smash Cheeseburger',
      unitPrice: 490,
      quantity: 1,
      assignedTo: ['p3'],
      splitMethod: 'equal',
      customAmounts: {},
      customPercentages: {}
    },
    {
      id: 'i4',
      name: 'Artisan Cold Brew & Tiramisu',
      unitPrice: 450,
      quantity: 1,
      assignedTo: ['p4'],
      splitMethod: 'equal',
      customAmounts: {},
      customPercentages: {}
    }
  ],
  taxes: {
    gstPercent: 5,
    serviceCharge: 10,
    serviceChargeType: 'percent',
    tip: 100,
    discount: 200,
    discountType: 'flat',
    additionalCharges: 0,
    distributionMode: 'proportional'
  },
  payments: [
    { id: 'pay1', participantId: 'p1', amount: 1500 },
    { id: 'pay2', participantId: 'p3', amount: 624 }
  ]
});

export const createEmptyBill = () => ({
  id: 'bill-' + Date.now(),
  groupName: '',
  date: new Date().toISOString(),
  participants: [
    { id: 'p-' + Date.now() + '-1', name: '', colorIndex: 0 },
    { id: 'p-' + Date.now() + '-2', name: '', colorIndex: 1 }
  ],
  items: [],
  taxes: {
    gstPercent: 5,
    serviceCharge: 0,
    serviceChargeType: 'percent',
    tip: 0,
    discount: 0,
    discountType: 'flat',
    additionalCharges: 0,
    distributionMode: 'proportional'
  },
  payments: []
});