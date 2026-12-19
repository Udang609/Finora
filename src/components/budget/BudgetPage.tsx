import React, { useState } from 'react';
import { 
  Plus, 
  PieChart, 
  AlertTriangle, 
  CheckCircle, 
  AlertCircle, 
  Edit3, 
  Trash2,
  Calendar
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { Button } from '../common/Button';
import { EmptyState } from '../common/EmptyState';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { BudgetModal } from './BudgetModal';
import { formatIDR, INDONESIAN_MONTHS, getCategoryColor } from '../../utils/formatters';
import type { Budget } from '../../types';

export const BudgetPage: React.FC = () => {
  const { budgets, getSpentByCategory, deleteBudget } = useFinance();

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const yearOptions = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [budgetToDelete, setBudgetToDelete] = useState<Budget | null>(null);

  // Budgets for current selected month & year
  const activeBudgets = budgets.filter(
    (b) => b.month === selectedMonth && b.year === selectedYear
  );

  const totalBudget = activeBudgets.reduce((sum, b) => sum + b.amount, 0);
  const totalExpense = activeBudgets.reduce(
    (sum, b) => sum + getSpentByCategory(b.category, selectedMonth, selectedYear),
    0
  );
  const remainingBudget = totalBudget - totalExpense;

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setEditingBudget(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Anggaran
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Atur dan kontrol batas pengeluaran bulanan agar keuangan tetap sehat
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={handleCreate}
          >
            Buat Anggaran
          </Button>
        </div>
      </div>

      {/* Period Selector Bar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-600" />
          <span className="text-xs sm:text-sm font-semibold text-slate-900">
            Periode:
          </span>
          <div className="flex items-center gap-2">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="text-xs sm:text-sm font-medium border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {INDONESIAN_MONTHS.map((m, idx) => (
                <option key={m} value={idx + 1}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="text-xs sm:text-sm font-medium border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>

        <span className="text-xs text-slate-600">
          {activeBudgets.length} kategori dianggarkan
        </span>
      </div>

      {/* 3 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all">
          <span className="text-xs font-semibold uppercase text-slate-600 tracking-wider">
            Total Budget
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            {formatIDR(totalBudget)}
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            Batas pengeluaran {INDONESIAN_MONTHS[selectedMonth - 1]} {selectedYear}
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all">
          <span className="text-xs font-semibold uppercase text-slate-600 tracking-wider">
            Total Pengeluaran
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-red-600 mt-1">
            {formatIDR(totalExpense)}
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            {totalBudget > 0 ? `${Math.round((totalExpense / totalBudget) * 100)}% dari batas anggaran` : 'Belum ada anggaran'}
          </p>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all">
          <span className="text-xs font-semibold uppercase text-slate-600 tracking-wider">
            Sisa Anggaran
          </span>
          <h3
            className={`text-xl sm:text-2xl font-bold mt-1 ${
              remainingBudget >= 0 ? 'text-emerald-600' : 'text-red-600'
            }`}
          >
            {formatIDR(remainingBudget)}
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            {remainingBudget >= 0 ? 'Masih dalam batas aman' : 'Melebihi alokasi anggaran!'}
          </p>
        </div>
      </div>

      {/* Budget Category List */}
      {activeBudgets.length === 0 ? (
        <EmptyState
          icon={<PieChart className="w-7 h-7" />}
          title={`Belum ada anggaran untuk ${INDONESIAN_MONTHS[selectedMonth - 1]} ${selectedYear}`}
          description="Rencanakan pengeluaran dengan menentukan batas anggaran kategori untuk bulan ini."
          actionText="Buat Anggaran Sekarang"
          actionIcon={<Plus className="w-4 h-4" />}
          onAction={handleCreate}
        />
      ) : (
        <div className="space-y-4">
          <h3 className="text-base font-semibold text-slate-900">
            Kategori Anggaran
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeBudgets.map((b) => {
              const spent = getSpentByCategory(b.category, selectedMonth, selectedYear);
              const percentage = b.amount > 0 ? Math.round((spent / b.amount) * 100) : 0;
              const remaining = b.amount - spent;
              const catColor = getCategoryColor(b.category);

              // Status check
              let statusLabel = 'Aman';
              let statusBadgeClass = 'bg-emerald-50 text-emerald-600 border-emerald-200';
              let progressColorClass = 'bg-emerald-600';
              let StatusIcon = CheckCircle;

              if (percentage >= 100) {
                statusLabel = 'Melebihi anggaran';
                statusBadgeClass = 'bg-red-50 text-red-600 border-red-200';
                progressColorClass = 'bg-red-600';
                StatusIcon = AlertCircle;
              } else if (percentage >= 75) {
                statusLabel = 'Mendekati batas';
                statusBadgeClass = 'bg-amber-50 text-amber-600 border-amber-200';
                progressColorClass = 'bg-amber-500';
                StatusIcon = AlertTriangle;
              }

              return (
                <div
                  key={b.id}
                  className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Card Top: Category & Status */}
                    <div className="flex items-center justify-between mb-3">
                      <span className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${catColor.bg} ${catColor.text} ${catColor.border}`}>
                        {b.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${statusBadgeClass}`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusLabel}
                        </span>
                      </div>
                    </div>

                    {/* Spent / Budget numbers */}
                    <div className="flex items-baseline justify-between mb-1.5">
                      <span className="text-base font-bold text-slate-900">
                        {formatIDR(spent)}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        Target: {formatIDR(b.amount)}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden mb-2">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${progressColorClass}`}
                        style={{ width: `${Math.min(100, percentage)}%` }}
                      />
                    </div>

                    {/* Details row */}
                    <div className="flex justify-between text-xs text-slate-600 font-medium">
                      <span>Progres: <strong className="text-slate-900">{percentage}%</strong></span>
                      <span>
                        Sisa: <strong className={remaining < 0 ? 'text-red-600' : 'text-emerald-600'}>
                          {formatIDR(remaining)}
                        </strong>
                      </span>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="flex items-center justify-end gap-2 pt-4 mt-4 border-t border-slate-200">
                    <button
                      onClick={() => handleEdit(b)}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-xs flex items-center gap-1 font-medium"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => setBudgetToDelete(b)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors text-xs flex items-center gap-1 font-medium"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <BudgetModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingBudget={editingBudget}
        defaultMonth={selectedMonth}
        defaultYear={selectedYear}
      />

      {/* Delete Confirmation */}
      {budgetToDelete && (
        <ConfirmDialog
          isOpen={!!budgetToDelete}
          onClose={() => setBudgetToDelete(null)}
          onConfirm={() => {
            if (budgetToDelete) deleteBudget(budgetToDelete.id);
          }}
          title="Hapus Anggaran?"
          message={`Apakah Anda yakin ingin menghapus anggaran untuk kategori "${budgetToDelete.category}"?`}
        />
      )}
    </div>
  );
};