/**
 * Trip Notes Component (Feature 3 & 7)
 * Autosaving textarea with visible save status indicator
 */

import { useState } from 'react';
import './TripNotes.css';

export default function TripNotes({ notes = '', onUpdateNotes }) {
  const [localText, setLocalText] = useState(notes);
  const [prevNotes, setPrevNotes] = useState(notes);
  const [saveStatus, setSaveStatus] = useState('Saved');

  if (notes !== prevNotes) {
    setPrevNotes(notes);
    setLocalText(notes);
  }

  const handleChange = (e) => {
    const val = e.target.value;
    setLocalText(val);
    setSaveStatus('Saving...');

    // Debounce save (400ms)
    const timeout = setTimeout(() => {
      onUpdateNotes(val);
      setSaveStatus('Saved to device ✓');
    }, 400);

    return () => clearTimeout(timeout);
  };

  return (
    <div className="trip-notes-card">
      <div className="trip-notes-header">
        <div>
          <h4 className="trip-notes-title">Personal Trip Notes & Reminders</h4>
          <span className="trip-notes-sub">
            Private notes saved exclusively to your device storage.
          </span>
        </div>
        <span className={`save-status-badge ${saveStatus.includes('✓') ? 'status-saved' : 'status-saving'}`}>
          {saveStatus}
        </span>
      </div>

      <textarea
        className="form-control trip-notes-textarea"
        rows="8"
        placeholder="Write packing reminders, driver contacts, hotel confirmation codes, camera battery charges, or restaurant recommendations..."
        value={localText}
        onChange={handleChange}
      />
    </div>
  );
}
