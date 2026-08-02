'use client';
import { useUI } from '../lib/UIContext';

export default function Toast() {
  const { toastMsg, toastShown } = useUI();
  return (
    <div className={`toast${toastShown ? ' show' : ''}`}>
      <i className="fas fa-check-circle"></i> <span>{toastMsg}</span>
    </div>
  );
}
