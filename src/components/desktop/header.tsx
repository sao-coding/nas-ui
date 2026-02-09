import { IconClock, IconSearch } from "@tabler/icons-react";
import { useEffect, useState } from "react";

const Header = () => {
    const [time, setTime] = useState(new Date());

    // 每分鐘更新一次時間
    useEffect(() => {
        const interval = setInterval(() => {
            setTime(new Date());
        }, 60000); // 60000ms = 1 minute
        return () => clearInterval(interval);
    }, []);

    // 每秒更新一次時間以確保秒數也能顯示
    // useEffect(() => {
    //     const interval = setInterval(() => {
    //         setTime(new Date());
    //     }, 1000); // 1000ms = 1 second
    //     return () => clearInterval(interval);
    // }, []);

    return (
        <div className="h-12 w-full border-b border-gray-700 flex items-center justify-between px-4">
            <div className="">NAS OS</div>
            <div className="bg-gray-900 rounded-md flex items-center gap-4 px-4 text-white">
                {/* 顯示時間和其他狀態圖標 */}
                <div className="flex items-center gap-1 font-mono px-2 py-1 -ml-4 bg-amber-500/20 rounded-md">
                    <IconClock size={16} />
                    {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
                {/* 其他狀態圖標可以放在這裡 */}
                <div className="">
                    <IconSearch size={16} />
                </div>
            </div>
        </div>
    );
}

export default Header;