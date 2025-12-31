import { useGetDashboardQuery } from '@/features/dashboard/dashboardApi';
import { TransactionType } from '@/types';
import { formatCurrency, formatShortDate } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Target,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  AreaChart,
  Area,
} from 'recharts';

const COLORS = ['#22c55e', '#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

export default function DashboardPage() {
  const { data: result, isLoading } = useGetDashboardQuery({});

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const dashboard = result?.data;

  if (!dashboard) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="text-lg font-semibold">Veri Yüklenemedi</h3>
              <p className="text-sm text-muted-foreground mt-2">
                Dashboard verilerini yüklerken bir hata oluştu.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const pieData = dashboard.categorySummaries.map((cat, index) => ({
    name: cat.categoryName,
    value: cat.totalAmount,
    color: cat.categoryColor || COLORS[index % COLORS.length],
  }));

  const savingsRate = dashboard.totalIncome > 0
    ? ((dashboard.totalIncome - dashboard.totalExpense) / dashboard.totalIncome * 100).toFixed(1)
    : '0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Finansal durumunuzun genel görünümü
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Toplam Gelir
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-green-500/10 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(dashboard.totalIncome)}
            </div>
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              <ArrowUpRight className="h-3 w-3 text-green-500 mr-1" />
              Bu ay
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-green-600" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Toplam Gider
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-red-500/10 flex items-center justify-center">
              <TrendingDown className="h-4 w-4 text-red-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(dashboard.totalExpense)}
            </div>
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              <ArrowDownRight className="h-3 w-3 text-red-500 mr-1" />
              Bu ay
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-red-600" />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Net Bakiye
            </CardTitle>
            <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${
              dashboard.balance >= 0 ? 'bg-blue-500/10' : 'bg-red-500/10'
            }`}>
              <Wallet className={`h-4 w-4 ${dashboard.balance >= 0 ? 'text-blue-500' : 'text-red-500'}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${dashboard.balance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
              {formatCurrency(dashboard.balance)}
            </div>
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              <DollarSign className="h-3 w-3 mr-1" />
              Gelir - Gider
            </div>
          </CardContent>
          <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${
            dashboard.balance >= 0 ? 'from-blue-500 to-blue-600' : 'from-red-500 to-red-600'
          }`} />
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tasarruf Oranı
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <Target className="h-4 w-4 text-purple-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              %{savingsRate}
            </div>
            <Progress
              value={parseFloat(savingsRate)}
              className="mt-2 h-2"
              indicatorClassName="bg-purple-500"
            />
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-purple-600" />
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-4 lg:grid-cols-7">
        {/* Expense by Category Pie Chart */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Kategorilere Göre Giderler</CardTitle>
            <CardDescription>Bu ayki harcamalarınızın dağılımı</CardDescription>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatCurrency(value as number)}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                <div className="text-center">
                  <div className="text-4xl mb-2">📈</div>
                  <p>Henüz gider verisi yok</p>
                </div>
              </div>
            )}
            {/* Legend */}
            <div className="mt-4 flex flex-wrap gap-2 justify-center">
              {pieData.slice(0, 6).map((item, index) => (
                <div key={index} className="flex items-center gap-1.5">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-xs text-muted-foreground">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Son İşlemler</CardTitle>
            <CardDescription>En son gerçekleştirdiğiniz işlemler</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboard.recentTransactions.length > 0 ? (
                dashboard.recentTransactions.slice(0, 6).map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg"
                      style={{ backgroundColor: `${transaction.categoryColor}20` || '#f3f4f6' }}
                    >
                      {transaction.categoryIcon || '💰'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {transaction.description || transaction.categoryName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {formatShortDate(transaction.date)}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`font-semibold ${
                          transaction.type === TransactionType.Income
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}
                      >
                        {transaction.type === TransactionType.Income ? '+' : '-'}
                        {formatCurrency(transaction.amount)}
                      </span>
                      <Badge
                        variant={transaction.type === TransactionType.Income ? 'success' : 'destructive'}
                        className="ml-2 text-xs"
                      >
                        {transaction.type === TransactionType.Income ? 'Gelir' : 'Gider'}
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex items-center justify-center h-[200px] text-muted-foreground">
                  <div className="text-center">
                    <div className="text-4xl mb-2">📋</div>
                    <p>Henüz işlem yok</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Summary Cards */}
      {dashboard.categorySummaries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Kategori Özeti</CardTitle>
            <CardDescription>Her kategorideki toplam harcamalarınız</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {dashboard.categorySummaries.slice(0, 8).map((category, index) => {
                const percentage = dashboard.totalExpense > 0
                  ? (category.totalAmount / dashboard.totalExpense * 100)
                  : 0;
                return (
                  <div
                    key={index}
                    className="p-4 rounded-lg border bg-card hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="h-10 w-10 rounded-lg flex items-center justify-center text-lg"
                        style={{ backgroundColor: `${category.categoryColor}20` }}
                      >
                        📁
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{category.categoryName}</p>
                        <p className="text-xs text-muted-foreground">%{percentage.toFixed(1)} toplam</p>
                      </div>
                    </div>
                    <p className="text-lg font-bold">{formatCurrency(category.totalAmount)}</p>
                    <Progress
                      value={percentage}
                      className="mt-2 h-1.5"
                      indicatorClassName={`bg-[${category.categoryColor}]`}
                      style={{ '--indicator-color': category.categoryColor } as React.CSSProperties}
                    />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-9 w-48 mb-2" />
        <Skeleton className="h-5 w-72" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-32 mb-2" />
              <Skeleton className="h-3 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-7">
        <Card className="lg:col-span-3">
          <CardHeader>
            <Skeleton className="h-6 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[300px] w-full rounded-lg" />
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <Skeleton className="h-6 w-32 mb-2" />
            <Skeleton className="h-4 w-56" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-32 mb-1" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-5 w-20" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
