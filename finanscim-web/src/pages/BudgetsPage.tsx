import { useState } from 'react';
import { useGetBudgetsQuery, useSetBudgetMutation } from '@/features/budgets/budgetsApi';
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi';
import { TransactionType } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Select } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Plus,
  Loader2,
  PiggyBank,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Target,
} from 'lucide-react';

const MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
];

export default function BudgetsPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    categoryId: '',
    amount: '',
  });

  const { data: result, isLoading } = useGetBudgetsQuery({ month, year });
  const { data: categoriesResult } = useGetCategoriesQuery(TransactionType.Expense);
  const [setBudget, { isLoading: isSetting }] = useSetBudgetMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await setBudget({
      categoryId: formData.categoryId,
      amount: parseFloat(formData.amount),
      month,
      year,
    });
    setShowModal(false);
    setFormData({ categoryId: '', amount: '' });
  };

  const budgets = result?.data || [];

  const totalBudget = budgets.reduce((acc, b) => acc + b.amount, 0);
  const totalSpent = budgets.reduce((acc, b) => acc + b.spentAmount, 0);
  const totalRemaining = totalBudget - totalSpent;
  const overallPercentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'bg-red-500';
    if (percentage >= 80) return 'bg-amber-500';
    return 'bg-green-500';
  };

  const getStatusBadge = (percentage: number) => {
    if (percentage >= 100) {
      return <Badge variant="destructive" className="gap-1"><AlertTriangle className="h-3 w-3" />Aşıldı</Badge>;
    }
    if (percentage >= 80) {
      return <Badge variant="warning" className="gap-1"><AlertTriangle className="h-3 w-3" />Dikkat</Badge>;
    }
    return <Badge variant="success" className="gap-1"><CheckCircle className="h-3 w-3" />İyi</Badge>;
  };

  if (isLoading) {
    return <BudgetsSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bütçeler</h1>
          <p className="text-muted-foreground">Aylık harcama limitlerini belirleyin ve takip edin</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* Month Selector */}
          <Select
            value={month.toString()}
            onChange={(e) => setMonth(parseInt(e.target.value))}
            options={MONTHS.map((name, i) => ({ value: (i + 1).toString(), label: name }))}
            className="w-32"
          />

          {/* Year Selector */}
          <Select
            value={year.toString()}
            onChange={(e) => setYear(parseInt(e.target.value))}
            options={Array.from({ length: 5 }, (_, i) => now.getFullYear() - 2 + i).map((y) => ({
              value: y.toString(),
              label: y.toString(),
            }))}
            className="w-24"
          />

          <Dialog open={showModal} onOpenChange={setShowModal}>
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2">
                <Plus className="h-5 w-5" />
                Bütçe Belirle
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Bütçe Belirle</DialogTitle>
                <DialogDescription>
                  {MONTHS[month - 1]} {year} için kategori bütçesi belirleyin.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Kategori</Label>
                  <Select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    placeholder="Kategori seçin"
                    options={
                      categoriesResult?.data?.map((cat) => ({
                        value: cat.id,
                        label: `${cat.icon} ${cat.name}`,
                      })) || []
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Bütçe Tutarı</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₺</span>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      className="pl-8"
                      required
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                    İptal
                  </Button>
                  <Button type="submit" disabled={isSetting || !formData.categoryId || !formData.amount}>
                    {isSetting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Kaydediliyor...
                      </>
                    ) : (
                      'Kaydet'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      {budgets.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Toplam Bütçe
              </CardTitle>
              <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Target className="h-4 w-4 text-blue-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {formatCurrency(totalBudget)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {MONTHS[month - 1]} {year}
              </p>
            </CardContent>
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-blue-600" />
          </Card>

          <Card className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Harcanan
              </CardTitle>
              <div className="h-8 w-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                <TrendingDown className="h-4 w-4 text-red-500" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(totalSpent)}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Progress
                  value={Math.min(overallPercentage, 100)}
                  className="h-2 flex-1"
                  indicatorClassName={getProgressColor(overallPercentage)}
                />
                <span className="text-xs font-medium">%{overallPercentage.toFixed(0)}</span>
              </div>
            </CardContent>
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-red-600" />
          </Card>

          <Card className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Kalan
              </CardTitle>
              <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                totalRemaining >= 0 ? 'bg-green-500/10' : 'bg-red-500/10'
              }`}>
                {totalRemaining >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${totalRemaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(totalRemaining)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {totalRemaining >= 0 ? 'Bütçe dahilinde' : 'Bütçe aşıldı'}
              </p>
            </CardContent>
            <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${
              totalRemaining >= 0 ? 'from-green-500 to-green-600' : 'from-red-500 to-red-600'
            }`} />
          </Card>
        </div>
      )}

      {/* Budget Cards */}
      {budgets.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <PiggyBank className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">Henüz bütçe belirlenmedi</h3>
            <p className="text-muted-foreground mt-1 max-w-sm">
              {MONTHS[month - 1]} {year} için henüz bütçe belirlemediniz.
              "Bütçe Belirle" butonuna tıklayarak başlayın.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {budgets.map((budget) => (
            <Card key={budget.id} className="relative overflow-hidden hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="h-10 w-10 rounded-lg flex items-center justify-center text-lg"
                      style={{ backgroundColor: `${budget.categoryColor}20` }}
                    >
                      {budget.categoryIcon || '📁'}
                    </div>
                    <CardTitle className="text-base">{budget.categoryName}</CardTitle>
                  </div>
                  {getStatusBadge(budget.spentPercentage)}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">İlerleme</span>
                    <span className="font-medium">%{budget.spentPercentage.toFixed(0)}</span>
                  </div>
                  <Progress
                    value={Math.min(budget.spentPercentage, 100)}
                    className="h-3"
                    indicatorClassName={getProgressColor(budget.spentPercentage)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Harcanan</p>
                    <p className="text-lg font-semibold text-red-600">
                      {formatCurrency(budget.spentAmount)}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Bütçe</p>
                    <p className="text-lg font-semibold">
                      {formatCurrency(budget.amount)}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Kalan</span>
                    <span className={`text-lg font-bold ${
                      budget.remainingAmount >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {formatCurrency(budget.remainingAmount)}
                    </span>
                  </div>
                </div>
              </CardContent>

              {/* Bottom border based on status */}
              <div className={`absolute bottom-0 left-0 right-0 h-1 ${getProgressColor(budget.spentPercentage)}`} />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function BudgetsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Skeleton className="h-9 w-32 mb-2" />
          <Skeleton className="h-5 w-72" />
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-36" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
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

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i}>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <Skeleton className="h-5 w-24" />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-3 w-full" />
              <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
