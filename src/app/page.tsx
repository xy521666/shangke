"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Student, getPendingAmount } from "@/lib/types";
import { useStudents, useSeedData } from "@/lib/hooks";
import { addOneClass, addStudent, removeOneClass } from "@/lib/storage";

const ALL_GROUPS = "全部";

export default function Home() {
  const router = useRouter();
  const students = useStudents();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState(ALL_GROUPS);
  const [isAdding, setIsAdding] = useState(false);

  useSeedData();

  const groups = useMemo(
    () => [
      ALL_GROUPS,
      ...Array.from(new Set(students.map((student) => student.group))).filter(
        Boolean
      ),
    ],
    [students]
  );

  const filteredStudents = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return students.filter((student) => {
      const matchesGroup = group === ALL_GROUPS || student.group === group;
      const matchesQuery =
        keyword.length === 0 ||
        student.name.toLowerCase().includes(keyword) ||
        student.group.toLowerCase().includes(keyword);

      return matchesGroup && matchesQuery;
    });
  }, [group, query, students]);

  return (
    <div className="min-h-dvh bg-white text-ios-text">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col">
        <header className="sticky top-0 z-10 bg-white/90 px-5 pt-safe backdrop-blur-xl">
          <div className="flex items-end justify-between pb-4 pt-5">
            <div>
              <p className="text-[13px] font-medium text-ios-text-secondary">
                学生管理
              </p>
              <h1 className="mt-1 text-[34px] font-bold leading-none tracking-normal">
                补课
              </h1>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => exportStudents(students)}
                className="ios-icon-button"
                aria-label="导出数据"
                title="导出数据"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => setIsAdding(true)}
                className="ios-icon-button bg-ios-text text-white"
                aria-label="新增学生"
                title="新增学生"
              >
                +
              </button>
            </div>
          </div>

          <label className="relative block pb-3">
            <span className="pointer-events-none absolute left-4 top-3 text-[15px] text-ios-text-secondary">
              搜索
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="姓名或分组"
              className="h-12 w-full rounded-3xl bg-ios-soft px-14 text-[16px] outline-none placeholder:text-ios-text-secondary/70 focus:ring-2 focus:ring-ios-blue/20"
            />
          </label>

          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-4">
            {groups.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setGroup(item)}
                className={`shrink-0 rounded-full px-4 py-2 text-[14px] font-semibold transition ${
                  group === item
                    ? "bg-ios-text text-white shadow-soft"
                    : "bg-ios-soft text-ios-text-secondary"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </header>

        <main className="flex-1 px-5 pb-safe">
          {filteredStudents.length === 0 ? (
            <div className="mt-16 rounded-[28px] bg-ios-soft px-5 py-10 text-center">
              <p className="text-[17px] font-semibold">没有匹配的学生</p>
              <p className="mt-2 text-[14px] text-ios-text-secondary">
                试试换个关键词，或新增一个学生。
              </p>
            </div>
          ) : (
            <div className="space-y-4 pb-6">
              {filteredStudents.map((student) => (
                <StudentCard
                  key={student.id}
                  student={student}
                  onOpen={() => router.push(`/student/${student.id}`)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {isAdding ? <AddStudentSheet onClose={() => setIsAdding(false)} /> : null}
    </div>
  );
}

function StudentCard({
  student,
  onOpen,
}: {
  student: Student;
  onOpen: () => void;
}) {
  const pending = getPendingAmount(student);

  return (
    <article
      role="button"
      tabIndex={0}
      className="cursor-pointer rounded-[30px] bg-white p-5 shadow-card ring-1 ring-black/[0.04] transition active:scale-[0.99]"
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="truncate text-[22px] font-bold leading-tight">
            {student.name}
          </h2>
          <p className="mt-1 text-[14px] font-medium text-ios-text-secondary">
            {student.group}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Metric
          label="已上课时"
          value={`${student.attendedClasses} 节`}
          className="text-ios-text"
        />
        <Metric
          label="待缴费"
          value={`¥${pending}`}
          className={pending > 0 ? "text-ios-orange" : "text-ios-green"}
        />
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button
          type="button"
          className="ios-round-button text-ios-red"
          aria-label={`${student.name} 减少一节课`}
          onClick={(event) => {
            event.stopPropagation();
            removeOneClass(student.id);
          }}
        >
          −
        </button>
        <button
          type="button"
          className="ios-round-button ios-plus-button"
          aria-label={`${student.name} 增加一节课`}
          onClick={(event) => {
            event.stopPropagation();
            addOneClass(student.id);
          }}
        >
          +
        </button>
      </div>
    </article>
  );
}

function Metric({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className: string;
}) {
  return (
    <div className="rounded-[22px] bg-ios-soft p-4">
      <p className="text-[13px] font-medium text-ios-text-secondary">{label}</p>
      <p className={`mt-2 text-[24px] font-bold leading-none ${className}`}>
        {value}
      </p>
    </div>
  );
}

function AddStudentSheet({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [group, setGroup] = useState("");
  const [pricePerClass, setPricePerClass] = useState("150");
  const [paidAmount, setPaidAmount] = useState("0");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedPricePerClass = Number(pricePerClass);
    const parsedPaidAmount = Number(paidAmount);

    if (
      !name.trim() ||
      !group.trim() ||
      parsedPricePerClass <= 0 ||
      parsedPaidAmount < 0
    ) {
      return;
    }

    addStudent({
      name: name.trim(),
      group: group.trim(),
      pricePerClass: parsedPricePerClass,
      paidAmount: parsedPaidAmount,
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-20 flex items-end bg-black/20 px-3 pb-3 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="mx-auto w-full max-w-md rounded-[34px] bg-white p-5 shadow-floating"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-[22px] font-bold">新增学生</h2>
          <button type="button" onClick={onClose} className="ios-icon-button">
            ×
          </button>
        </div>

        <div className="space-y-3">
          <SheetInput label="姓名" value={name} onChange={setName} />
          <SheetInput label="分组" value={group} onChange={setGroup} />
          <SheetInput
            label="课时单价"
            value={pricePerClass}
            onChange={setPricePerClass}
            type="number"
          />
          <SheetInput
            label="已缴费"
            value={paidAmount}
            onChange={setPaidAmount}
            type="number"
          />
        </div>

        <button
          type="submit"
          className="mt-5 h-14 w-full rounded-3xl bg-ios-text text-[17px] font-bold text-white shadow-soft active:scale-[0.99]"
        >
          保存
        </button>
      </form>
    </div>
  );
}

function SheetInput({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "number";
}) {
  return (
    <label className="block rounded-[22px] bg-ios-soft px-4 py-3">
      <span className="block text-[12px] font-semibold text-ios-text-secondary">
        {label}
      </span>
      <input
        type={type}
        inputMode={type === "number" ? "decimal" : "text"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 h-8 w-full bg-transparent text-[17px] font-semibold outline-none"
      />
    </label>
  );
}

function exportStudents(students: Student[]) {
  const blob = new Blob([JSON.stringify(students, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `students-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
