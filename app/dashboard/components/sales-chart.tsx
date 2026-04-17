import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const data = [
  { month: 'Jan', Direct: 4000, Partner: 2400 },
  { month: 'Feb', Direct: 3000, Partner: 1398 },
  { month: 'Mar', Direct: 2000, Partner: 9800 },
  { month: 'Apr', Direct: 2780, Partner: 3908 },
  { month: 'May', Direct: 1890, Partner: 4800 },
  { month: 'Jun', Direct: 2390, Partner: 3800 },
  { month: 'Jul', Direct: 3490, Partner: 4300 },
];

export function SalesChart() {
  return (
    <div className="w-full h-80 mt-6">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="month" stroke="#666" />
          <YAxis stroke="#666" />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #ddd',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="Direct"
            stroke="#3B82F6"
            strokeWidth={3}
            dot={false}
            isAnimationActive={true}
          />
          <Line
            type="monotone"
            dataKey="Partner"
            stroke="#9CA3AF"
            strokeWidth={3}
            dot={false}
            isAnimationActive={true}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
