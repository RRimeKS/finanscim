export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string | null;
  color: string | null;
  isDefault: boolean;
}

export enum TransactionType {
  Income = 1,
  Expense = 2,
}

export interface Transaction {
  id: string;
  amount: number;
  description: string | null;
  date: string;
  type: TransactionType;
  categoryId: string;
  categoryName: string;
  categoryIcon: string | null;
  categoryColor: string | null;
}

export interface Budget {
  id: string;
  categoryId: string;
  categoryName: string;
  categoryIcon: string | null;
  categoryColor: string | null;
  amount: number;
  spentAmount: number;
  remainingAmount: number;
  spentPercentage: number;
  month: number;
  year: number;
}

export interface CategorySummary {
  categoryId: string;
  categoryName: string;
  categoryColor: string | null;
  totalAmount: number;
  transactionCount: number;
}

export interface Dashboard {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  categorySummaries: CategorySummary[];
  recentTransactions: Transaction[];
}

export interface PaginatedList<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface ApiResult<T> {
  isSuccess: boolean;
  data: T | null;
  error: string | null;
  statusCode: number;
}
