import React from 'react';
import { 
  BarChart, Bar, 
  LineChart, Line, 
  AreaChart, Area, 
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

const COLORS = ['#4169E1', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

interface ChartProps {
  data: any[];
  xAxis: string;
  yAxes: string[];
  type: 'bar' | 'line' | 'area' | 'pie';
}

export const ChartView: React.FC<ChartProps> = ({ data, xAxis, yAxes, type }) => {
  if (!data?.length || !xAxis || !yAxes?.length) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 gap-2">
        <div className="w-12 h-12 rounded-full border-2 border-dashed border-zinc-200 flex items-center justify-center" />
        <span className="text-xs font-bold uppercase tracking-widest">Incomplete Config</span>
      </div>
    );
  }

  const renderChart = () => {
    switch (type) {
      case 'bar':
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey={xAxis} tick={{fontSize: 10, fontWeight: 600}} axisLine={false} tickLine={false} />
            <YAxis tick={{fontSize: 10, fontWeight: 600}} axisLine={false} tickLine={false} />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              itemStyle={{ fontWeight: 700, fontSize: '12px' }}
            />
            <Legend iconType="circle" />
            {yAxes.map((y, i) => (
              <Bar key={y} dataKey={y} fill={COLORS[i % COLORS.length]} radius={[4, 4, 0, 0]} />
            ))}
          </BarChart>
        );
      case 'line':
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey={xAxis} tick={{fontSize: 10, fontWeight: 600}} />
            <YAxis tick={{fontSize: 10, fontWeight: 600}} />
            <Tooltip />
            <Legend iconType="circle" />
            {yAxes.map((y, i) => (
              <Line key={y} type="monotone" dataKey={y} stroke={COLORS[i % COLORS.length]} strokeWidth={3} dot={{ r: 4 }} />
            ))}
          </LineChart>
        );
      case 'area':
        return (
          <AreaChart data={data}>
            <defs>
               {yAxes.map((y, i) => (
                 <linearGradient key={`grad-${y}`} id={`color-${y}`} x1="0" y1="0" x2="0" y2="1">
                   <stop offset="5%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0.4}/>
                   <stop offset="95%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0}/>
                 </linearGradient>
               ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey={xAxis} tick={{fontSize: 10, fontWeight: 600}} />
            <YAxis tick={{fontSize: 10, fontWeight: 600}} />
            <Tooltip />
            <Legend iconType="circle" />
            {yAxes.map((y, i) => (
              <Area key={y} type="monotone" dataKey={y} stroke={COLORS[i % COLORS.length]} fillOpacity={1} fill={`url(#color-${y})`} strokeWidth={3} />
            ))}
          </AreaChart>
        );
      case 'pie':
        return (
          <PieChart>
            <Pie
              data={data}
              dataKey={yAxes[0]}
              nameKey={xAxis}
              cx="50%"
              cy="50%"
              outerRadius={80}
              label={({name}) => name}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend iconType="circle" />
          </PieChart>
        );
      default:
        return null;
    }
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      {renderChart() as any}
    </ResponsiveContainer>
  );
};

export const KPIView: React.FC<{ value: any, title: string, color?: string }> = ({ value, title, color = '#4169E1' }) => {
  return (
    <div className="w-full h-full flex flex-col justify-center p-4 lg:p-6 space-y-1 overflow-hidden">
       <span className="text-[10px] lg:text-xs font-bold uppercase tracking-widest text-zinc-400 truncate">{title}</span>
       <span className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tighter truncate leading-tight" style={{ color }}>
         {typeof value === 'number' ? value.toLocaleString() : value}
       </span>
    </div>
  );
};
