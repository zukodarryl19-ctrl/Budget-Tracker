// Starting values a first-time user sees. Nothing here is special —
// it's just the initial shape of the data described in the README.
export const DEFAULT_BUDGET = {
  total: 1000,
  currency: 'USD',
  theme: 'none',
  categories: [
    { id: 'needs', name: 'Needs', allocated: 600 },
    { id: 'wants', name: 'Wants', allocated: 200 },
    { id: 'savings', name: 'Savings', allocated: 200 },
  ],
};

export const DEFAULT_TRANSACTIONS = [];
