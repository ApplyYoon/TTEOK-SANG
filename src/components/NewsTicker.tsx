import React from 'react';
import { useGame } from '@/context/GameContext';

export default function NewsTicker() {
    const { gameState } = useGame();
    const { news, marketRisk } = gameState;

    const getRiskColor = (r: string) => {
        switch (r) {
            case 'LOW': return 'var(--color-up)';
            case 'MEDIUM': return 'var(--color-warning)';
            case 'HIGH': return 'var(--color-down)';
            case 'CRASH': return '#ff0000';
            case 'MOON': return '#00ff00';
            default: return 'var(--text-primary)';
        }
    };

    const getRiskLabel = (r: string) => {
        switch (r) {
            case 'LOW': return '안정 (LOW)';
            case 'MEDIUM': return '보통 (MEDIUM)';
            case 'HIGH': return '위험 (HIGH)';
            case 'CRASH': return '폭락 (CRASH)';
            case 'MOON': return '떡상 (MOON)';
            default: return r;
        }
    };

    return (
        <div>
            <div style={{
                padding: '1rem',
                backgroundColor: 'var(--bg-app)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                marginBottom: '1rem'
            }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                    현재 시장 위험도
                </div>
                <div style={{
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    color: getRiskColor(marketRisk)
                }}>
                    {getRiskLabel(marketRisk)}
                </div>
            </div>

            {news ? (
                <div style={{ animation: 'fadeIn 0.5s' }}>
                    <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>속보 (BREAKING)</div>
                    <p style={{ fontSize: '0.9rem', lineHeight: '1.4' }}>
                        {news.headline}
                    </p>
                    <div style={{
                        marginTop: '0.5rem',
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                        fontStyle: 'italic'
                    }}>
                        {news.effectDescription}
                    </div>
                </div>
            ) : (
                <div style={{ color: 'var(--text-muted)' }}>뉴스를 기다리는 중...</div>
            )}
        </div>
    );
}
