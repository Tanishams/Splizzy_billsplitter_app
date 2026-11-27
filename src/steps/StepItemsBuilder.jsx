import React, { useState, useEffect, useMemo } from 'react';
import { Camera, Plus, Check, Receipt, Edit3, Trash2, ArrowLeft, ArrowRight } from 'lucide-react';
import { Card, Button, ParticipantAvatar } from '../components/GlassUI';
import { ReceiptScannerModal } from '../components/ReceiptScannerModal';
import { rupeesToPaise, formatINR } from '../utils/settlementEngine';

export const StepItemsBuilder = ({ bill, onChange, onBack, onNext, showToast }) => {
  const allParticipantIds = useMemo(() => bill.participants.map((p) => p.id), [bill.participants]);

  const [itemName, setItemName] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [assignedTo, setAssignedTo] = useState(allParticipantIds);
  const [splitMethod, setSplitMethod] = useState('equal');
  const [customAmounts, setCustomAmounts] = useState({});
  const [customPercentages, setCustomPercentages] = useState({});
  const [editingItemId, setEditingItemId] = useState(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  useEffect(() => {
    if (!editingItemId) {
      setAssignedTo(allParticipantIds);
    }
  }, [allParticipantIds, editingItemId]);

  const resetForm = () => {
    setItemName('');
    setUnitPrice('');
    setQuantity('1');
    setAssignedTo(allParticipantIds);
    setSplitMethod('equal');
    setCustomAmounts({});
    setCustomPercentages({});
    setEditingItemId(null);
  };

  const toggleParticipantAssignment = (pid) => {
    setAssignedTo((prev) => (prev.includes(pid) ? prev.filter((id) => id !== pid) : [...prev, pid]));
  };

  const lineTotalRupees = (parseFloat(unitPrice) || 0) * (parseInt(quantity, 10) || 1);

  const handleSaveItem = (e) => {
    e.preventDefault();
    const trimmedName = itemName.trim();
    const priceNum = parseFloat(unitPrice);
    const qtyNum = parseInt(quantity, 10);

    if (!trimmedName) {
      showToast('Please enter an item name.', 'error');
      return;
    }
    if (isNaN(priceNum) || priceNum <= 0) {
      showToast('Please enter a valid price greater than ₹0.', 'error');
      return;
    }
    if (isNaN(qtyNum) || qtyNum < 1) {
      showToast('Quantity must be at least 1.', 'error');
      return;
    }
    if (assignedTo.length === 0) {
      showToast('Select at least one person who shared this item.', 'error');
      return;
    }

    const totalItemPaise = rupeesToPaise(priceNum) * qtyNum;

    if (splitMethod === 'custom_amount') {
      const sumCustomPaise = assignedTo.reduce((sum, id) => sum + rupeesToPaise(customAmounts[id] || 0), 0);
      if (Math.abs(sumCustomPaise - totalItemPaise) > 1) {
        showToast(
          `Custom amounts (${formatINR(sumCustomPaise)}) must equal item total (${formatINR(totalItemPaise)}).`,
          'error'
        );
        return;
      }
    }

    if (splitMethod === 'custom_percent') {
      const sumPercent = assignedTo.reduce((sum, id) => sum + (parseFloat(customPercentages[id]) || 0), 0);
      if (Math.abs(sumPercent - 100) > 0.1) {
        showToast(`Custom percentages must add up to 100% (currently ${sumPercent.toFixed(1)}%).`, 'error');
        return;
      }
    }

    const itemPayload = {
      id: editingItemId || 'item-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
      name: trimmedName,
      unitPrice: priceNum,
      quantity: qtyNum,
      assignedTo,
      splitMethod,
      customAmounts: splitMethod === 'custom_amount' ? { ...customAmounts } : {},
      customPercentages: splitMethod === 'custom_percent' ? { ...customPercentages } : {}
    };

    const updatedItems = editingItemId
      ? bill.items.map((it) => (it.id === editingItemId ? itemPayload : it))
      : [...bill.items, itemPayload];

    onChange({ ...bill, items: updatedItems });
    resetForm();
    showToast(editingItemId ? 'Item updated' : 'Item added to bill');
  };

  const handleEditItem = (item) => {
    setEditingItemId(item.id);
    setItemName(item.name);
    setUnitPrice(String(item.unitPrice));
    setQuantity(String(item.quantity));
    setAssignedTo(item.assignedTo);
    setSplitMethod(item.splitMethod || 'equal');
    setCustomAmounts(item.customAmounts || {});
    setCustomPercentages(item.customPercentages || {});
  };

  const handleDeleteItem = (id) => {
    onChange({ ...bill, items: bill.items.filter((it) => it.id !== id) });
    if (editingItemId === id) resetForm();
  };

  const handleQuickQtyChange = (id, delta) => {
    const updated = bill.items.map((it) => {
      if (it.id !== id) return it;
      const nextQty = Math.max(1, it.quantity + delta);
      return { ...it, quantity: nextQty };
    });
    onChange({ ...bill, items: updated });
  };

  const subtotalPaise = bill.items.reduce(
    (sum, it) => sum + rupeesToPaise(it.unitPrice) * Math.max(1, it.quantity),
    0
  );

  const handleContinue = () => {
    if (bill.items.length === 0) {
      showToast('Please add at least one bill item before continuing.', 'error');
      return;
    }
    const unassigned = bill.items.find((it) => !it.assignedTo || it.assignedTo.length === 0);
    if (unassigned) {
      showToast(`"${unassigned.name}" has no participants assigned.`, 'error');
      return;
    }
    onNext();
  };

  const handleConfirmScannedReceipt = ({ items: verifiedItems, merchantName, detectedTaxes }) => {
    const nextTaxes = { ...bill.taxes };
    if (detectedTaxes) {
      if (detectedTaxes.gstPercent > 0) nextTaxes.gstPercent = detectedTaxes.gstPercent;
      if (detectedTaxes.serviceChargeAmount > 0) {
        nextTaxes.serviceCharge = detectedTaxes.serviceChargeAmount;
        nextTaxes.serviceChargeType = 'flat';
      }
      if (detectedTaxes.tipAmount > 0) nextTaxes.tip = detectedTaxes.tipAmount;
      if (detectedTaxes.discountAmount > 0) {
        nextTaxes.discount = detectedTaxes.discountAmount;
        nextTaxes.discountType = 'flat';
      }
    }

    const nextGroupName =
      (!bill.groupName || bill.groupName === 'Group Expense') && merchantName
        ? merchantName
        : bill.groupName;

    onChange({
      ...bill,
      groupName: nextGroupName,
      items: [...bill.items, ...verifiedItems],
      taxes: nextTaxes
    });

    showToast(`Added ${verifiedItems.length} verified ${verifiedItems.length === 1 ? 'item' : 'items'} from receipt!`);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-step-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-[#7DD3FC]">
            Step 2 of 5
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
            Add dishes & shared items
          </h2>
          <p className="text-sm text-slate-600 dark:text-[#A1A1B5]">
            Scan a restaurant receipt or manually assign each item to the people who shared it.
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-end shrink-0">
          <Button variant="secondary" onClick={() => setIsScannerOpen(true)} className="border-[#A78BFA]/40">
            <Camera className="w-4 h-4 text-[#7DD3FC]" />
            <span>Scan Receipt</span>
          </Button>
          <div className="glass-surface px-4 py-2 rounded-2xl border-violet-400/30 text-right">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-violet-700 dark:text-[#7DD3FC] block">
              Items Subtotal
            </span>
            <span className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-[#F8FAFC] tabular-nums">
              {formatINR(subtotalPaise)}
            </span>
          </div>
        </div>
      </div>

      <Card elevated className="border-violet-400/30">
        <form onSubmit={handleSaveItem} className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-[#C4B5FD]">
              {editingItemId ? 'Editing Bill Item' : 'Add New Item'}
            </h3>
            {editingItemId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-slate-500 dark:text-[#A1A1B5] hover:text-white cursor-pointer"
              >
                Cancel edit
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#F8FAFC] mb-1.5">Item Name</label>
              <input
                type="text"
                placeholder="e.g., Paneer Tikka, Margherita Pizza..."
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#F8FAFC] mb-1.5">
                Unit Price (₹)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-slate-400 text-sm font-medium">₹</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(e.target.value)}
                  className="glass-input w-full pl-8 pr-3.5 py-2.5 rounded-xl text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-[#F8FAFC] mb-1.5">Qty</label>
              <input
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="glass-input w-full px-3 py-2.5 rounded-xl text-sm tabular-nums text-center"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-[#F8FAFC]">
                Shared by ({assignedTo.length} of {bill.participants.length})
              </label>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setAssignedTo(allParticipantIds)}
                  className="text-xs font-semibold text-violet-700 dark:text-[#7DD3FC] hover:underline cursor-pointer"
                >
                  Select Everyone
                </button>
                <span className="text-slate-300 dark:text-white/15">•</span>
                <button
                  type="button"
                  onClick={() => setAssignedTo([])}
                  className="text-xs font-medium text-slate-500 dark:text-[#A1A1B5] hover:text-white cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {bill.participants.map((p, idx) => {
                const selected = assignedTo.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleParticipantAssignment(p.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer min-h-[36px] ${
                      selected
                        ? 'bg-gradient-to-r from-[#A78BFA] to-[#7DD3FC] text-[#090B18] border-white/40 shadow-[0_0_16px_rgba(167,139,250,0.35)]'
                        : 'bg-white/60 dark:bg-white/[0.04] text-slate-700 dark:text-[#A1A1B5] border-slate-200 dark:border-white/12 hover:border-violet-400/50'
                    }`}
                  >
                    <ParticipantAvatar name={p.name} colorIndex={p.colorIndex ?? idx} size="xs" />
                    <span>{p.name}</span>
                    {selected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-[#A1A1B5] mr-1">Split method:</span>
              {[
                { id: 'equal', label: 'Equally' },
                { id: 'custom_amount', label: 'Custom Amounts (₹)' },
                { id: 'custom_percent', label: 'Percentages (%)' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSplitMethod(m.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    splitMethod === m.id
                      ? 'bg-[#C4B5FD] text-[#090B18] shadow-xs'
                      : 'bg-slate-200/70 dark:bg-white/[0.06] text-slate-600 dark:text-[#A1A1B5] hover:bg-white/10'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {splitMethod === 'custom_amount' && assignedTo.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-slate-100/70 dark:bg-[#090B18]/60 border border-slate-200 dark:border-white/10 space-y-2.5">
                <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-[#A1A1B5]">
                  <span>Enter exact rupee share per person</span>
                  <span className="tabular-nums font-semibold text-slate-800 dark:text-[#7DD3FC]">
                    Target: ₹{lineTotalRupees.toFixed(2)}
                  </span>
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  {assignedTo.map((pid) => {
                    const person = bill.participants.find((p) => p.id === pid);
                    return (
                      <div
                        key={pid}
                        className="flex items-center justify-between gap-2 bg-white/80 dark:bg-white/[0.04] p-2.5 rounded-xl border border-slate-200/80 dark:border-white/10"
                      >
                        <span className="text-xs font-semibold text-slate-700 dark:text-[#F8FAFC] truncate">
                          {person?.name}
                        </span>
                        <div className="relative">
                          <span className="absolute left-2.5 top-1.5 text-xs text-slate-400">₹</span>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            value={customAmounts[pid] ?? ''}
                            onChange={(e) => setCustomAmounts({ ...customAmounts, [pid]: e.target.value })}
                            className="glass-input w-24 pl-6 pr-2 py-1 text-right text-xs font-semibold tabular-nums rounded-lg"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {splitMethod === 'custom_percent' && assignedTo.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-slate-100/70 dark:bg-[#090B18]/60 border border-slate-200 dark:border-white/10 space-y-2.5">
                <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-[#A1A1B5]">
                  <span>Enter percentage share per person</span>
                  <span className="font-semibold text-slate-800 dark:text-[#7DD3FC]">Must equal 100%</span>
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  {assignedTo.map((pid) => {
                    const person = bill.participants.find((p) => p.id === pid);
                    return (
                      <div
                        key={pid}
                        className="flex items-center justify-between gap-2 bg-white/80 dark:bg-white/[0.04] p-2.5 rounded-xl border border-slate-200/80 dark:border-white/10"
                      >
                        <span className="text-xs font-semibold text-slate-700 dark:text-[#F8FAFC] truncate">
                          {person?.name}
                        </span>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="100"
                            placeholder="0"
                            value={customPercentages[pid] ?? ''}
                            onChange={(e) => setCustomPercentages({ ...customPercentages, [pid]: e.target.value })}
                            className="glass-input w-20 px-2 py-1 text-right text-xs font-semibold tabular-nums rounded-lg"
                          />
                          <span className="text-xs text-slate-400 font-medium">%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-1">
            <Button type="submit" className="w-full sm:w-auto">
              <Plus className="w-4 h-4" />
              <span>{editingItemId ? 'Update Item' : 'Add Item to Bill'}</span>
            </Button>
          </div>
        </form>
      </Card>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800 dark:text-[#F8FAFC]">
            Added Items ({bill.items.length})
          </h3>
        </div>

        {bill.items.length === 0 ? (
          <Card className="text-center py-12 border-dashed border-slate-300 dark:border-white/15">
            <div className="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-400/20 flex items-center justify-center mx-auto mb-3 text-violet-600 dark:text-[#C4B5FD]">
              <Receipt className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-800 dark:text-[#F8FAFC]">Your bill is empty</p>
            <p className="text-xs text-slate-500 dark:text-[#A1A1B5] mt-1 max-w-xs mx-auto">
              Add dishes, drinks, or shared items using the form above to start splitting.
            </p>
          </Card>
        ) : (
          <div className="space-y-2.5">
            {bill.items.map((item) => {
              const totalPaise = rupeesToPaise(item.unitPrice) * item.quantity;
              const assignedPeople = bill.participants.filter((p) => item.assignedTo.includes(p.id));
              const isEveryone = assignedPeople.length === bill.participants.length;

              return (
                <Card
                  key={item.id}
                  padding="p-4 sm:p-5"
                  className="hover:border-violet-400/40 dark:hover:border-[#A78BFA]/35 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900 dark:text-[#F8FAFC] text-sm sm:text-base">
                          {item.name}
                        </span>
                        {item.splitMethod !== 'equal' && (
                          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-700 dark:text-[#7DD3FC] border border-sky-400/25 font-bold">
                            {item.splitMethod === 'custom_amount' ? 'Custom ₹' : 'Custom %'}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {isEveryone ? (
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-700 dark:text-[#C4B5FD] font-semibold border border-violet-400/25">
                            Everyone ({assignedPeople.length})
                          </span>
                        ) : (
                          assignedPeople.map((p, idx) => (
                            <span
                              key={p.id}
                              className="inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-white/[0.07] text-slate-700 dark:text-[#F8FAFC]/90 font-medium"
                            >
                              <ParticipantAvatar name={p.name} colorIndex={p.colorIndex ?? idx} size="xs" />
                              <span>{p.name}</span>
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-200/60 dark:border-white/10">
                      <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-white/[0.06] rounded-xl p-1 border border-white/10">
                        <button
                          type="button"
                          onClick={() => handleQuickQtyChange(item.id, -1)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white dark:hover:bg-white/15 text-slate-700 dark:text-[#F8FAFC] text-xs font-bold cursor-pointer transition-colors"
                          aria-label="Decrease quantity"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold w-6 text-center text-slate-800 dark:text-[#F8FAFC] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuickQtyChange(item.id, 1)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white dark:hover:bg-white/15 text-slate-700 dark:text-[#F8FAFC] text-xs font-bold cursor-pointer transition-colors"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right min-w-[82px]">
                        <div className="font-extrabold text-slate-900 dark:text-[#F8FAFC] text-sm sm:text-base tabular-nums">
                          {formatINR(totalPaise)}
                        </div>
                        {item.quantity > 1 && (
                          <div className="text-[11px] text-slate-400 dark:text-[#A1A1B5] tabular-nums">
                            {formatINR(rupeesToPaise(item.unitPrice))} each
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleEditItem(item)}
                          className="p-2 text-slate-400 hover:text-[#7DD3FC] hover:bg-sky-500/15 rounded-lg transition-colors cursor-pointer"
                          title="Edit item"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-2 text-slate-400 hover:text-[#FDA4AF] hover:bg-rose-500/15 rounded-lg transition-colors cursor-pointer"
                          title="Delete item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 pt-2">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </Button>
        <Button size="lg" onClick={handleContinue}>
          <span>Next: Taxes & Discounts</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>

      <ReceiptScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        participants={bill.participants}
        onConfirmVerifiedItems={handleConfirmScannedReceipt}
        showToast={showToast}
      />
    </div>
  );
};