'use client';

import { useEffect, useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, Cell, ResponsiveContainer } from 'recharts';

type Data = { [key: string]: number };
const COLORS = ['#002244', '#FF5733', '#C60C30'];

// This custom renderer draws the text manually so it doesn't flicker 
// during the Bar's entry/exit animation.
const renderCustomLabel = (props: any) => {
  const { x, y, width, value } = props;
  return (
    <text
      x={x + width / 2}
      y={y - 20}
      fill="#000"
      textAnchor="middle"
      dominantBaseline="middle"
      style={{ fontSize: '48px', fontWeight: '900', fontFamily: 'sans-serif' }}
    >
      {value}
    </text>
  );
};

export default function Home() {
  const [data, setData] = useState<Data | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Adding ?t=[timestamp] prevents Vercel from serving a cached version
        const res = await fetch(`/api/tracker?t=${Date.now()}`, {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
          }
        });
        const json = await res.json();
        setData(prev => JSON.stringify(prev) === JSON.stringify(json) ? prev : json);
      } catch (e) {
        console.error("Fetch error", e);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 1000);
    return () => clearInterval(interval);
  }, []);

  const chartData = useMemo(() => {
    if (!data) return [];
    return Object.keys(data).map((key, index) => ({
      name: key,
      count: data[key],
      color: COLORS[index % COLORS.length]
    }));
  }, [data]);

  if (!data) return <div style={{ textAlign: 'center', padding: '50px', fontFamily: 'sans-serif' }}>Loading...</div>;

  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#fff',
      fontFamily: 'sans-serif'
    }}>
      <h1 style={{ fontSize: '64px', fontWeight: '900', marginBottom: '60px', textTransform: 'uppercase' }}>
        Live Tally
      </h1>

      <div style={{ width: '90%', maxWidth: '1000px', height: '60vh' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 80, right: 30, left: 30, bottom: 20 }}>
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 24, fontWeight: '900', fill: '#000' }}
              dy={20}
            />
            <Bar
              dataKey="count"
              radius={[15, 15, 15, 15]}
              animationDuration={800}
              label={renderCustomLabel} // Using custom flicker-free label
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </main>
  );
}