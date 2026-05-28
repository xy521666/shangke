export interface Payment {
  id: string;
  amount: number;
  date: string;
}

export interface Student {
  id: string;
  name: string;
  group: string;
  attendedClasses: number;
  totalClasses: number;
  pricePerClass: number;
  paidAmount: number;
  payments: Payment[];
}

export function getPendingAmount(student: Student): number {
  return student.attendedClasses * student.pricePerClass - student.paidAmount;
}

export function getRemainingClasses(student: Student): number {
  return student.totalClasses - student.attendedClasses;
}
