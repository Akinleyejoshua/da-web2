import React from 'react';
import { BarChart as BarChartIcon, TrendingUp } from 'lucide-react';
import { 
  BarChart, Bar, 
  LineChart, Line, 
  AreaChart, Area, 
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

interface ChartProps {
  data: any[];
  xAxis: string;
  yAxes: string[];
  type: 'bar' | 'line' | 'area' | 'pie' | 'donut';
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl shadow-2xl shadow-indigo-500/10 min-w-[150px]">
        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">{label}</p>
        <div className="space-y-1.5">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="text-xs font-bold text-zinc-600 dark:text-zinc-400">{entry.name}</span>
              </div>
              <span className="text-xs font-black text-zinc-900 dark:text-white font-mono">
                {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export const ChartView: React.FC<ChartProps> = ({ data, xAxis, yAxes, type }) => {
  // Ensure data has numeric values where appropriate
  const processedData = React.useMemo(() => {
    if (!data) return [];
    return data.map(item => {
      const newItem = { ...item };
      yAxes.forEach(y => {
        if (typeof newItem[y] === 'string') {
          const num = parseFloat(newItem[y].replace(/[^0-9.-]+/g, ""));
          if (!isNaN(num)) newItem[y] = num;
        }
      });
      return newItem;
    });
  }, [data, yAxes]);

  if (!processedData?.length || !xAxis || !yAxes?.length) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 gap-3">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-dashed border-zinc-200 dark:border-zinc-800 flex items-center justify-center animate-spin-slow" />
          <BarChartIcon className="w-6 h-6 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20" />
        </div>
        <div className="text-center">
           <span className="text-[10px] font-black uppercase tracking-widest block mb-1">Awaiting Data Pipe</span>
           <span className="text-[9px] font-medium text-zinc-400">Configure axis mapping to begin plotting</span>
        </div>
      </div>
    );
  }

  const renderChart = () => {
    const commonProps = {
      data: processedData,
      margin: { top: 20, right: 20, left: 0, bottom: 0 }
    };

    const axisStyle = {
      fontSize: 10,
      fontWeight: 700,
      fill: '#a1a1aa'
    };

    switch (type) {
      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e4e4e7" />
            <XAxis dataKey={xAxis} tick={axisStyle} axisLine={false} tickLine={false} dy={10} />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} dx={-10} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
            <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '10px', fontWeight: 700 }} />
            {yAxes.map((y, i) => (
              <Bar 
                key={y} 
                dataKey={y} 
                fill={COLORS[i % COLORS.length]} 
                radius={[6, 6, 0, 0]} 
                animationDuration={1500}
                animationEasing="ease-out"
                barSize={processedData.length > 20 ? undefined : 32}
              />
            ))}
          </BarChart>
        );
      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e4e4e7" />
            <XAxis dataKey={xAxis} tick={axisStyle} axisLine={false} tickLine={false} dy={10} />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} dx={-10} />
            <Tooltip content={<CustomTooltip />} />
            <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '10px', fontWeight: 700 }} />
            {yAxes.map((y, i) => (
              <Line 
                key={y} 
                type="monotone" 
                dataKey={y} 
                stroke={COLORS[i % COLORS.length]} 
                strokeWidth={4} 
                dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} 
                activeDot={{ r: 6, strokeWidth: 0 }}
                animationDuration={1500}
              />
            ))}
          </LineChart>
        );
      case 'area':
        return (
          <AreaChart {...commonProps}>
            <defs>
               {yAxes.map((y, i) => (
                 <linearGradient key={`grad-${y}`} id={`color-${y}`} x1="0" y1="0" x2="0" y2="1">
                   <stop offset="5%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0.4}/>
                   <stop offset="95%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0}/>
                 </linearGradient>
               ))}
            </defs>
            <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e4e4e7" />
            <XAxis dataKey={xAxis} tick={axisStyle} axisLine={false} tickLine={false} dy={10} />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} dx={-10} />
            <Tooltip content={<CustomTooltip />} />
            <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '10px', fontWeight: 700 }} />
            {yAxes.map((y, i) => (
              <Area 
                key={y} 
                type="monotone" 
                dataKey={y} 
                stroke={COLORS[i % COLORS.length]} 
                fillOpacity={1} 
                fill={`url(#color-${y})`} 
                strokeWidth={4}
                animationDuration={1500}
              />
            ))}
          </AreaChart>
        );
      case 'pie':
        return (
          <PieChart>
            <Pie
              data={processedData}
              dataKey={yAxes[0]}
              nameKey={xAxis}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              animationDuration={1500}
            >
              {processedData.map((_entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '10px', fontWeight: 700 }} />
          </PieChart>
        );
      case 'donut':
        return (
          <PieChart>
            <Pie
              data={processedData}
              dataKey={yAxes[0]}
              nameKey={xAxis}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={80}
              paddingAngle={2}
              animationDuration={1500}
            >
              {processedData.map((_entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend iconType="circle" verticalAlign="bottom" />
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
