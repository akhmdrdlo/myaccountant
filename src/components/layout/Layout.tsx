import React from 'react';
import { BottomNav } from './BottomNav';
import { TopBar } from './TopBar';
import { AiFab } from './AiFab';

interface LayoutProps {
    children: React.ReactNode;
    activeTab?: string;
    onTabChange?: (tab: string) => void;
    onFabClick?: () => void;
    onOpenNotifications?: () => void;
    pendingCount?: number;
    /** Diisi bila AI aktif dan layar Tanya AI sedang tidak terbuka */
    onOpenAi?: () => void;
    /** Beranda: latar gradien penuh di bagian atas, top bar menyatu dengannya */
    hero?: boolean;
}

export const Layout = ({ children, activeTab = 'home', onTabChange = () => { }, onFabClick, onOpenNotifications, pendingCount, onOpenAi, hero = false }: LayoutProps) => {
    return (
        <div className="min-h-screen bg-rp-canvas max-w-md mx-auto relative flex flex-col md:border-x md:border-rp-line">
            {hero && (
                <div aria-hidden className="print:hidden absolute inset-x-0 top-0 h-[356px] rounded-b-[32px] overflow-hidden bg-[linear-gradient(160deg,#0B3C7A_0%,#1550B8_55%,#1F5FDB_100%)]">
                    <div className="absolute -top-24 -right-16 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(90,176,228,.55),transparent_65%)]" />
                    <div className="absolute -bottom-28 -left-20 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(207,232,247,.18),transparent_65%)]" />
                    <div className="absolute top-0 right-0 w-48 h-full bg-white/[.04]" style={{ clipPath: 'polygon(55% 0, 100% 0, 100% 60%, 20% 100%, 0 100%)' }} />
                </div>
            )}
            <TopBar onOpenNotifications={onOpenNotifications} pendingCount={pendingCount} hero={hero} />
            {/* Ruang ekstra di bawah supaya tombol Tanya AI tidak menutupi isi terakhir */}
            <main className={`relative flex-1 px-4 pt-4 ${onOpenAi ? 'pb-44' : 'pb-28'}`}>
                {children}
            </main>
            {onOpenAi && <AiFab onClick={onOpenAi} />}
            <BottomNav activeTab={activeTab} onTabChange={onTabChange} onFabClick={onFabClick} />
        </div>
    );
};
