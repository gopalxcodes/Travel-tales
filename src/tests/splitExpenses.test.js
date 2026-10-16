import { describe, it, expect } from 'vitest';
import {
  toPaise,
  toRupees,
  validateExpense,
  calculateExpenseShares,
  calculateGroupBalances
} from '../utils/splitExpenses.js';

describe('Group Expense Splitter (Feature 10)', () => {
  const travellers = [
    { id: 't-1', name: 'Aarav' },
    { id: 't-2', name: 'Meera' },
    { id: 't-3', name: 'Rohan' }
  ];

  it('converts correctly between rupees and integer paise', () => {
    expect(toPaise(12.50)).toBe(1250);
    expect(toRupees(1250)).toBe(12.50);
    expect(toPaise(0)).toBe(0);
  });

  it('validates invalid expenses and returns clear error messages', () => {
    // Missing description
    const res1 = validateExpense({ description: '', amount: 100 }, travellers);
    expect(res1.valid).toBe(false);
    expect(res1.error).toContain('description');

    // Negative amount
    const res2 = validateExpense({ description: 'Cab', amount: -50 }, travellers);
    expect(res2.valid).toBe(false);
    expect(res2.error).toContain('positive number');

    // Payer contribution mismatch
    const res3 = validateExpense(
      {
        description: 'Dinner',
        amount: 1000,
        payers: [{ travellerId: 't-1', amount: 800 }], // only 800 paid
        participants: travellers.map((t) => ({ travellerId: t.id }))
      },
      travellers
    );
    expect(res3.valid).toBe(false);
    expect(res3.error).toContain('do not match total');
  });

  it('allocates integer paise remainders deterministically in equal splits', () => {
    // ₹100 split equally among 3 people = 33.33, 33.33, 33.34
    // 10000 paise / 3 = 3333 with remainder 1
    const expense = {
      description: 'Prasad Sweets',
      amount: 100,
      splitMethod: 'equal',
      participants: travellers.map((t) => ({ travellerId: t.id }))
    };

    const shares = calculateExpenseShares(expense);
    const sumPaise = Object.values(shares).reduce((a, b) => a + b, 0);

    expect(sumPaise).toBe(10000); // Exactly ₹100.00
    expect(shares['t-1']).toBe(3334); // First person receives 1 remainder paise
    expect(shares['t-2']).toBe(3333);
    expect(shares['t-3']).toBe(3333);
  });

  it('calculates custom exact amounts and percentages splits', () => {
    // Percentage split
    const expensePct = {
      description: 'Hotel Room',
      amount: 1000,
      splitMethod: 'percentage',
      participants: [
        { travellerId: 't-1', percentage: 50 },
        { travellerId: 't-2', percentage: 30 },
        { travellerId: 't-3', percentage: 20 }
      ]
    };
    const sharesPct = calculateExpenseShares(expensePct);
    expect(sharesPct['t-1']).toBe(50000); // ₹500
    expect(sharesPct['t-2']).toBe(30000); // ₹300
    expect(sharesPct['t-3']).toBe(20000); // ₹200
  });

  it('resolves zero-sum balances and minimal transaction settlements', () => {
    // Aarav pays ₹3,000 for dinner split equally among 3
    const expenses = [
      {
        id: 'exp-1',
        description: 'Dinner',
        amount: 3000,
        payers: [{ travellerId: 't-1', travellerName: 'Aarav', amount: 3000 }],
        splitMethod: 'equal',
        participants: travellers.map((t) => ({ travellerId: t.id, travellerName: t.name }))
      }
    ];

    const result = calculateGroupBalances(travellers, expenses);
    expect(result.totalExpenseINR).toBe(3000);
    expect(result.isAllSettled).toBe(false);

    // Aarav paid 3000, owed 1000 -> net +2000
    // Meera paid 0, owed 1000 -> net -1000
    // Rohan paid 0, owed 1000 -> net -1000
    expect(result.settlements.length).toBe(2);

    const s1 = result.settlements.find((s) => s.fromId === 't-2');
    const s2 = result.settlements.find((s) => s.fromId === 't-3');

    expect(s1.toId).toBe('t-1');
    expect(s1.amountINR).toBe(1000);

    expect(s2.toId).toBe('t-1');
    expect(s2.amountINR).toBe(1000);
  });

  it('correctly handles all settled when contributions equal shares', () => {
    // Each traveller pays their own ₹500 entry ticket
    const expenses = [
      {
        id: 'exp-1',
        description: 'Tickets',
        amount: 1500,
        payers: [
          { travellerId: 't-1', amount: 500 },
          { travellerId: 't-2', amount: 500 },
          { travellerId: 't-3', amount: 500 }
        ],
        splitMethod: 'equal',
        participants: travellers.map((t) => ({ travellerId: t.id }))
      }
    ];

    const result = calculateGroupBalances(travellers, expenses);
    expect(result.isAllSettled).toBe(true);
    expect(result.settlements.length).toBe(0);
  });
});
