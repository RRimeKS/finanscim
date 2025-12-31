import { useState } from 'react';
import { useGetTransactionsQuery, useCreateTransactionMutation, useDeleteTransactionMutation } from '@/features/transactions/transactionsApi';
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi';
import { TransactionType } from '@/types';
import { formatCurrency, formatShortDate } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Filter,
  Search,
  Loader2,
} from 'lucide-react';

export default function TransactionsPage() {
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    type: TransactionType.Expense,
    categoryId: '',
  });

  const { data: result, isLoading } = useGetTransactionsQuery({ page, pageSize: 10 });
  const { data: categoriesResult } = useGetCategoriesQuery(formData.type);
  const [createTransaction, { isLoading: isCreating }] = useCreateTransactionMutation();
  const [deleteTransaction] = useDeleteTransactionMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createTransaction({
      amount: parseFloat(formData.amount),
      description: formData.description || undefined,
      date: formData.date,
      type: formData.type,
      categoryId: formData.categoryId,
    });
    setShowModal(false);
    setFormData({
      amount: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      type: TransactionType.Expense,
      categoryId: '',
    });
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bu işlemi silmek istediğinize emin misiniz?')) {
      await deleteTransaction(id);
    }
  };

  const transactions = result?.data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">İşlemler</h1>
          <p className="text-muted-foreground">Tüm gelir ve giderlerinizi görüntüleyin</p>
        </div>
        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogTrigger asChild>
            <Button size="lg" className="gap-2">
              <Plus className="h-5 w-5" />
              Yeni İşlem
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Yeni İşlem Ekle</DialogTitle>
              <DialogDescription>
                Gelir veya gider eklemek için aşağıdaki formu doldurun.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>İşlem Türü</Label>
                  <Select
                    value={formData.type.toString()}
                    onChange={(e) =>
                      setFormData({ ...formData, type: parseInt(e.target.value), categoryId: '' })
                    }
                    options={[
                      { value: TransactionType.Expense.toString(), label: 'Gider' },
                      { value: TransactionType.Income.toString(), label: 'Gelir' },
                    ]}
                  />
                </div>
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
              </div>
              <div className="space-y-2">
                <Label>Tutar</Label>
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
              <div className="space-y-2">
                <Label>Tarih</Label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Açıklama (opsiyonel)</Label>
                <Input
                  type="text"
                  placeholder="Açıklama girin..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                  İptal
                </Button>
                <Button type="submit" disabled={isCreating || !formData.categoryId}>
                  {isCreating ? (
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

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>İşlem Geçmişi</CardTitle>
          <CardDescription>
            {transactions?.totalCount || 0} işlem bulundu
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-[200px]" />
                    <Skeleton className="h-3 w-[150px]" />
                  </div>
                  <Skeleton className="h-6 w-[100px]" />
                </div>
              ))}
            </div>
          ) : transactions?.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="text-6xl mb-4">📋</div>
              <h3 className="text-lg font-semibold">Henüz işlem yok</h3>
              <p className="text-muted-foreground mt-1">
                İlk işleminizi eklemek için "Yeni İşlem" butonuna tıklayın.
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tarih</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Açıklama</TableHead>
                    <TableHead>Tür</TableHead>
                    <TableHead className="text-right">Tutar</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions?.items.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          {formatShortDate(transaction.date)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div
                            className="h-8 w-8 rounded-lg flex items-center justify-center text-sm"
                            style={{ backgroundColor: `${transaction.categoryColor}20` }}
                          >
                            {transaction.categoryIcon || '📁'}
                          </div>
                          <span>{transaction.categoryName}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {transaction.description || '-'}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={transaction.type === TransactionType.Income ? 'success' : 'destructive'}
                          className="gap-1"
                        >
                          {transaction.type === TransactionType.Income ? (
                            <>
                              <ArrowUpRight className="h-3 w-3" />
                              Gelir
                            </>
                          ) : (
                            <>
                              <ArrowDownRight className="h-3 w-3" />
                              Gider
                            </>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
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
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(transaction.id)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {transactions && transactions.totalPages > 1 && (
                <div className="flex items-center justify-between mt-6 pt-4 border-t">
                  <p className="text-sm text-muted-foreground">
                    Sayfa {transactions.page} / {transactions.totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={!transactions.hasPreviousPage}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Önceki
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => p + 1)}
                      disabled={!transactions.hasNextPage}
                    >
                      Sonraki
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
