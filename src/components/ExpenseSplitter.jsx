/**
 * Budget-Sharing Calculator & Group Expense Splitter (Feature 10)
 * Multiple payers, unequal contributions, 5 split modes, integer paise arithmetic,
 * minimal transaction settlements, and copyable summary.
 */

import { useState } from 'react';
import {
  calculateGroupBalances,
  validateExpense
} from '../utils/splitExpenses.js';
import { formatINR } from '../utils/format.js';
import { calculateTripBudget } from '../utils/budget.js';
import { generateUniqueId } from '../utils/storage.js';
import './ExpenseSplitter.css';

export default function ExpenseSplitter({
  trip,
  onUpdateTripExpenses,
  onUpdateTravellers
}) {
  const {
    travellers = 2,
    travellerNames = ['Aarav', 'Meera'],
    expenses = [],
    destinations = [],
    days = []
  } = trip;

  // Build traveller list objects
  const travellerList = Array.from({ length: travellers }, (_, i) => ({
    id: `t-${i + 1}`,
    name: travellerNames[i] || `Traveller ${i + 1}`
  }));

  // Local state for Add Expense form
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState(null);

  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Accommodation');
  const [primaryPayerId, setPrimaryPayerId] = useState(travellerList[0]?.id || 't-1');
  const [isMultiplePayers, setIsMultiplePayers] = useState(false);
  const [payerContributions, setPayerContributions] = useState({}); // tId -> amount

  const [splitMethod, setSplitMethod] = useState('equal'); // 'equal', 'selected', 'custom', 'percentage', 'shares'
  const [selectedParticipantIds, setSelectedParticipantIds] = useState(travellerList.map((t) => t.id));
  const [customAmounts, setCustomAmounts] = useState({}); // tId -> amount
  const [customPercentages, setCustomPercentages] = useState({}); // tId -> pct
  const [customShares, setCustomShares] = useState({}); // tId -> shares

  const [formError, setFormError] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  // Edit traveller names state
  const [editingNames, setEditingNames] = useState(false);
  const [localNames, setLocalNames] = useState([...travellerNames]);

  // Run calculation engine
  const calculation = calculateGroupBalances(travellerList, expenses);

  const openNewExpenseModal = () => {
    setEditingExpenseId(null);
    setDesc('');
    setAmount('');
    setCategory('Accommodation');
    setPrimaryPayerId(travellerList[0]?.id || 't-1');
    setIsMultiplePayers(false);
    setPayerContributions({});
    setSplitMethod('equal');
    setSelectedParticipantIds(travellerList.map((t) => t.id));
    setCustomAmounts({});
    setCustomPercentages({});
    setCustomShares({});
    setFormError('');
    setIsAddFormOpen(true);
  };

  const handleSaveExpense = (e) => {
    e.preventDefault();
    setFormError('');

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setFormError('Please enter a valid positive expense amount.');
      return;
    }

    // Build Payers array
    const defaultPayer = travellerList.find((t) => t.id === primaryPayerId) || travellerList[0];
    const payers = !isMultiplePayers
      ? [{ travellerId: defaultPayer.id, travellerName: defaultPayer.name, amount: parsedAmount }]
      : travellerList.map((t) => ({
          travellerId: t.id,
          travellerName: t.name,
          amount: parseFloat(payerContributions[t.id]) || 0
        })).filter((p) => p.amount > 0);

    // Build Participants array
    let participants = [];
    if (splitMethod === 'equal') {
      participants = travellerList.map((t) => ({
        travellerId: t.id,
        travellerName: t.name
      }));
    } else if (splitMethod === 'selected') {
      participants = travellerList
        .filter((t) => selectedParticipantIds.includes(t.id))
        .map((t) => ({
          travellerId: t.id,
          travellerName: t.name
        }));
    } else if (splitMethod === 'custom') {
      participants = travellerList.map((t) => ({
        travellerId: t.id,
        travellerName: t.name,
        amount: parseFloat(customAmounts[t.id]) || 0
      }));
    } else if (splitMethod === 'percentage') {
      participants = travellerList.map((t) => ({
        travellerId: t.id,
        travellerName: t.name,
        percentage: parseFloat(customPercentages[t.id]) || 0
      }));
    } else if (splitMethod === 'shares') {
      participants = travellerList.map((t) => ({
        travellerId: t.id,
        travellerName: t.name,
        shares: parseInt(customShares[t.id], 10) || 1
      }));
    }

    const expenseCandidate = {
      id: editingExpenseId || generateUniqueId('exp'),
      description: desc.trim(),
      amount: parsedAmount,
      category,
      payers,
      splitMethod,
      participants
    };

    const validation = validateExpense(expenseCandidate, travellerList);
    if (!validation.valid) {
      setFormError(validation.error);
      return;
    }

    const updatedExpenses = editingExpenseId
      ? expenses.map((exp) => (exp.id === editingExpenseId ? expenseCandidate : exp))
      : [expenseCandidate, ...expenses];

    onUpdateTripExpenses(updatedExpenses);
    setIsAddFormOpen(false);
  };

  const handleDeleteExpense = (id) => {
    onUpdateTripExpenses(expenses.filter((e) => e.id !== id));
  };

  const handleImportEstimatedCosts = () => {
    const allActivities = days.flatMap((d) => d.activities || []);
    const budget = calculateTripBudget({
      destinations,
      daysCount: days.length || 1,
      travellers,
      activities: allActivities
    });

    const defaultPayer = travellerList[0] || { id: 't-1', name: 'Traveller 1' };
    const allParticipants = travellerList.map((t) => ({ travellerId: t.id, travellerName: t.name }));

    const imported = [
      {
        id: generateUniqueId('exp-import'),
        description: 'Estimated Accommodation (Auto-Imported)',
        amount: budget.categories.accommodation.amount,
        category: 'Accommodation',
        payers: [{ travellerId: defaultPayer.id, travellerName: defaultPayer.name, amount: budget.categories.accommodation.amount }],
        splitMethod: 'equal',
        participants: allParticipants
      },
      {
        id: generateUniqueId('exp-import'),
        description: 'Estimated Food & Dining (Auto-Imported)',
        amount: budget.categories.food.amount,
        category: 'Food',
        payers: [{ travellerId: defaultPayer.id, travellerName: defaultPayer.name, amount: budget.categories.food.amount }],
        splitMethod: 'equal',
        participants: allParticipants
      },
      {
        id: generateUniqueId('exp-import'),
        description: 'Estimated Local Transport (Auto-Imported)',
        amount: budget.categories.transport.amount,
        category: 'Transport',
        payers: [{ travellerId: defaultPayer.id, travellerName: defaultPayer.name, amount: budget.categories.transport.amount }],
        splitMethod: 'equal',
        participants: allParticipants
      }
    ];

    onUpdateTripExpenses([...imported, ...expenses]);
  };

  const handleSaveTravellerNames = () => {
    onUpdateTravellers(localNames);
    setEditingNames(false);
  };

  const handleCopySettlements = () => {
    let summary = `TravelTales Settlement Summary for ${trip.name || 'Trip'}\n`;
    summary += `Total Expenses: ${formatINR(calculation.totalExpenseINR)}\n\n`;
    if (calculation.isAllSettled) {
      summary += `All expenses are fully settled! Zero outstanding balances.\n`;
    } else {
      summary += `Who Owes Whom:\n`;
      calculation.settlements.forEach((s) => {
        summary += `- ${s.fromName} pays ${s.toName}: ${formatINR(s.amountINR)}\n`;
      });
    }

    navigator.clipboard.writeText(summary).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2500);
    });
  };

  return (
    <div className="expense-splitter-container" aria-label="Group Expense Splitter">
      {/* Top Header & Overview */}
      <div className="splitter-header-card">
        <div className="splitter-title-wrap">
          <h3 className="splitter-title">Group Expense Splitter</h3>
          <span className="splitter-sub">
            Track who paid, split equally or custom, and resolve balances with minimal transactions.
          </span>
        </div>

        <div className="splitter-header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setEditingNames(!editingNames)}
          >
            👥 Edit Travellers ({travellers})
          </button>
          <button
            type="button"
            className="btn btn-emerald btn-sm"
            onClick={openNewExpenseModal}
          >
            + Add Expense
          </button>
        </div>
      </div>

      {/* Editable Traveller Names Drawer */}
      {editingNames && (
        <div className="traveller-edit-drawer">
          <h5 className="drawer-title">Custom Traveller Names:</h5>
          <div className="names-grid">
            {travellerList.map((t, idx) => (
              <div key={t.id} className="name-input-group">
                <label className="name-label">Traveller {idx + 1}:</label>
                <input
                  type="text"
                  className="form-control"
                  value={localNames[idx] || ''}
                  onChange={(e) => {
                    const copy = [...localNames];
                    copy[idx] = e.target.value;
                    setLocalNames(copy);
                  }}
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleSaveTravellerNames}
          >
            Save Names
          </button>
        </div>
      )}

      {/* Per-Person Balances Grid */}
      <div className="balances-grid">
        {calculation.balances.map((b) => (
          <div
            key={b.travellerId}
            className={`balance-card ${b.netINR > 0 ? 'card-creditor' : b.netINR < 0 ? 'card-debtor' : 'card-settled'}`}
          >
            <div className="balance-card-header">
              <span className="balance-name">{b.travellerName}</span>
              <span className="balance-net-tag">
                {b.netINR > 0 ? 'Gets Back' : b.netINR < 0 ? 'Owes' : 'Settled'}
              </span>
            </div>
            <div className="balance-net-amount">
              {formatINR(Math.abs(b.netINR))}
            </div>
            <div className="balance-stats-row">
              <span>Paid: {formatINR(b.paidINR)}</span>
              <span>Share: {formatINR(b.owedINR)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Settlement Section ("Who Owes Whom") */}
      <div className="settlement-summary-card">
        <div className="settlement-header">
          <div>
            <h4 className="settlement-title">Who Owes Whom (Minimal Settlement)</h4>
            <span className="settlement-subtitle">
              Greedy resolution algorithm minimizes physical cash/UPI transfers between friends.
            </span>
          </div>

          <div className="settlement-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleCopySettlements}
            >
              {copySuccess ? 'Copied to Clipboard! ✓' : '📋 Copy Settlement'}
            </button>
          </div>
        </div>

        {calculation.isAllSettled ? (
          <div className="all-settled-state">
            <span className="all-settled-icon">🎉</span>
            <strong>All Settled!</strong>
            <p>Every traveller has paid exactly their fair share. No outstanding transfers needed.</p>
          </div>
        ) : (
          <div className="settlement-list">
            {calculation.settlements.map((s, idx) => (
              <div key={idx} className="settlement-item-row">
                <span className="debtor-badge">{s.fromName}</span>
                <span className="settle-arrow">pays</span>
                <span className="creditor-badge">{s.toName}</span>
                <span className="settle-amount">{formatINR(s.amountINR)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Expenses History List & Quick Import */}
      <div className="expenses-history-card">
        <div className="history-header">
          <div>
            <h4 className="history-title">Recorded Expenses ({expenses.length})</h4>
            <span className="history-total">Total Shared: {formatINR(calculation.totalExpenseINR)}</span>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm import-costs-btn"
            onClick={handleImportEstimatedCosts}
            title="Import stay, food, and transit estimates as baseline expenses"
          >
            📥 Import Trip Estimates as Expenses
          </button>
        </div>

        {expenses.length > 0 ? (
          <div className="expenses-table-wrap">
            <table className="expenses-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Paid By</th>
                  <th>Split Mode</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp) => (
                  <tr key={exp.id}>
                    <td><strong>{exp.description}</strong></td>
                    <td><span className="badge badge-cultural">{exp.category}</span></td>
                    <td><span className="table-amount">{formatINR(exp.amount)}</span></td>
                    <td>
                      {(exp.payers || []).map((p) => `${p.travellerName} (${formatINR(p.amount)})`).join(', ')}
                    </td>
                    <td><span className="split-mode-pill">{exp.splitMethod}</span></td>
                    <td>
                      <button
                        type="button"
                        className="btn-delete-exp"
                        onClick={() => handleDeleteExpense(exp.id)}
                        title="Delete expense"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-expenses-state">
            <p>No expenses added yet. Click <strong>"+ Add Expense"</strong> or <strong>"Import Trip Estimates"</strong>.</p>
          </div>
        )}
      </div>

      {/* Add / Edit Expense Modal */}
      {isAddFormOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddFormOpen(false)}>
          <div className="expense-modal-box" onClick={(e) => e.stopPropagation()}>
            <h4 className="expense-modal-title">
              {editingExpenseId ? 'Edit Group Expense' : 'Add New Expense'}
            </h4>

            {formError && <div className="form-error-alert">{formError}</div>}

            <form onSubmit={handleSaveExpense} className="expense-form">
              <div className="form-group">
                <label className="form-label" htmlFor="expDescInput">Description *</label>
                <input
                  id="expDescInput"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Dinner at Chotiwala, Agra Fort Cabs, Hotel Room"
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  required
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="expAmtInput">Total Amount (₹) *</label>
                  <input
                    id="expAmtInput"
                    type="number"
                    min="1"
                    step="1"
                    className="form-control"
                    placeholder="2500"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="expCatSelect">Category</label>
                  <select
                    id="expCatSelect"
                    className="form-control"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Accommodation">Accommodation</option>
                    <option value="Food">Food & Dining</option>
                    <option value="Transport">Local Transport</option>
                    <option value="Tickets">Entry Tickets & Sightseeing</option>
                    <option value="Other">Other / Miscellaneous</option>
                  </select>
                </div>
              </div>

              {/* Who Paid Section */}
              <div className="form-group">
                <div className="payer-toggle-row">
                  <label className="form-label mb-0">Who Paid?</label>
                  <button
                    type="button"
                    className="toggle-text-btn"
                    onClick={() => setIsMultiplePayers(!isMultiplePayers)}
                  >
                    {isMultiplePayers ? 'Switch to Single Payer' : 'Multiple People Paid (Unequal)'}
                  </button>
                </div>

                {!isMultiplePayers ? (
                  <select
                    className="form-control"
                    value={primaryPayerId}
                    onChange={(e) => setPrimaryPayerId(e.target.value)}
                  >
                    {travellerList.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                ) : (
                  <div className="multiple-payers-inputs">
                    {travellerList.map((t) => (
                      <div key={t.id} className="multi-payer-row">
                        <span className="multi-payer-name">{t.name}:</span>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          placeholder="₹ 0"
                          className="form-control form-control-sm"
                          value={payerContributions[t.id] || ''}
                          onChange={(e) => {
                            setPayerContributions({
                              ...payerContributions,
                              [t.id]: e.target.value
                            });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Split Mode Selector */}
              <div className="form-group">
                <label className="form-label" htmlFor="splitMethodSelect">Split Method</label>
                <select
                  id="splitMethodSelect"
                  className="form-control"
                  value={splitMethod}
                  onChange={(e) => setSplitMethod(e.target.value)}
                >
                  <option value="equal">Equally Among All Travellers</option>
                  <option value="selected">Equally Among Selected People Only</option>
                  <option value="custom">Custom Exact Amounts (₹)</option>
                  <option value="percentage">By Percentages (%)</option>
                  <option value="shares">By Shares / Ratios</option>
                </select>
              </div>

              {/* Dynamic Split Inputs */}
              {splitMethod === 'selected' && (
                <div className="participants-checkboxes-box">
                  <span className="small-label">Select who is included in this expense:</span>
                  <div className="checkboxes-row">
                    {travellerList.map((t) => (
                      <label key={t.id} className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={selectedParticipantIds.includes(t.id)}
                          onChange={() => {
                            if (selectedParticipantIds.includes(t.id)) {
                              setSelectedParticipantIds(selectedParticipantIds.filter((id) => id !== t.id));
                            } else {
                              setSelectedParticipantIds([...selectedParticipantIds, t.id]);
                            }
                          }}
                        />
                        {t.name}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {splitMethod === 'custom' && (
                <div className="custom-split-inputs-box">
                  <span className="small-label">Enter exact amount owed by each person (must equal total ₹{amount || 0}):</span>
                  {travellerList.map((t) => (
                    <div key={t.id} className="custom-split-row">
                      <span>{t.name}:</span>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="₹ 0"
                        className="form-control form-control-sm"
                        value={customAmounts[t.id] || ''}
                        onChange={(e) => {
                          setCustomAmounts({
                            ...customAmounts,
                            [t.id]: e.target.value
                          });
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {splitMethod === 'percentage' && (
                <div className="custom-split-inputs-box">
                  <span className="small-label">Enter percentage split (must add up to 100%):</span>
                  {travellerList.map((t) => (
                    <div key={t.id} className="custom-split-row">
                      <span>{t.name}:</span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        placeholder="0 %"
                        className="form-control form-control-sm"
                        value={customPercentages[t.id] || ''}
                        onChange={(e) => {
                          setCustomPercentages({
                            ...customPercentages,
                            [t.id]: e.target.value
                          });
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {splitMethod === 'shares' && (
                <div className="custom-split-inputs-box">
                  <span className="small-label">Enter shares (e.g. 1, 2, 3 shares):</span>
                  {travellerList.map((t) => (
                    <div key={t.id} className="custom-split-row">
                      <span>{t.name}:</span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        placeholder="1 share"
                        className="form-control form-control-sm"
                        value={customShares[t.id] || ''}
                        onChange={(e) => {
                          setCustomShares({
                            ...customShares,
                            [t.id]: e.target.value
                          });
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="expense-form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsAddFormOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-emerald">
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
