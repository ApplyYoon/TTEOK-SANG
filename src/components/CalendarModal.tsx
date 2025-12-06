import React, { useState, useEffect } from 'react';

// ... (interfaces)

export default function CalendarModal({ isOpen, onClose, currentDate, history }: CalendarModalProps) {
    // State for navigation
    const [viewDate, setViewDate] = useState(new Date(currentDate));

    // Reset view when opening
    useEffect(() => {
        if (isOpen) {
            setViewDate(new Date(currentDate));
        }
    }, [isOpen, currentDate]);

    if (!isOpen) return null;

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth(); // 0-indexed

    // Navigation
    const handlePrevMonth = () => {
        setViewDate(new Date(year, month - 1, 1));
    };

    const handleNextMonth = () => {
        setViewDate(new Date(year, month + 1, 1));
    };

    // Generate days for grid
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sun

    const days = [];
    // Empty slots for start of month
    for (let i = 0; i < firstDayOfWeek; i++) {
        days.push(null);
    }
    // Days
    for (let i = 1; i <= daysInMonth; i++) {
        days.push(i);
    }

    const getHistoryForDay = (day: number) => {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return history.find(h => h.date === dateStr);
    };

    // Check if view is current month (to highlight today)
    const isCurrentMonth = new Date(currentDate).getMonth() === month && new Date(currentDate).getFullYear() === year;
    const currentDay = new Date(currentDate).getDate();

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0,0,0,0.7)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 99999
        }} onClick={onClose}>
            <div style={{
                backgroundColor: '#1f222e',
                padding: '2rem',
                borderRadius: '12px',
                width: '400px',
                maxWidth: '90%',
                boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                border: '1px solid #333'
            }} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <button onClick={handlePrevMonth} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.2rem', cursor: 'pointer' }}>&lt;</button>
                        <h2 style={{ margin: 0 }}>{year}년 {month + 1}월</h2>
                        <button onClick={handleNextMonth} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.2rem', cursor: 'pointer' }}>&gt;</button>
                    </div>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '5px', textAlign: 'center', marginBottom: '5px' }}>
                    {['일', '월', '화', '수', '목', '금', '토'].map(d => (
                        <div key={d} style={{ color: '#888', fontSize: '0.8rem' }}>{d}</div>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '5px' }}>
                    {days.map((day, idx) => {
                        if (!day) return <div key={idx} />;

                        const record = getHistoryForDay(day);
                        const isToday = isCurrentMonth && day === currentDay;
                        // Future check: if (year > currYear) or (year==currYear && month > currMonth) or (isCurrentMonth && day > currentDay)
                        // Simplified: Compare date strings or objects
                        const thisDate = new Date(year, month, day);
                        const todayDate = new Date(currentDate);
                        const isFuture = thisDate > todayDate;

                        let bg = '#2a2d3a';
                        if (record) {
                            if (record.profitRate > 0) bg = 'rgba(255, 0, 85, 0.2)'; // Red for Profit (KR style)
                            else if (record.profitRate < 0) bg = 'rgba(0, 85, 255, 0.2)'; // Blue for Loss (KR style)
                        }

                        if (isToday) bg = 'rgba(255, 255, 255, 0.1)';

                        return (
                            <div key={idx} style={{
                                height: '50px',
                                backgroundColor: bg,
                                borderRadius: '4px',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: isToday ? '1px solid #fff' : '1px solid transparent',
                                opacity: isFuture ? 0.3 : 1
                            }}>
                                <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>{day}</span>
                                {record && (
                                    <span style={{
                                        fontSize: '0.65rem',
                                        color: record.profitRate > 0 ? 'var(--color-up)' : record.profitRate < 0 ? 'var(--color-down)' : '#ccc'
                                    }}>
                                        {record.profitRate > 0 ? '+' : ''}{record.profitRate.toFixed(1)}%
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: '#888', textAlign: 'center' }}>
                    * 매일 자정 기준 수익률이 기록됩니다.
                </div>
            </div>
        </div>
    );
}
