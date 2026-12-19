import React from 'react';
import { PieChart as PieIcon, ArrowUpRight } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatIDR, INDONESIAN_MONTHS } from '../../utils/formatters';

export const BudgetOverviewWidget: React.FC = () => {
  const { budgets, getSpentByCategory, setActivePage } = useFinance();

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const currentBudgets = budgets.filter((b) => b.month === currentMonth && b.year === currentYear);

  const totalBudgeted = currentBudgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpentInBudget = currentBudgets.reduce(
    (sum, b) => sum + getSpentByCategory(b.category, currentMonth, currentYear),
    0
  );
  const remainingBudget = Math.max(0, totalBudgeted - totalSpentInBudget);
  const overallPercentage = totalBudgeted > 0 ? Math.round((totalSpentInBudget / totalBudgeted) * 100) : 0;

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-amber-600" />
              Ringkasan Anggaran
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Periode {INDONESIAN_MONTHS[currentMonth - 1]} {currentYear}
            </p>
          </div>
          <button
            onClick={() => setActivePage('budget')}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 hover:underline"
          >
            Kelola
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Big numbers summary */}
        <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-100 rounded-xl mb-4 border border-slate-200">
          <div>
            <span className="text-[11px] font-medium text-slate-600">Total Anggaran</span>
            <p className="text-sm sm:text-base font-bold text-slate-900">{formatIDR(totalBudgeted)}</p>
          </div>
          <div>
            <span className="text-[11px] font-medium text-slate-600">Sisa Anggaran</span>
            <p className="text-sm sm:text-base font-bold text-emerald-600">{formatIDR(remainingBudget)}</p>
          </div>
        </div>

        {/* Overall Progress */}
        <div className="mb-4">
          <div className="flex justify-between text-xs font-medium mb-1.5">
            <span className="text-slate-600">Pemakaian Total</span>
            <span className="text-slate-900 font-semibold">{overallPercentage}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                overallPercentage >= 100
                  ? 'bg-red-600'
                  : overallPercentage >= 75
                  ? 'bg-amber-500'
                  : 'bg-blue-600'
              }`}
              style={{ width: `${Math.min(100, overallPercentage)}%` }}
            />
          </div>
        </div>

        {/* Category breakdown items */}
        {currentBudgets.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">
            Belum ada anggaran untuk bulan ini. Klik "Kelola" untuk menambahkan anggaran pertama Anda.
          </p>
        ) : (
          <div className="space-y-3">
            {currentBudgets.slice(0, 3).map((item) => {
              const spent = getSpentByCategory(item.category, currentMonth, currentYear);
              const percent = item.amount > 0 ? Math.round((spent / item.amount) * 100) : 0;
              const statusColor =
                percent >= 100
                  ? 'bg-red-600'
                  : percent >= 75
                  ? 'bg-amber-500'
                  : 'bg-emerald-600';

              return (
                <div key={item.id} className="text-xs">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-slate-900 truncate">{item.category}</span>
                    <span className="text-slate-500 font-medium">
                      {formatIDR(spent)} / {formatIDR(item.amount)}
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${statusColor}`}
                      style={{ width: `${Math.min(100, percent)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-slate-200 mt-4 text-center">
        <button
          onClick={() => setActivePage('budget')}
          className="text-xs font-medium text-slate-600 hover:text-blue-600 transition-colors"
        >
          Lihat semua anggaran kategori →
        </button>
      </div>
    </div>
  );
};