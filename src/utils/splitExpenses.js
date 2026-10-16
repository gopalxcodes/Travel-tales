/**
 * Pure Calculation Engine for Group Expense Splitting (Feature 10)
 * Uses integer paise arithmetic to avoid floating-point errors.
 * Includes deterministic rounding remainders and minimal-transaction settlement.
 */

// Helper to convert rupees to integer paise
export function toPaise(rupees) {
  const num = parseFloat(rupees);
  if (isNaN(num)) return 0;
  return Math.round(num * 100);
}

// Helper to convert integer paise back to rupee float
export function toRupees(paise) {
  return paise / 100;
}

/**
 * Validates an expense object before adding or updating
 */
export function validateExpense(expense, availableTravellers = []) {
  if (!expense) return { valid: false, error: 'No expense data provided.' };
  
  const desc = (expense.description || '').trim();
  if (!desc) {
    return { valid: false, error: 'Please enter an expense description.' };
  }

  const amount = parseFloat(expense.amount);
  if (isNaN(amount) || amount <= 0) {
    return { valid: false, error: 'Expense amount must be a positive number greater than zero.' };
  }

  if (amount > 10000000) {
    return { valid: false, error: 'Amount exceeds maximum permitted limit (₹1 Crore).' };
  }

  // Validate Payers
  const payers = expense.payers || [];
  if (payers.length === 0) {
    return { valid: false, error: 'At least one payer must be specified.' };
  }

  const totalPaise = toPaise(amount);
  let payersSumPaise = 0;
  for (const p of payers) {
    if (!availableTravellers.some((t) => t.id === p.travellerId)) {
      return { valid: false, error: `Payer "${p.travellerName || p.travellerId}" is not in the traveller list.` };
    }
    const pAmt = parseFloat(p.amount);
    if (isNaN(pAmt) || pAmt < 0) {
      return { valid: false, error: `Invalid payment contribution for ${p.travellerName || p.travellerId}.` };
    }
    payersSumPaise += toPaise(pAmt);
  }

  if (Math.abs(payersSumPaise - totalPaise) > 1) { // 1 paise tolerance
    const diff = (totalPaise - payersSumPaise) / 100;
    return {
      valid: false,
      error: `Payer contributions (₹${(payersSumPaise / 100).toFixed(2)}) do not match total amount (₹${amount.toFixed(2)}). Difference: ₹${diff.toFixed(2)}`
    };
  }

  // Validate Split method
  const splitMethod = expense.splitMethod || 'equal'; // 'equal', 'selected', 'custom', 'percentage', 'shares'
  const participants = expense.participants || [];

  if (participants.length === 0) {
    return { valid: false, error: 'At least one participant must be selected to share the expense.' };
  }

  for (const part of participants) {
    if (!availableTravellers.some((t) => t.id === part.travellerId)) {
      return { valid: false, error: `Participant is not in the traveller list.` };
    }
  }

  if (splitMethod === 'custom') {
    let customSumPaise = 0;
    for (const part of participants) {
      const amt = parseFloat(part.amount);
      if (isNaN(amt) || amt < 0) {
        return { valid: false, error: `Invalid custom split amount for participant.` };
      }
      customSumPaise += toPaise(amt);
    }
    if (Math.abs(customSumPaise - totalPaise) > 1) {
      const diff = (totalPaise - customSumPaise) / 100;
      return {
        valid: false,
        error: `Custom split amounts (₹${(customSumPaise / 100).toFixed(2)}) must equal total (₹${amount.toFixed(2)}). Difference: ₹${diff.toFixed(2)}`
      };
    }
  }

  if (splitMethod === 'percentage') {
    let pctSum = 0;
    for (const part of participants) {
      const pct = parseFloat(part.percentage);
      if (isNaN(pct) || pct < 0) {
        return { valid: false, error: `Invalid percentage for participant.` };
      }
      pctSum += pct;
    }
    if (Math.abs(pctSum - 100) > 0.01) {
      return {
        valid: false,
        error: `Percentages must add up to exactly 100% (currently ${pctSum.toFixed(1)}%). Difference: ${(100 - pctSum).toFixed(1)}%`
      };
    }
  }

  if (splitMethod === 'shares') {
    let sharesSum = 0;
    for (const part of participants) {
      const s = parseInt(part.shares, 10);
      if (isNaN(s) || s < 1) {
        return { valid: false, error: `Each participant must have at least 1 share.` };
      }
      sharesSum += s;
    }
    if (sharesSum === 0) {
      return { valid: false, error: 'Total shares must be greater than zero.' };
    }
  }

  return { valid: true };
}

/**
 * Calculates deterministic shares in paise for an expense
 */
