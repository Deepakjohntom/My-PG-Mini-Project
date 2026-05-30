import { useApp } from '@/context/AppContext';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell,
    AreaChart,
    Area
} from 'recharts';
import { DollarSign, TrendingUp, Calendar, ArrowUpRight } from 'lucide-react';

export default function AdminRevenue() {
    const { bookings } = useApp();

    // Process bookings to get monthly revenue
    const monthlyDataMap: Record<string, number> = {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    // Initialize last 6 months
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthLabel = months[d.getMonth()];
        monthlyDataMap[monthLabel] = 0;
    }

    // Aggregate confirmed bookings
    bookings.filter(b => b.status === 'confirmed').forEach(booking => {
        const date = new Date(booking.entranceDate);
        const monthLabel = months[date.getMonth()];
        if (monthlyDataMap[monthLabel] !== undefined) {
            monthlyDataMap[monthLabel] += booking.totalAmount;
        }
    });

    const chartData = Object.entries(monthlyDataMap).map(([month, profit]) => ({
        month,
        profit
    }));

    const totalRevenue = chartData.reduce((acc, curr) => acc + curr.profit, 0);
    const avgMonthly = totalRevenue / chartData.length;

    return (
        <div className="p-6 md:p-8 space-y-8">
            <div>
                <h1 className="font-display text-3xl font-bold">Revenue Analytics</h1>
                <p className="text-muted-foreground">Track your monthly profit and earnings trends.</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-card p-6 border-l-4 border-primary">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-primary" />
                        </div>
                        <p className="text-sm text-muted-foreground font-medium">Total Revenue (6m)</p>
                    </div>
                    <p className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</p>
                </div>

                <div className="glass-card p-6 border-l-4 border-green-500">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-green-500" />
                        </div>
                        <p className="text-sm text-muted-foreground font-medium">Avg. Monthly Profit</p>
                    </div>
                    <p className="text-2xl font-bold">₹{Math.round(avgMonthly).toLocaleString()}</p>
                </div>

                <div className="glass-card p-6 border-l-4 border-blue-500">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                            <Calendar className="w-6 h-6 text-blue-500" />
                        </div>
                        <p className="text-sm text-muted-foreground font-medium">Best Month</p>
                    </div>
                    <p className="text-2xl font-bold">
                        {chartData.length > 0 ? chartData.reduce((prev, current) => (prev.profit > current.profit) ? prev : current).month : 'N/A'}
                    </p>
                </div>
            </div>

            {/* Main Chart */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="font-display font-semibold text-xl">Profit Overview</h3>
                    <div className="flex items-center gap-2 text-xs font-medium text-green-500 bg-green-500/10 px-2 py-1 rounded-full">
                        <ArrowUpRight className="w-3 h-3" />
                        <span>Growthing</span>
                    </div>
                </div>

                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
                            <XAxis
                                dataKey="month"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: 'currentColor', opacity: 0.5, fontSize: 12 }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: 'currentColor', opacity: 0.5, fontSize: 12 }}
                                tickFormatter={(value) => `₹${value}`}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'hsl(var(--card))',
                                    borderColor: 'hsl(var(--border))',
                                    borderRadius: '12px',
                                    color: 'hsl(var(--foreground))'
                                }}
                                itemStyle={{ color: 'hsl(var(--primary))' }}
                                cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 2, strokeDasharray: '5 5' }}
                            />
                            <Area
                                type="monotone"
                                dataKey="profit"
                                stroke="hsl(var(--primary))"
                                strokeWidth={3}
                                fillOpacity={1}
                                fill="url(#colorProfit)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
