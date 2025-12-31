import { useState } from 'react';
import { useGetCategoriesQuery, useCreateCategoryMutation, useDeleteCategoryMutation } from '@/features/categories/categoriesApi';
import { TransactionType } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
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
  Trash2,
  Loader2,
  TrendingUp,
  TrendingDown,
  Palette,
  Smile,
  FolderOpen,
} from 'lucide-react';

const EMOJI_OPTIONS = ['🍔', '🚗', '🏠', '💡', '🛒', '🎬', '✈️', '💊', '📚', '🎮', '👕', '💼', '💰', '🎁', '📱', '🏋️'];
const COLOR_OPTIONS = ['#22c55e', '#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16'];

export default function CategoriesPage() {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: TransactionType.Expense,
    icon: '📁',
    color: '#6366f1',
  });

  const { data: result, isLoading } = useGetCategoriesQuery(undefined);
  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createCategory({
      name: formData.name,
      type: formData.type,
      icon: formData.icon || undefined,
      color: formData.color || undefined,
    });
    setShowModal(false);
    setFormData({ name: '', type: TransactionType.Expense, icon: '📁', color: '#6366f1' });
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bu kategoriyi silmek istediğinize emin misiniz?')) {
      await deleteCategory(id);
    }
  };

  const categories = result?.data || [];
  const incomeCategories = categories.filter(c => c.type === TransactionType.Income);
  const expenseCategories = categories.filter(c => c.type === TransactionType.Expense);

  if (isLoading) {
    return <CategoriesSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Kategoriler</h1>
          <p className="text-muted-foreground">Gelir ve gider kategorilerinizi yönetin</p>
        </div>
        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogTrigger asChild>
            <Button size="lg" className="gap-2">
              <Plus className="h-5 w-5" />
              Yeni Kategori
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Yeni Kategori Ekle</DialogTitle>
              <DialogDescription>
                Gelir veya gider için yeni bir kategori oluşturun.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label>Kategori Adı</Label>
                <Input
                  type="text"
                  placeholder="Örn: Market Alışverişi"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Kategori Türü</Label>
                <Select
                  value={formData.type.toString()}
                  onChange={(e) => setFormData({ ...formData, type: parseInt(e.target.value) })}
                  options={[
                    { value: TransactionType.Expense.toString(), label: '📉 Gider' },
                    { value: TransactionType.Income.toString(), label: '📈 Gelir' },
                  ]}
                />
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Smile className="h-4 w-4" />
                  İkon Seçin
                </Label>
                <div className="grid grid-cols-8 gap-2">
                  {EMOJI_OPTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setFormData({ ...formData, icon: emoji })}
                      className={`h-10 w-10 rounded-lg text-xl flex items-center justify-center transition-all ${
                        formData.icon === emoji
                          ? 'bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2'
                          : 'bg-muted hover:bg-accent'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  Renk Seçin
                </Label>
                <div className="grid grid-cols-10 gap-2">
                  {COLOR_OPTIONS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({ ...formData, color })}
                      className={`h-8 w-8 rounded-full transition-all ${
                        formData.color === color
                          ? 'ring-2 ring-offset-2 ring-foreground scale-110'
                          : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* Preview */}
              <div className="p-4 rounded-lg border bg-muted/50">
                <Label className="text-xs text-muted-foreground mb-2 block">Önizleme</Label>
                <div className="flex items-center gap-3">
                  <div
                    className="h-12 w-12 rounded-xl flex items-center justify-center text-xl"
                    style={{ backgroundColor: `${formData.color}20` }}
                  >
                    {formData.icon}
                  </div>
                  <div>
                    <p className="font-medium">{formData.name || 'Kategori Adı'}</p>
                    <Badge variant={formData.type === TransactionType.Income ? 'success' : 'destructive'}>
                      {formData.type === TransactionType.Income ? 'Gelir' : 'Gider'}
                    </Badge>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                  İptal
                </Button>
                <Button type="submit" disabled={isCreating || !formData.name}>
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

      {/* Category Lists */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Income Categories */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <CardTitle>Gelir Kategorileri</CardTitle>
                <CardDescription>{incomeCategories.length} kategori</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {incomeCategories.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <FolderOpen className="h-12 w-12 text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">Henüz gelir kategorisi yok</p>
              </div>
            ) : (
              <div className="space-y-2">
                {incomeCategories.map((category) => (
                  <div
                    key={category.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="h-10 w-10 rounded-lg flex items-center justify-center text-lg"
                        style={{ backgroundColor: `${category.color}20` || '#e5e7eb' }}
                      >
                        {category.icon || '📁'}
                      </div>
                      <div>
                        <p className="font-medium">{category.name}</p>
                        {category.isDefault && (
                          <Badge variant="secondary" className="text-xs">
                            Varsayılan
                          </Badge>
                        )}
                      </div>
                    </div>
                    {!category.isDefault && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(category.id)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expense Categories */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                <TrendingDown className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <CardTitle>Gider Kategorileri</CardTitle>
                <CardDescription>{expenseCategories.length} kategori</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {expenseCategories.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <FolderOpen className="h-12 w-12 text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">Henüz gider kategorisi yok</p>
              </div>
            ) : (
              <div className="space-y-2">
                {expenseCategories.map((category) => (
                  <div
                    key={category.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="h-10 w-10 rounded-lg flex items-center justify-center text-lg"
                        style={{ backgroundColor: `${category.color}20` || '#e5e7eb' }}
                      >
                        {category.icon || '📁'}
                      </div>
                      <div>
                        <p className="font-medium">{category.name}</p>
                        {category.isDefault && (
                          <Badge variant="secondary" className="text-xs">
                            Varsayılan
                          </Badge>
                        )}
                      </div>
                    </div>
                    {!category.isDefault && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(category.id)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function CategoriesSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Skeleton className="h-9 w-48 mb-2" />
          <Skeleton className="h-5 w-72" />
        </div>
        <Skeleton className="h-11 w-36" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {[1, 2].map((i) => (
          <Card key={i}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div>
                  <Skeleton className="h-5 w-32 mb-1" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[1, 2, 3].map((j) => (
                  <div key={j} className="flex items-center gap-3 p-3">
                    <Skeleton className="h-10 w-10 rounded-lg" />
                    <Skeleton className="h-5 w-32" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
