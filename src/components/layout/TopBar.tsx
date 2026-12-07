import { Sun, Moon, Bell } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useThemeStore } from '../../store/useThemeStore';

interface TopBarProps {
    onOpenNotifications?: () => void;
    pendingCount?: number;
}

export const TopBar = ({ onOpenNotifications, pendingCount = 0 }: TopBarProps) => {
    const { theme, toggleTheme } = useThemeStore();
    const isDarkMode = theme === 'dark';
    const iconBtn = 'text-white/85 hover:bg-white/10 hover:text-white';

    return (
        <header className="print:hidden sticky top-0 z-40 w-full flex justify-between items-center h-14 px-4 bg-rp-rail text-white">
            <div className="flex items-center gap-2">
                <img src="/banklogo.png" alt="" className="w-7 h-7 object-contain" />
                <span className="text-lg font-extrabold tracking-tight text-white">Rplanner</span>
            </div>

            <div className="flex items-center gap-1">
                <button
                    onClick={onOpenNotifications}
                    aria-label={pendingCount > 0 ? `Notifikasi, ${pendingCount} transaksi menunggu konfirmasi` : 'Notifikasi & catat otomatis'}
                    className={cn('relative w-11 h-11 flex items-center justify-center rounded-xl transition', iconBtn)}
                >
                    <Bell className="w-5 h-5" />
                    {pendingCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rp-action text-rp-on-action text-[11px] font-bold leading-[18px] text-center rp-num">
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
