import React, { useState } from 'react';
import { Plus, Trash2, ArrowRight } from 'lucide-react';
import { Card, Button, ParticipantAvatar } from '../components/GlassUI';
import { AVATAR_COLORS } from '../utils/constants';

export const StepGroupBuilder = ({ bill, onChange, onNext, showToast }) => {
  const [newPersonName, setNewPersonName] = useState('');

  const handleAddParticipant = (e) => {
    e.preventDefault();
    const trimmed = newPersonName.trim();
    if (!trimmed) {
      showToast('Please enter a participant name first.', 'error');
      return;
    }
    const nextColor = bill.participants.length % AVATAR_COLORS.length;
    const updated = [
      ...bill.participants,
      {
        id: 'p-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        name: trimmed,
        colorIndex: nextColor
      }
    ];
    onChange({ ...bill, participants: updated });
    setNewPersonName('');
  };

  const handleUpdateParticipant = (id, updates) => {
    const updated = bill.participants.map((p) => (p.id === id ? { ...p, ...updates } : p));
    onChange({ ...bill, participants: updated });
  };

  const handleRemoveParticipant = (id) => {
    if (bill.participants.length <= 2) {
      showToast('You need at least 2 people to split a bill.', 'error');
      return;
    }
    const updatedParticipants = bill.participants.filter((p) => p.id !== id);
    const updatedItems = bill.items.map((item) => ({
      ...item,
      assignedTo: item.assignedTo.filter((pid) => pid !== id)
    }));
    const updatedPayments = bill.payments.filter((pay) => pay.participantId !== id);
    onChange({
      ...bill,
      participants: updatedParticipants,
      items: updatedItems,
      payments: updatedPayments
    });
  };

  const handleContinue = () => {
    const validParticipants = bill.participants.filter((p) => p.name.trim().length > 0);
    if (validParticipants.length < 2) {
      showToast('Please enter names for at least 2 participants.', 'error');
      return;
    }
    onChange({
      ...bill,
      groupName: bill.groupName.trim() || 'Group Expense',
      participants: validParticipants.map((p) => ({ ...p, name: p.name.trim() }))
    });
    onNext();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-step-enter">
      <div className="space-y-1.5">
        <span className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-[#7DD3FC]">
          Step 1 of 5
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
          Who is splitting this bill?
        </h2>
        <p className="text-sm text-slate-600 dark:text-[#A1A1B5]">
          Name your outing and add everyone who shared the table or expense.
        </p>
      </div>

      <Card elevated className="space-y-6">
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-800 dark:text-[#F8FAFC]">
            Bill / Group Title
          </label>
          <input
            type="text"
            placeholder="e.g., Saturday Dinner at Burma Burma, Goa Trip Lunch..."
            value={bill.groupName}
            onChange={(e) => onChange({ ...bill, groupName: e.target.value })}
            className="glass-input w-full px-4 py-3 rounded-xl text-sm"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-semibold text-slate-800 dark:text-[#F8FAFC]">
              Participants ({bill.participants.length})
            </label>
            <span className="text-xs text-slate-500 dark:text-[#A1A1B5]">Tap avatar to cycle glow</span>
          </div>

          <div className="space-y-2.5">
            {bill.participants.map((p, idx) => (
              <div
                key={p.id}
                className="flex items-center gap-3 p-2.5 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/50 dark:bg-white/[0.03] focus-within:border-violet-400/60 transition-colors"
              >
                <button
                  type="button"
                  onClick={() =>
                    handleUpdateParticipant(p.id, {
                      colorIndex: ((p.colorIndex ?? idx) + 1) % AVATAR_COLORS.length
                    })
                  }
                  className="cursor-pointer transition-transform hover:scale-105 active:scale-95"
                  title="Change avatar color"
                >
                  <ParticipantAvatar name={p.name || `P${idx + 1}`} colorIndex={p.colorIndex ?? idx} size="md" />
                </button>

                <input
                  type="text"
                  placeholder={`Person ${idx + 1} name`}
                  value={p.name}
                  onChange={(e) => handleUpdateParticipant(p.id, { name: e.target.value })}
                  className="flex-1 bg-transparent px-2 py-1.5 text-sm font-medium text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 dark:placeholder:text-[#71718A] focus:outline-none"
                />

                {bill.participants.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveParticipant(p.id)}
                    className="p-2 text-slate-400 hover:text-[#FDA4AF] hover:bg-rose-500/15 rounded-lg transition-colors cursor-pointer"
                    title="Remove participant"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleAddParticipant} className="flex items-center gap-2.5 pt-2">
            <input
              type="text"
              placeholder="Add another person's name..."
              value={newPersonName}
              onChange={(e) => setNewPersonName(e.target.value)}
              className="glass-input flex-1 px-4 py-3 rounded-xl text-sm"
            />
            <Button type="submit" variant="secondary" className="px-4 py-3">
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </Button>
          </form>
        </div>
      </Card>

      <div className="flex justify-end pt-1">
        <Button size="lg" onClick={handleContinue} className="w-full sm:w-auto">
          <span>Next: Add Bill Items</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};