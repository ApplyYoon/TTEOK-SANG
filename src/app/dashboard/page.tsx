'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGame } from '@/context/GameContext';
import Button from '@/components/Button';
import styles from './dashboard.module.css';
import NewsTicker from '@/components/NewsTicker';
import MarketOverview from '@/components/MarketOverview';
import InvestmentsPanel from '@/components/InvestmentsPanel';
import CalendarModal from '@/components/CalendarModal';

export default function DashboardPage() {
    const { user, logout, isLoading, gameTime, incomePerSecond, skipDay } = useGame();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!isLoading && !user && mounted) {
            router.push('/login');
        }
    }, [user, isLoading, router, mounted]);

    if (!mounted || isLoading || !user) {
        return <div className="p-10 text-center">시장 데이터 불러오는 중...</div>;
    }

    // Format currency
    const formatMoney = (amount: number) => {
        return new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }).format(amount);
    };

    // Format Time (MM:SS)
    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className={styles.container}>
            <CalendarModal
                isOpen={isCalendarOpen}
                onClose={() => setIsCalendarOpen(false)}
                currentDate={gameTime.date}
                history={gameTime.dailyHistory || []}
            />
            {gameTime.isDayClosing && (
                <div style={{
                    gridColumn: '1 / -1',
                    backgroundColor: 'rgba(255, 0, 85, 0.2)',
                    border: '1px solid var(--color-down)',
                    color: 'var(--color-down)',
                    padding: '0.5rem',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    borderRadius: '4px',
                    animation: 'pulse 1s infinite'
                }}>
                    ⚠️ 장 마감 1분 전! 변동성에 주의하세요! (곧 다음 날로 넘어갑니다)
                </div>
            )}

            <header className={styles.header}>
                <div className={styles.headerLeft}>
                    <div className={styles.title}>떡상 (TTEOK-SANG)</div>

                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <div className={styles.balance}>
                            <span style={{
                                color: 'var(--text-secondary)',
                                fontSize: '0.9rem',
                                marginRight: '0.5rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px'
                            }}>
                                <span
                                    onClick={() => setIsCalendarOpen(true)}
                                    style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                                    title="캘린더 보기"
                                >
                                    📅 {gameTime.date}
                                </span>
                                <span style={{ color: '#666' }}>|</span>
                                D+{gameTime.day}
                                <span style={{ color: '#666' }}>|</span>
                                {formatTime(gameTime.timeLeft)}
                            </span>
                        </div>
                    </div>

                    <div className={styles.balance} style={{ marginLeft: '1rem', borderLeft: '1px solid var(--border-color)', paddingLeft: '1rem' }}>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginRight: '0.5rem' }}>보유 현금:</span>
                        {formatMoney(user.money)}
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-up)', width: '100%' }}>
                            +{formatMoney(incomePerSecond)} / 초
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {user.username === 'admin' && (
                        <Button
                            variant="primary"
                            onClick={skipDay}
                            style={{
                                width: 'auto',
                                backgroundColor: '#ffbf00',
                                color: '#000',
                                fontWeight: 'bold'
                            }}
                        >
                            [Admin] Skip Day
                        </Button>
                    )}
                    <Button variant="outline" onClick={logout} style={{ width: 'auto' }}>
                        로그아웃
                    </Button>
                </div>
            </header>

            <aside className={styles.newsSection}>
                <h2 className={styles.sectionTitle}>일일 브리핑</h2>
                <NewsTicker />
            </aside>

            <main className={styles.marketSection}>
                <MarketOverview />
            </main>

            <aside className={styles.investSection}>
                <h2 className={styles.sectionTitle}>투자 자산</h2>
                <InvestmentsPanel />
            </aside>
        </div>
    );
}
