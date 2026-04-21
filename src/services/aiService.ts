
export interface AIAnalysisRequest {
  chartType: string;
  chartTitle: string;
  data: any[];
  xAxis: string;
  yAxes: string[];
}

export async function getGrokAnalysis(request: AIAnalysisRequest): Promise<string> {
  const apiKey = (import.meta as any).env.VITE_XAI_API_KEY || process.env.XAI_API_KEY;
  if (!apiKey) {
    return "XAI_API_KEY is not configured in the environment.";
  }

  try {
    const prompt = `
      You are an expert BI Analyst. Analyze the following chart data and provide a concise, insightful summary.
      Chart Type: ${request.chartType}
      Chart Title: ${request.chartTitle}
      Metric Dimensions: ${request.xAxis} vs ${request.yAxes.join(', ')}
      Data Snippet (up to 20 rows): ${JSON.stringify(request.data.slice(0, 20))}
      
      Focus on trends, anomalies, and key takeaways for business leaders.
    `;

    const response = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'grok-beta',
        messages: [
          { role: 'system', content: 'You are a professional BI Data Analyst.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('XAI API Error:', errorData);
      return `AI Analysis unavailable: ${response.statusText}`;
    }

    const result = await response.json();
    return result.choices[0]?.message?.content || "No analysis generated.";
  } catch (error) {
    console.error('AI Analysis Error:', error);
    return "An error occurred while generating the AI analysis.";
  }
}
