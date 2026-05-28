"use client";

import { useSyncExternalStore, useCallback, useEffect } from "react";
import { Student, getPendingAmount, getRemainingClasses } from "./types";
import {
  getStudents,
  getServerStudents,
  subscribe,
  addOneClass,
  removeOneClass,
  addPayment,
  seedIfEmpty,
} from "./storage";

export function useStudents(): Student[] {
  return useSyncExternalStore(subscribe, getStudents, getServerStudents);
}

export function useStudent(id: string): Student | undefined {
  const students = useStudents();
  return students.find((s) => s.id === id);
}

export function useStudentActions(id: string) {
  const onAddOne = useCallback(() => addOneClass(id), [id]);
  const onRemoveOne = useCallback(() => removeOneClass(id), [id]);
  const onAddPayment = useCallback(
    (amount: number, date: string) => addPayment(id, amount, date),
    [id]
  );
  return { onAddOne, onRemoveOne, onAddPayment };
}

export function usePendingAmount(student: Student): number {
  return getPendingAmount(student);
}

export function useRemainingClasses(student: Student): number {
  return getRemainingClasses(student);
}

export function useSeedData() {
  const students = useStudents();

  useEffect(() => {
    if (students.length === 0) {
      seedIfEmpty();
    }
  }, [students.length]);
}
