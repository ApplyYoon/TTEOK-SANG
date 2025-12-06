'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useGame } from '@/context/GameContext';
import Input from '@/components/Input';
import Button from '@/components/Button';
import styles from '../auth.module.css';

export default function LoginPage() {
    const router = useRouter();
    const { login } = useGame();
    const [username, setUsername] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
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
                <h1 className={styles.title}>돌아오셨군요!</h1>
                <p className={styles.subtitle}>다시 한번 떡상의 기회를 잡아보세요.</p>

                <form onSubmit={handleLogin} className={styles.form}>
                    <Input
                        label="닉네임"
                        placeholder="닉네임을 입력하세요"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />

                    <Button type="submit" isLoading={isLoading}>
                        로그인
                    </Button>
                </form>

                <div className={styles.footer}>
                    떡상이 처음이신가요?
                    <Link href="/signup" className={styles.link}>계정 만들기</Link>
                </div>
            </div>
        </div>
    );
}
