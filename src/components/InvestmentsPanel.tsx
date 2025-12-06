import React from 'react';
import { useGame } from '@/context/GameContext';
import Button from '@/components/Button';

export default function InvestmentsPanel() {
    const { gameState, userInvestments, buyInvestment } = useGame();

    // Helper to safely display values even if undefined/null
    const formatMoney = (val: number) => {
        try {
            return val.toLocaleString('ko-KR') + " 원";
        } catch {
            return "0 원";
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {gameState.investments.map(inv => {
                const count = userInvestments[inv.id] || 0;
                return (
                    <div key={inv.id} style={{
                        padding: '1rem',
                        border: '1px solid var(--border-color)',
                        borderRadius: '4px',
                        backgroundColor: 'var(--bg-app)'
                    }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>{inv.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                            유형: {inv.type === 'COMPANY' ? '기업' : '부동산'} | 위험도: {(inv.riskFactor * 100).toFixed(0)}%
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '1rem' }}>
                            <span>수익: +{inv.revenuePerTick}/틱</span>
                            <span>보유: {count}개</span>
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => buyInvestment(inv.id)}
                            style={{ fontSize: '0.8rem', padding: '0.5rem' }}
                        >
                            구매하기 ({formatMoney(inv.cost)})
                        </Button>
                    </div>
                );
            })}
        </div>
    );
}