export function calculateExpenseShares(expense) {
  const totalPaise = toPaise(expense.amount);
  const participants = expense.participants || [];
  const splitMethod = expense.splitMethod || 'equal';
  const sharesMap = {}; // travellerId -> paise owed

  if (participants.length === 0 || totalPaise <= 0) {
    return sharesMap;
  }

  if (splitMethod === 'equal' || splitMethod === 'selected') {
    const count = participants.length;
    const baseShare = Math.floor(totalPaise / count);
    let remainder = totalPaise % count;

    participants.forEach((p, idx) => {
      // Deterministically allocate 1 remainder paise to first N participants
      const extra = idx < remainder ? 1 : 0;
      sharesMap[p.travellerId] = baseShare + extra;
    });
  } else if (splitMethod === 'custom') {
    participants.forEach((p) => {
      sharesMap[p.travellerId] = toPaise(p.amount);
    });
  } else if (splitMethod === 'percentage') {
    let distributed = 0;
    participants.forEach((p, idx) => {
      if (idx === participants.length - 1) {
        // Last participant absorbs any rounding remainder
        sharesMap[p.travellerId] = totalPaise - distributed;
      } else {
        const pct = parseFloat(p.percentage) || 0;
        const paise = Math.round((totalPaise * pct) / 100);
        sharesMap[p.travellerId] = paise;
        distributed += paise;
      }
    });
  } else if (splitMethod === 'shares') {
    const totalShares = participants.reduce((sum, p) => sum + (parseInt(p.shares, 10) || 1), 0);
    let distributed = 0;
    participants.forEach((p, idx) => {
      if (idx === participants.length - 1) {
        sharesMap[p.travellerId] = totalPaise - distributed;
      } else {
        const s = parseInt(p.shares, 10) || 1;
        const paise = Math.floor((totalPaise * s) / totalShares);
        sharesMap[p.travellerId] = paise;
        distributed += paise;
      }
    });
    // Check if remainder remains
    const remainder = totalPaise - Object.values(sharesMap).reduce((a, b) => a + b, 0);
    if (remainder > 0 && participants[0]) {
      sharesMap[participants[0].travellerId] += remainder;
    }
  }

  return sharesMap;
}

/**
 * Calculates per-person balances and minimal transaction settlements
 */
export function calculateGroupBalances(travellers = [], expenses = []) {
  const balances = {}; // travellerId -> { paidPaise, owedPaise, netPaise }

  travellers.forEach((t) => {
    balances[t.id] = {
      travellerId: t.id,
      travellerName: t.name,
      paidPaise: 0,
      owedPaise: 0,
      netPaise: 0
    };
  });

  expenses.forEach((expense) => {
    // Accumulate amounts paid
    (expense.payers || []).forEach((payer) => {
      if (balances[payer.travellerId]) {
        balances[payer.travellerId].paidPaise += toPaise(payer.amount);
      }
    });

    // Accumulate amounts owed
    const sharesMap = calculateExpenseShares(expense);
    Object.entries(sharesMap).forEach(([tId, paise]) => {
      if (balances[tId]) {
        balances[tId].owedPaise += paise;
      }
    });
  });

  // Calculate Net balance: paid - owed
  // Positive = is owed money (creditor)
  // Negative = owes money (debtor)
  Object.values(balances).forEach((b) => {
    b.netPaise = b.paidPaise - b.owedPaise;
    b.paidINR = toRupees(b.paidPaise);
    b.owedINR = toRupees(b.owedPaise);
    b.netINR = toRupees(b.netPaise);
  });

  // Minimal Transactions Settlement Algorithm (Greedy Debt Resolution)
  const debtors = [];
  const creditors = [];

  Object.values(balances).forEach((b) => {
    if (b.netPaise < 0) {
      debtors.push({ id: b.travellerId, name: b.travellerName, amount: -b.netPaise });
    } else if (b.netPaise > 0) {
      creditors.push({ id: b.travellerId, name: b.travellerName, amount: b.netPaise });
    }
  });

  // Sort descending by magnitude to minimize transactions
  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const settlements = [];
  let dIdx = 0;
  let cIdx = 0;

  while (dIdx < debtors.length && cIdx < creditors.length) {
    const debtor = debtors[dIdx];
    const creditor = creditors[cIdx];

    const settlePaise = Math.min(debtor.amount, creditor.amount);

    if (settlePaise > 0) {
      settlements.push({
        fromId: debtor.id,
        fromName: debtor.name,
        toId: creditor.id,
        toName: creditor.name,
        amountINR: toRupees(settlePaise),
        amountPaise: settlePaise
      });

      debtor.amount -= settlePaise;
      creditor.amount -= settlePaise;
    }

    if (debtor.amount === 0) dIdx++;
    if (creditor.amount === 0) cIdx++;
  }

  const totalExpensePaise = expenses.reduce((sum, e) => sum + toPaise(e.amount), 0);

  return {
    balances: Object.values(balances),
    settlements,
    totalExpenseINR: toRupees(totalExpensePaise),
    isAllSettled: settlements.length === 0
  };
}
