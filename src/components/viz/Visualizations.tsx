import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';
import { BarChart as BarChartIcon, TrendingUp, Sparkles, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getGrokAnalysis } from '@/services/aiService';
import { toast } from 'sonner';

interface ChartProps {
  data: any[];
  xAxis: string;
  yAxes: string[];
  type: 'bar' | 'line' | 'area' | 'pie' | 'donut' | 'scatter' | 'histogram' | 'map';
  title?: string;
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#0ea5e9'];

export const ChartView: React.FC<ChartProps> = ({ data, xAxis, yAxes, type, title }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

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

  const handleAIAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const result = await getGrokAnalysis({
        chartType: type,
        chartTitle: title || 'Untitled Chart',
        data: processedData,
        xAxis,
        yAxes
      });
      setAnalysis(result);
    } catch (error) {
      toast.error("Failed to generate AI analysis");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!processedData?.length || !xAxis || !yAxes?.length) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 gap-3 bg-zinc-50/50 dark:bg-zinc-900/10 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-dashed border-zinc-200 dark:border-zinc-800 flex items-center justify-center" />
          <BarChartIcon className="w-6 h-6 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20" />
        </div>
        <div className="text-center px-4">
           <span className="text-[10px] font-black uppercase tracking-widest block mb-1">Visual Pending</span>
           <span className="text-[9px] font-medium text-zinc-400">Map dimensions & measures to begin.</span>
        </div>
      </div>
    );
  }

  const getOption = () => {
    const isDark = document.documentElement.classList.contains('dark');
    const baseTextColor = isDark ? '#a1a1aa' : '#71717a';
    const splitLineColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

    const option: any = {
      backgroundColor: 'transparent',
      animation: true,
      animationDuration: 1500,
      color: COLORS,
      tooltip: {
        trigger: type === 'pie' || type === 'donut' ? 'item' : 'axis',
        backgroundColor: isDark ? '#18181b' : '#ffffff',
        borderColor: isDark ? '#27272a' : '#e4e4e7',
        borderWidth: 1,
        textStyle: { color: isDark ? '#ffffff' : '#000000', fontSize: 11, fontWeight: 'bold' },
        padding: [12, 16],
        borderRadius: 12,
        shadowBlur: 10,
        shadowColor: 'rgba(0,0,0,0.1)',
        axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(99, 102, 241, 0.05)' } }
      },
      legend: {
        show: true,
        bottom: 0,
        icon: 'circle',
        itemWidth: 8,
        itemHeight: 8,
        textStyle: { color: baseTextColor, fontSize: 10, fontWeight: 'bold', padding: [0, 8] }
      },
      grid: {
        top: 30,
        left: '2%',
        right: '4%',
        bottom: 40,
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: processedData.map(d => String(d[xAxis])),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: baseTextColor, fontSize: 10, fontWeight: 'bold', margin: 12, rotate: processedData.length > 10 ? 30 : 0 },
        splitLine: { show: false }
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: baseTextColor, fontSize: 10, fontWeight: 'bold' },
        splitLine: { lineStyle: { color: splitLineColor, type: 'dashed' } }
      },
      series: []
    };

    if (type === 'bar') {
      option.series = yAxes.map((y, i) => ({
        name: y,
        type: 'bar',
        barMaxWidth: 30,
        itemStyle: { 
          borderRadius: [4, 4, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: COLORS[i % COLORS.length] },
            { offset: 1, color: COLORS[i % COLORS.length] + '80' }
          ])
        },
        data: processedData.map(d => d[y])
      }));
    } else if (type === 'line') {
      option.series = yAxes.map(y => ({
        name: y,
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: { width: 4, shadowColor: 'rgba(0,0,0,0.1)', shadowBlur: 10, shadowOffsetY: 5 },
        data: processedData.map(d => d[y])
      }));
    } else if (type === 'area') {
      option.series = yAxes.map((y, i) => ({
        name: y,
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 4,
        lineStyle: { width: 3 },
        areaStyle: {
          opacity: 0.2,
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: COLORS[i % COLORS.length] },
            { offset: 1, color: 'transparent' }
          ])
        },
        data: processedData.map(d => d[y])
      }));
    } else if (type === 'pie' || type === 'donut') {
      delete option.xAxis;
      delete option.yAxis;
      option.series = [{
        type: 'pie',
        radius: type === 'donut' ? ['45%', '70%'] : '70%',
        center: ['50%', '45%'],
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 10, borderColor: isDark ? '#18181b' : '#fff', borderWidth: 2 },
        label: { show: false, position: 'center' },
        emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
        data: processedData.map(d => ({ value: d[yAxes[0]], name: d[xAxis] }))
      }];
    } else if (type === 'scatter') {
      option.xAxis.type = 'value';
      option.series = yAxes.map(y => ({
        name: y,
        type: 'scatter',
        symbolSize: 12,
        itemStyle: { opacity: 0.8, shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.1)' },
        data: processedData.map(d => [d[xAxis], d[y]])
      }));
    } else if (type === 'histogram') {
        option.series = [{
            type: 'bar',
            barWidth: '98%',
            data: processedData.map(d => d[yAxes[0]]),
            itemStyle: { opacity: 0.8, color: COLORS[0] }
        }];
    } else if (type === 'map') {
        option.xAxis.type = 'value';
        option.yAxis.type = 'value';
        option.series = [{
            type: 'scatter',
            symbolSize: (dataVal: any) => Math.sqrt(dataVal[2]) * 4,
            data: processedData.map(d => [d.longitude || 0, d.latitude || 0, d[yAxes[0]]]),
            itemStyle: { color: COLORS[2], opacity: 0.6 }
        }];
    }

    return option;
  };

  return (
    <div className="w-full h-full relative group flex flex-col">
      <div className="flex-1 min-h-0">
        <ReactECharts 
          option={getOption()} 
          style={{ height: '100%', width: '100%' }}
          theme={document.documentElement.classList.contains('dark') ? 'dark' : undefined}
          notMerge={true}
          lazyUpdate={true}
        />
      </div>
      
      <div className="absolute top-0 left-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
         <Button 
           variant="secondary" 
           size="sm" 
           className="h-7 rounded-lg bg-white/80 dark:bg-zinc-800/80 backdrop-blur border border-zinc-200 dark:border-zinc-800 text-[10px] font-black uppercase tracking-widest gap-2 shadow-xl"
           onClick={handleAIAnalysis}
           disabled={isAnalyzing}
         >
           <Sparkles className={cn("w-3 h-3 text-amber-500", isAnalyzing && "animate-pulse")} />
           {isAnalyzing ? 'Analyzing...' : 'AI Insights'}
         </Button>
      </div>

      {analysis && (
        <div className="absolute inset-x-2 bottom-2 max-h-[40%] bg-zinc-900/95 dark:bg-zinc-800/95 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-2xl text-white text-[11px] overflow-y-auto scrollbar-hide z-50 animate-in slide-in-from-bottom-5">
           <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 font-black uppercase tracking-widest text-amber-400">
                 <Sparkles className="w-3 h-3" /> Grok Analysis
              </div>
              <Button variant="ghost" size="icon" className="h-4 w-4 hover:bg-white/10" onClick={() => setAnalysis(null)}>
                 <span className="text-xs">×</span>
              </Button>
           </div>
           <div className="font-medium leading-relaxed opacity-90">{analysis}</div>
        </div>
      )}
    </div>
  );
};

export const KPIView: React.FC<{ value: any, title: string, color?: string }> = ({ value, title, color = '#4169E1' }) => {
  return (
    <div className="w-full h-full flex flex-col justify-center p-4 lg:p-6 space-y-1 overflow-hidden bg-white/5 dark:bg-black/20 rounded-2xl border border-white/10">
       <span className="text-[10px] lg:text-xs font-black uppercase tracking-[0.2em] text-zinc-400 truncate">{title}</span>
       <span className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tighter truncate leading-tight transition-all hover:scale-[1.02] origin-left cursor-default" style={{ color }}>
         {typeof value === 'number' ? value.toLocaleString() : value}
       </span>
    </div>
  );
};
