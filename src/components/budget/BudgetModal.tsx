import React, { useState, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import type { Budget, Category } from '../../types';
import { 
  EXPENSE_CATEGORIES, 
  INDONESIAN_MONTHS, 
  parseNumberInput 
} from '../../utils/formatters';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingBudget?: Budget | null;
  defaultMonth?: number;
  defaultYear?: number;
}

export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  onClose,
  editingBudget,
  defaultMonth = new Date().getMonth() + 1,
  defaultYear = new Date().getFullYear(),
}) => {
  const { addBudget, updateBudget } = useFinance();

  const [category, setCategory] = useState<Category>('Makanan & Minuman');
  const [amountStr, setAmountStr] = useState('');
  const [month, setMonth] = useState(defaultMonth);
  const [year, setYear] = useState(defaultYear);
  const [error, setError] = useState('');

  const yearOptions = Array.from(
    new Set([defaultYear - 1, defaultYear, defaultYear + 1, year])
  ).sort((a, b) => a - b);

  useEffect(() => {
    if (editingBudget) {
      setCategory(editingBudget.category);
      setAmountStr(editingBudget.amount.toString());
      setMonth(editingBudget.month);
      setYear(editingBudget.year);
    } else {
      setCategory('Makanan & Minuman');
      setAmountStr('');
      setMonth(defaultMonth);
      setYear(defaultYear);
    }
    setError('');
  }, [isOpen, editingBudget, defaultMonth, defaultYear]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseNumberInput(amountStr);

    if (!numAmount || numAmount <= 0) {
      setError('Nominal anggaran harus lebih besar dari nol.');
      return;
    }

    if (editingBudget) {
      updateBudget(editingBudget.id, {
        category,
        amount: numAmount,
        month,
        year,
      });
    } else {
      addBudget({
        category,
        amount: numAmount,
        month,
        year,
      });
    }

    onClose();
  };

  const numericAmount = parseNumberInput(amountStr);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingBudget ? 'Edit Anggaran' : 'Buat Anggaran Baru'}
      subtitle="Atur batas maksimum pengeluaran bulanan per kategori"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Kategori */}
        <div>
          <label className="block text-xs font-semibold text-slate-900 mb-1">
            Kategori Pengeluaran <span className="text-red-500">*</span>
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            disabled={!!editingBudget}
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Nominal Anggaran */}
        <div>
          <label className="block text-xs font-semibold text-slate-900 mb-1">
            Batas Nominal Anggaran (IDR) <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-2.5 text-xs sm:text-sm font-semibold text-slate-400">
              Rp
            </span>
            <input
              type="text"
              value={amountStr ? new Intl.NumberFormat('id-ID').format(numericAmount) : ''}
              onChange={(e) => setAmountStr(parseNumberInput(e.target.value).toString())}
              placeholder="0"
              className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {error && <p className="text-[11px] text-red-500 mt-1">{error}</p>}
        </div>

        {/* Bulan & Tahun */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-900 mb-1">
              Bulan
            </label>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              disabled={!!editingBudget}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
            >
              {INDONESIAN_MONTHS.map((m, idx) => (
                <option key={m} value={idx + 1}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-900 mb-1">
              Tahun
            </label>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              disabled={!!editingBudget}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
          <Button type="button" variant="outline" size="md" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="primary" size="md">
            {editingBudget ? 'Simpan Perubahan' : 'Buat Anggaran'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};