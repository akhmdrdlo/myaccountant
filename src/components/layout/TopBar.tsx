import { useEffect, useState } from 'react';
import { Sun, Moon, Bell } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useThemeStore } from '../../store/useThemeStore';

interface TopBarProps {
    onOpenNotifications?: () => void;
    pendingCount?: number;
    /** Di atas latar gradien beranda: transparan, berubah solid setelah digulir */
    hero?: boolean;
}

export const TopBar = ({ onOpenNotifications, pendingCount = 0, hero = false }: TopBarProps) => {
    const { theme, toggleTheme } = useThemeStore();
    const isDarkMode = theme === 'dark';
    const [scrolled, setScrolled] = useState(false);
    useEffect(() => {
        if (!hero) return;
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [hero]);
    const onHero = hero; // teks putih di atas gradien maupun bar navy saat digulir
    const iconBtn = onHero ? 'text-white/85 hover:bg-white/10 hover:text-white' : 'text-rp-ink-2 hover:bg-rp-surface-2 hover:text-rp-royal';

    return (
        <header className={cn('print:hidden sticky top-0 z-40 w-full flex justify-between items-center h-14 px-4 transition-colors duration-200',
            !hero ? 'bg-rp-surface/95 backdrop-blur border-b border-rp-line' : scrolled ? 'bg-[#0B3C7A] shadow-rp-2' : 'bg-transparent')}>
            <div className="flex items-center gap-2">
                <img src="/banklogo.png" alt="" className="w-7 h-7 object-contain" />
                <span className={cn('text-lg font-bold tracking-tight', onHero ? 'text-white' : 'text-rp-navy')}>Rplanner</span>
            </div>

            <div className="flex items-center gap-1">
                <button
                    onClick={onOpenNotifications}
                    aria-label={pendingCount > 0 ? `Notifikasi, ${pendingCount} transaksi menunggu konfirmasi` : 'Notifikasi & catat otomatis'}
                    className={cn('relative w-11 h-11 flex items-center justify-center rounded-xl transition', iconBtn)}
                >
                    <Bell className="w-5 h-5" />
                    {pendingCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rp-action text-white text-[11px] font-bold leading-[18px] text-center rp-num">
                            {pendingCount > 9 ? '9+' : pendingCount}
                        </span>
                    )}
                </button>
                <button
                    onClick={toggleTheme}
                    aria-label={isDarkMode ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
                    className={cn('w-11 h-11 flex items-center justify-center rounded-xl transition', iconBtn)}
                >
                    {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
            </div>
        </header>
    );
};
