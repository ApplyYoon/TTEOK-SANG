import React from 'react';
import { useGame } from '@/context/GameContext';

import { useRouter } from 'next/navigation';
import Button from '@/components/Button';

export default function InvestmentsPanel() {
    const { tradeHistory } = useGame();
    const router = useRouter();

    // Helper to safely display values even if undefined/null
    const formatMoney = (val: number) => {
        try {
            return val.toLocaleString('ko-KR') + " 원";
        } catch {
            return "0 원";
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
            <h3 style={{ margin: 0, borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                최근 거래 기록
            </h3>

            <div style={{ overflowY: 'auto', flex: 1 }}>
                {tradeHistory.length === 0 ? (
                    <div style={{ textAlign: 'center', color: '#666', marginTop: '2rem' }}>거래 내역이 없습니다.</div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #333', textAlign: 'left', color: '#888' }}>
                                <th style={{ padding: '0.5rem' }}>종류</th>
                                <th style={{ padding: '0.5rem' }}>코인</th>
                                <th style={{ padding: '0.5rem', textAlign: 'right' }}>금액/수익</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tradeHistory.map(record => (
                                <tr key={record.id} style={{ borderBottom: '1px solid #222' }}>
                                    <td style={{ padding: '0.5rem' }}>
                                        <div style={{ fontSize: '0.7rem', color: '#666' }}>{record.date}</div>
                                        <span style={{
                                            color: record.type === 'BUY' ? 'var(--color-up)' : 'var(--color-down)',
                                            fontWeight: 'bold'
                                        }}>
                                            {record.type === 'BUY' ? '매수' : '매도'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '0.5rem' }}>{record.coinSymbol}</td>
                                    <td style={{ padding: '0.5rem', textAlign: 'right' }}>
                                        <div>{formatMoney(record.total)}</div>
                                        {record.type === 'SELL' && (
                                            <div style={{
                                                color: (record.profit || 0) >= 0 ? 'var(--color-up)' : 'var(--color-down)',
                                                fontSize: '0.9em'
                                            }}>
                                                {(record.profit || 0) > 0 ? '+' : ''}{formatMoney(record.profit || 0)}
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
