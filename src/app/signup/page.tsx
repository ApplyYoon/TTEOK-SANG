'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useGame } from '@/context/GameContext';
import Input from '@/components/Input';
import Button from '@/components/Button';
import styles from '../auth.module.css';

export default function SignupPage() {
    const router = useRouter();
    const { login } = useGame();
    const [username, setUsername] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!username.trim()) return;

        setIsLoading(true);

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 800));

        login(username);
        router.push('/dashboard');
    };

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1 className={styles.title}>떡상 가입하기</h1>
                <p className={styles.subtitle}>오늘부터 투자의 신이 되어보세요.</p>

                <form onSubmit={handleSignup} className={styles.form}>
                    <Input
                        label="닉네임"
                        placeholder="사용하실 닉네임을 입력하세요"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />

                    <Button type="submit" isLoading={isLoading}>
                        계정 생성
                    </Button>
                </form>

                <div className={styles.footer}>
                    이미 계정이 있으신가요?
                    <Link href="/login" className={styles.link}>로그인</Link>
                </div>
            </div>
        </div>
    );
}
