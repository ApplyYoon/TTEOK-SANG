'use client';

import React from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine
} from 'recharts';

interface PriceGraphProps {
    history: number[];
    averageBuyPrice?: number;
    color: string;
}

export default function PriceGraph({ history, averageBuyPrice, color }: PriceGraphProps) {
    const data = history.map((price, index) => ({
        time: index,
        price: price,
    }));

    const minPrice = Math.min(...history) * 0.95;
    const maxPrice = Math.max(...history) * 1.05;

    return (
        <div style={{ width: '100%', height: 200 }}>
            <ResponsiveContainer>
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <YAxis
                        domain={[minPrice, maxPrice]}
                        hide={true}
                    />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#161821', border: '1px solid #333' }}
                        itemStyle={{ color: '#fff' }}
                        formatter={(value: number) => [`${value.toLocaleString()} 원`, '가격']}
                        labelStyle={{ display: 'none' }}
                    />
                    <Line
                        type="monotone"
                        dataKey="price"
                        stroke={color}
                        strokeWidth={2}
                        dot={false}
                        animationDuration={300}
                    />
                    {averageBuyPrice && averageBuyPrice > 0 && (
                        <ReferenceLine
                            y={averageBuyPrice}
                            stroke="#ffbf00"
                            label={{ position: 'right', value: '내 평단가', fill: '#ffbf00', fontSize: 12 }}
                            strokeDasharray="3 3"
                        />
                    )}
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
