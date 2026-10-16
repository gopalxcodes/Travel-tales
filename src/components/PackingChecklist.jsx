/**
 * Packing Checklist Component (Feature 3 & 5)
 * Progress indicator, category groupings, item completion, add & delete custom items
 */

import { useState } from 'react';
import './PackingChecklist.css';

export default function PackingChecklist({ items = [], onUpdateItems }) {
  const [newItemText, setNewItemText] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('Clothing');

  const totalCount = items.length;
  const completedCount = items.filter((i) => i.completed).length;
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const toggleItem = (itemId) => {
    const updated = items.map((i) =>
      i.id === itemId ? { ...i, completed: !i.completed } : i
    );
    onUpdateItems(updated);
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItemText.trim()) return;

    const newItem = {
      id: `pack-${Date.now()}`,
      text: newItemText.trim(),
      category: newItemCategory,
      completed: false
    };

    onUpdateItems([...items, newItem]);
    setNewItemText('');
  };

  const handleDeleteItem = (itemId) => {
    onUpdateItems(items.filter((i) => i.id !== itemId));
  };

  // Group items by category
  const categories = ['Documents', 'Clothing', 'Toiletries', 'Electronics', 'Medicines', 'Other'];
  const grouped = {};
  categories.forEach((c) => (grouped[c] = []));
  items.forEach((item) => {
    const cat = grouped[item.category] ? item.category : 'Other';
    grouped[cat].push(item);
  });

  return (
    <div className="checklist-container">
      {/* Progress Header */}
      <div className="checklist-header">
        <div>
          <h3 className="checklist-title">Packing Checklist</h3>
          <span className="checklist-count">
            {completedCount} of {totalCount} items packed ({percentage}%)
          </span>
        </div>
        <div className="checklist-progress-bar-wrap">
          <div className="checklist-progress-bar" style={{ width: `${percentage}%` }} />
        </div>
      </div>

      {/* Add Custom Item Form */}
      <form onSubmit={handleAddItem} className="checklist-add-form">
        <input
          type="text"
          className="form-control"
          placeholder="Add custom packing item (e.g. umbrella, tripod)..."
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
        />
        <select
          className="form-control checklist-cat-select"
          value={newItemCategory}
          onChange={(e) => setNewItemCategory(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button type="submit" className="btn btn-emerald btn-sm">
          + Add Item
        </button>
      </form>

      {/* Grouped Items List */}
      <div className="checklist-groups-stack">
        {categories.map((cat) => {
          const list = grouped[cat];
          if (!list || list.length === 0) return null;

          return (
            <div key={cat} className="checklist-group-card">
              <h5 className="checklist-group-title">{cat}</h5>
              <div className="checklist-items-grid">
                {list.map((item) => (
                  <label
                    key={item.id}
                    className={`checklist-item-row ${item.completed ? 'completed' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => toggleItem(item.id)}
                      className="checklist-checkbox"
                    />
                    <span className="checklist-item-text">{item.text}</span>
                    <button
                      type="button"
                      className="checklist-delete-btn"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDeleteItem(item.id);
                      }}
                      title="Remove item"
                    >
                      ✕
                    </button>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
