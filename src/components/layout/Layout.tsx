import React from 'react';
import { BottomNav } from './BottomNav';
import { TopBar } from './TopBar';
import { AiFab } from './AiFab';
import { TransitBackdrop } from './TransitBackdrop';

interface LayoutProps {
    children: React.ReactNode;
    activeTab?: string;
    onTabChange?: (tab: string) => void;
    onFabClick?: () => void;
    onOpenNotifications?: () => void;
    pendingCount?: number;
    /** Diisi bila AI aktif dan layar Tanya AI sedang tidak terbuka */
    onOpenAi?: () => void;
}

export const Layout = ({ children, activeTab = 'home', onTabChange = () => { }, onFabClick, onOpenNotifications, pendingCount, onOpenAi }: LayoutProps) => {
    return (
        <div className="min-h-screen max-w-md mx-auto relative isolate flex flex-col md:border-x md:border-rp-line">
            <TransitBackdrop />
            <TopBar onOpenNotifications={onOpenNotifications} pendingCount={pendingCount} />
            {/* Ruang ekstra di bawah supaya tombol Tanya AI tidak menutupi isi terakhir */}
            <main className={`relative flex-1 px-4 pt-4 ${onOpenAi ? 'pb-44' : 'pb-28'}`}>
                {children}
            </main>
            {onOpenAi && <AiFab onClick={onOpenAi} />}
            <BottomNav activeTab={activeTab} onTabChange={onTabChange} onFabClick={onFabClick} />
        </div>
    );
};
