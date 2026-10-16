/**
 * Toast Notification System for TravelTales
 * Keyboard accessible, screen-reader announced with aria-live="polite"
 */

import { useTravel } from '../context/travelContextBase.js';
import './Toast.css';

export default function Toast() {
  const { toasts } = useTravel();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container" role="region" aria-live="polite" aria-label="Notifications">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item toast-${toast.type}`}>
          <span className="toast-icon">
            {toast.type === 'success' && '✓'}
            {toast.type === 'warning' && '⚠'}
            {toast.type === 'error' && '✕'}
            {toast.type === 'info' && 'ℹ'}
          </span>
          <span className="toast-message">{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
