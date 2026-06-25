<script lang="ts">
    import Breadcrumbs from '$ui/Breadcrumbs.svelte';
    import KPICard from '$dashboard/KPICard.svelte';
    import StatCard from '$dashboard/StatCard.svelte';
    import Card from '$ui/Card.svelte';
    import Button from '$ui/Button.svelte';
    import { DollarSign, ShoppingCart, Users, TrendingUp, Package, Eye, ArrowUpRight, Download } from 'lucide-svelte';

    let kpiData = [
        { title: 'Total Revenue', value: 45231.89, change: 12.5, format: 'currency' as const, trend: 'increase' as const, icon: DollarSign, description: 'vs last month' },
        { title: 'Orders', value: 1247, change: 8.2, format: 'number' as const, trend: 'increase' as const, icon: ShoppingCart, description: 'vs last month' },
        { title: 'Customers', value: 892, change: -3.1, format: 'number' as const, trend: 'decrease' as const, icon: Users, description: 'vs last month' },
        { title: 'Conversion Rate', value: 3.24, change: 1.8, format: 'percent' as const, trend: 'increase' as const, icon: TrendingUp, description: 'vs last month' }
    ];

    let recentOrders = [
        { id: '#ORD-001', customer: 'Alice Johnson', status: 'Shipped', total: '$124.50', date: '2 hours ago' },
        { id: '#ORD-002', customer: 'Bob Smith', status: 'Processing', total: '$89.99', date: '5 hours ago' },
        { id: '#ORD-003', customer: 'Carol Davis', status: 'Pending', total: '$245.00', date: 'Yesterday' },
        { id: '#ORD-004', customer: 'David Wilson', status: 'Delivered', total: '$67.50', date: 'Yesterday' },
        { id: '#ORD-005', customer: 'Eve Martinez', status: 'Processing', total: '$312.00', date: '2 days ago' }
    ];

    let topProducts = [
        { name: 'Wireless Headphones', sold: 342, revenue: '$51,300', stock: 45 },
        { name: 'Cotton T-Shirt', sold: 289, revenue: '$8,670', stock: 230 },
        { name: 'Smart Watch', sold: 156, revenue: '$46,800', stock: 12 },
        { name: 'Leather Wallet', sold: 134, revenue: '$8,040', stock: 78 },
        { name: 'Running Shoes', sold: 98, revenue: '$9,800', stock: 34 }
    ];

    const statusColors: Record<string, string> = {
        Shipped: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100',
        Processing: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
        Pending: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100',
        Delivered: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
    };
</script>

<div class="space-y-6">
    <Breadcrumbs items={[]} />

    <div class="flex items-center justify-between">
        <div>
            <h1 class="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p class="text-muted-foreground mt-1">Welcome back! Here's what's happening with your store today.</p>
        </div>
        <Button>
            <Download class="h-4 w-4" />
            Export Report
        </Button>
    </div>

    <!-- KPI Cards -->
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {#each kpiData as kpi}
            <KPICard {...kpi} />
        {/each}
    </div>

    <div class="grid gap-6 lg:grid-cols-7">
        <!-- Recent Orders -->
        <div class="lg:col-span-4">
            <Card title="Recent Orders" description="Latest orders across your store">
                <div class="overflow-x-auto">
                    <table class="w-full text-sm">
                        <thead>
                            <tr class="border-b text-muted-foreground">
                                <th class="text-left font-medium pb-3">Order</th>
                                <th class="text-left font-medium pb-3">Customer</th>
                                <th class="text-left font-medium pb-3">Status</th>
                                <th class="text-right font-medium pb-3">Total</th>
                                <th class="text-right font-medium pb-3">Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {#each recentOrders as order}
                                <tr class="border-b last:border-0 hover:bg-muted/50 transition-colors">
                                    <td class="py-3 font-medium">{order.id}</td>
                                    <td class="py-3">{order.customer}</td>
                                    <td class="py-3">
                                        <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium {statusColors[order.status]}">
                                            {order.status}
                                        </span>
                                    </td>
                                    <td class="py-3 text-right">{order.total}</td>
                                    <td class="py-3 text-right text-muted-foreground">{order.date}</td>
                                </tr>
                            {/each}
                        </tbody>
                    </table>
                </div>
                <div class="mt-4 pt-4 border-t text-right">
                    <a href="/admin/orders" class="text-sm text-primary hover:underline inline-flex items-center gap-1">
                        View all orders
                        <ArrowUpRight class="h-3.5 w-3.5" />
                    </a>
                </div>
            </Card>
        </div>

        <!-- Top Products -->
        <div class="lg:col-span-3">
            <Card title="Top Products" description="Best selling products this month">
                <div class="space-y-4">
                    {#each topProducts as product, i}
                        <div class="flex items-center gap-3">
                            <span class="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground">
                                {i + 1}
                            </span>
                            <div class="flex-1 min-w-0">
                                <p class="text-sm font-medium truncate">{product.name}</p>
                                <p class="text-xs text-muted-foreground">{product.sold} sold &middot; {product.revenue}</p>
                            </div>
                            <div class="text-right text-xs text-muted-foreground">
                                {product.stock} in stock
                            </div>
                        </div>
                    {/each}
                </div>
            </Card>
        </div>
    </div>
</div>

<script lang="ts" context="module">
    import { Download } from 'lucide-svelte';
</script>
