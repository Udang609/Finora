import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { TrendingUp, ArrowUpRight, BarChart2 } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatIDR, SHORT_MONTHS_ID } from '../../utils/formatters';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '12px',
        padding: '12px 14px',
        boxShadow: '0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 10px -2px rgba(0, 0, 0, 0.05)',
        fontSize: '12px',
        color: '#172554',
      }}>
        <p style={{ fontWeight: 600, marginBottom: '8px', color: '#172554' }}>{label}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <p style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', margin: 0, color: '#16A34A', fontWeight: 500 }}>
            <span>Pemasukan:</span>
            <span>{formatIDR(payload[0]?.value || 0)}</span>
          </p>
          <p style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', margin: 0, color: '#DC2626', fontWeight: 500 }}>
            <span>Pengeluaran:</span>
            <span>{formatIDR(payload[1]?.value || 0)}</span>
          </p>
        </div>
      </div>
    );
  }
  return null;
};

export const CashFlowChart: React.FC = () => {
  const { transactions, setActivePage } = useFinance();

  const monthsConfig = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 5 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (4 - i), 1);
      return {
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        name: SHORT_MONTHS_ID[d.getMonth()],
      };
    });
  }, []);

  const data = useMemo(() => {
    return monthsConfig.map(({ key, name }) => {
      const monthlyIncome = transactions
        .filter((t) => t.type === 'income' && t.date.startsWith(key))
        .reduce((sum, t) => sum + t.amount, 0);

      const monthlyExpense = transactions
        .filter((t) => t.type === 'expense' && t.date.startsWith(key))
        .reduce((sum, t) => sum + t.amount, 0);

      return {
        name,
        Pemasukan: monthlyIncome,
        Pengeluaran: monthlyExpense,
      };
    });
  }, [transactions, monthsConfig]);

  const hasAnyData = useMemo(() => {
    return data.some((m) => m.Pemasukan > 0 || m.Pengeluaran > 0);
  }, [data]);

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            Grafik Pemasukan vs Pengeluaran
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Perbandingan tren arus kas 5 bulan terakhir
          </p>
        </div>
        <button
          onClick={() => setActivePage('reports')}
          className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 hover:underline"
        >
          Lihat Detail
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {!hasAnyData ? (
        <div className="h-64 sm:h-72 w-full flex flex-col items-center justify-center text-center p-6 bg-slate-100/60 rounded-xl border border-dashed border-slate-300">
          <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-3">
            <BarChart2 className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-semibold text-slate-900">
            Belum Ada Data Arus Kas
          </h4>
          <p className="text-xs text-slate-600 mt-1 max-w-xs leading-relaxed">
            Grafik perbandingan pemasukan dan pengeluaran akan otomatis terisi saat Anda mulai mencatat transaksi.
          </p>
        </div>
      ) : (
        <div className="h-64 sm:h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -15, bottom: 0 }} barGap={8}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748B', fontSize: 11 }}
                tickFormatter={(val) => (val === 0 ? '0' : `${val / 1000000} jt`)}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                wrapperStyle={{ paddingBottom: '12px', fontSize: '12px', color: '#172554' }}
              />
              <Bar dataKey="Pemasukan" fill="#16A34A" radius={[6, 6, 0, 0]} maxBarSize={32} />
              <Bar dataKey="Pengeluaran" fill="#DC2626" radius={[6, 6, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};