
export enum ExpenseCategory {
  Food = "Food",
  Transport = "Transport",
  Bills = "Bills",
  Entertainment = "Entertainment",
  Shopping = "Shopping",
  Health = "Health",
  Other = "Other",
}

export enum PaymentMethod {
  Cash = "Cash",
  Credit = "Credit",
}

export interface Expense {
  id: string;
  category: ExpenseCategory;
  paymentMethod: PaymentMethod;
  amount: number;
  date: string; // YYYY-MM-DD
  notes: string;
  image?: string; // Base64 encoded image
}

export interface User {
  username: string;
  name: string;
}
