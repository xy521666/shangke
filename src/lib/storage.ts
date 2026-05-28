import { Student } from "./types";

const STORAGE_KEY = "shangke-students";
const STORAGE_INITIALIZED_KEY = "shangke-students-initialized";
const EMPTY_STUDENTS: Student[] = [];

let cachedRaw: string | null = null;
let cachedStudents: Student[] = EMPTY_STUDENTS;

type Listener = () => void;
const listeners = new Set<Listener>();

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  listeners.forEach((fn) => fn());
}

export function getServerStudents(): Student[] {
  return EMPTY_STUDENTS;
}

export function getStudents(): Student[] {
  if (typeof window === "undefined") return EMPTY_STUDENTS;

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    cachedRaw = null;
    cachedStudents = EMPTY_STUDENTS;
    return cachedStudents;
  }

  if (raw === cachedRaw) return cachedStudents;

  try {
    cachedStudents = JSON.parse(raw) as Student[];
    cachedRaw = raw;
  } catch {
    cachedStudents = EMPTY_STUDENTS;
    cachedRaw = raw;
  }

  return cachedStudents;
}

export function saveStudents(students: Student[]) {
  if (typeof window === "undefined") return;

  cachedStudents = students;
  cachedRaw = JSON.stringify(students);
  localStorage.setItem(STORAGE_KEY, cachedRaw);
  localStorage.setItem(STORAGE_INITIALIZED_KEY, "true");
  notify();
}

export function getStudent(id: string): Student | undefined {
  return getStudents().find((s) => s.id === id);
}

export function updateStudent(id: string, fn: (s: Student) => Student) {
  const students = getStudents();
  const idx = students.findIndex((s) => s.id === id);
  if (idx === -1) return;

  const next = [...students];
  next[idx] = fn(next[idx]);
  saveStudents(next);
}

export function addOneClass(id: string) {
  updateStudent(id, (s) => ({
    ...s,
    attendedClasses: s.attendedClasses + 1,
  }));
}

export function removeOneClass(id: string) {
  updateStudent(id, (s) => ({
    ...s,
    attendedClasses: Math.max(s.attendedClasses - 1, 0),
  }));
}

export function addPayment(studentId: string, amount: number, date: string) {
  updateStudent(studentId, (s) => ({
    ...s,
    paidAmount: s.paidAmount + amount,
    payments: [...s.payments, { id: crypto.randomUUID(), amount, date }],
  }));
}

export function deleteStudent(id: string) {
  saveStudents(getStudents().filter((student) => student.id !== id));
}

export function addStudent(input: {
  name: string;
  group: string;
  pricePerClass: number;
  paidAmount: number;
}) {
  const student: Student = {
    id: crypto.randomUUID(),
    name: input.name,
    group: input.group,
    attendedClasses: 0,
    totalClasses: 0,
    pricePerClass: input.pricePerClass,
    paidAmount: input.paidAmount,
    payments:
      input.paidAmount > 0
        ? [
            {
              id: crypto.randomUUID(),
              amount: input.paidAmount,
              date: new Date().toISOString().split("T")[0],
            },
          ]
        : [],
  };

  saveStudents([student, ...getStudents()]);
}

export function seedIfEmpty() {
  if (typeof window === "undefined") return;
  if (localStorage.getItem(STORAGE_INITIALIZED_KEY) === "true") return;

  if (getStudents().length > 0) return;

  const seed: Student[] = [
    {
      id: crypto.randomUUID(),
      name: "张三",
      group: "数学提高班",
      attendedClasses: 5,
      totalClasses: 20,
      pricePerClass: 150,
      paidAmount: 500,
      payments: [
        { id: crypto.randomUUID(), amount: 500, date: "2026-05-10" },
      ],
    },
    {
      id: crypto.randomUUID(),
      name: "李四",
      group: "英语基础班",
      attendedClasses: 3,
      totalClasses: 16,
      pricePerClass: 120,
      paidAmount: 200,
      payments: [
        { id: crypto.randomUUID(), amount: 200, date: "2026-05-12" },
      ],
    },
    {
      id: crypto.randomUUID(),
      name: "王五",
      group: "物理冲刺班",
      attendedClasses: 8,
      totalClasses: 12,
      pricePerClass: 200,
      paidAmount: 1000,
      payments: [
        { id: crypto.randomUUID(), amount: 600, date: "2026-05-01" },
        { id: crypto.randomUUID(), amount: 400, date: "2026-05-20" },
      ],
    },
  ];

  saveStudents(seed);
}
