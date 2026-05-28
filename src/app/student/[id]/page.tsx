"use client";

import { FormEvent, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useStudent } from "@/lib/hooks";
import { getPendingAmount } from "@/lib/types";
import {
  addOneClass,
  addPayment,
  deleteStudent,
  removeOneClass,
} from "@/lib/storage";

export default function StudentDetail() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const student = useStudent(id);

  if (!student) {
    return (
      <div className="flex min-h-dvh flex-col bg-white px-5 pt-safe">
        <button
          type="button"
          onClick={() => router.replace("/")}
          className="mt-5 h-12 self-start rounded-full bg-ios-soft px-5 text-[16px] font-semibold"
        >
          返回
        </button>
        <main className="flex flex-1 items-center justify-center text-ios-text-secondary">
          学生不存在
        </main>
      </div>
    );
  }

  const pending = getPendingAmount(student);

  function handleDelete() {
    const confirmed = window.confirm(`确定删除「${student?.name}」吗？`);
    if (!confirmed) return;

    deleteStudent(id);
    router.replace("/");
  }

  return (
    <div className="min-h-dvh bg-white text-ios-text">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pt-safe">
        <header className="pb-5 pt-5">
          <button
            type="button"
            onClick={() => router.back()}
            className="mb-5 h-11 rounded-full bg-ios-soft px-5 text-[16px] font-semibold"
          >
            返回
          </button>
          <p className="text-[14px] font-semibold text-ios-text-secondary">
            {student.group}
          </p>
          <h1 className="mt-1 text-[34px] font-bold leading-none">
            {student.name}
          </h1>
        </header>

        <main className="flex-1 space-y-4 pb-safe">
          <section className="rounded-[32px] bg-white p-5 shadow-card ring-1 ring-black/[0.04]">
            <div className="grid grid-cols-2 gap-3">
              <Metric label="已上课时" value={`${student.attendedClasses} 节`} />
              <Metric
                label="待缴费"
                value={`¥${pending}`}
                className={pending > 0 ? "text-ios-orange" : "text-ios-green"}
              />
              <Metric label="单价" value={`¥${student.pricePerClass}/节`} />
            </div>

            <div className="mt-5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => removeOneClass(id)}
                className="ios-round-button text-ios-red"
                aria-label="减少一节课"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => addOneClass(id)}
                className="ios-round-button ios-plus-button"
                aria-label="增加一节课"
              >
                +
              </button>
            </div>
          </section>

          <section className="rounded-[32px] bg-ios-soft p-4">
            <h2 className="px-1 pb-3 text-[17px] font-bold">缴费记录</h2>
            {student.payments.length === 0 ? (
              <p className="px-1 py-6 text-center text-[14px] text-ios-text-secondary">
                暂无缴费记录
              </p>
            ) : (
              <div className="space-y-2">
                {student.payments
                  .slice()
                  .reverse()
                  .map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between rounded-[20px] bg-white px-4 py-3"
                    >
                      <span className="text-[15px] font-medium">
                        {payment.date}
                      </span>
                      <span className="text-[16px] font-bold text-ios-green">
                        +¥{payment.amount}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </section>

          <AddPaymentForm studentId={id} />

          <button
            type="button"
            onClick={handleDelete}
            className="h-14 w-full rounded-3xl bg-ios-red/10 text-[17px] font-bold text-ios-red active:scale-[0.99]"
          >
            删除学生
          </button>
        </main>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  className = "text-ios-text",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className="rounded-[24px] bg-ios-soft p-4">
      <p className="text-[13px] font-semibold text-ios-text-secondary">
        {label}
      </p>
      <p className={`mt-2 text-[23px] font-bold leading-none ${className}`}>
        {value}
      </p>
    </div>
  );
}

function AddPaymentForm({ studentId }: { studentId: string }) {
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [show, setShow] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedAmount = Number(amount);
    if (parsedAmount <= 0) return;

    addPayment(studentId, parsedAmount, date);
    setAmount("");
    setShow(false);
  }

  if (!show) {
    return (
      <button
        type="button"
        onClick={() => setShow(true)}
        className="h-14 w-full rounded-3xl bg-ios-text text-[17px] font-bold text-white shadow-soft active:scale-[0.99]"
      >
        新增缴费记录
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[32px] bg-white p-5 shadow-card ring-1 ring-black/[0.04]"
    >
      <h2 className="mb-4 text-[20px] font-bold">新增缴费</h2>
      <div className="space-y-3">
        <label className="block rounded-[22px] bg-ios-soft px-4 py-3">
          <span className="text-[12px] font-semibold text-ios-text-secondary">
            金额
          </span>
          <input
            type="number"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="输入金额"
            className="mt-1 h-8 w-full bg-transparent text-[17px] font-semibold outline-none"
            autoFocus
          />
        </label>
        <label className="block rounded-[22px] bg-ios-soft px-4 py-3">
          <span className="text-[12px] font-semibold text-ios-text-secondary">
            日期
          </span>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="mt-1 h-8 w-full bg-transparent text-[17px] font-semibold outline-none"
          />
        </label>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setShow(false)}
          className="h-14 rounded-3xl bg-ios-soft text-[16px] font-bold"
        >
          取消
        </button>
        <button
          type="submit"
          className="h-14 rounded-3xl bg-ios-text text-[16px] font-bold text-white"
        >
          确认
        </button>
      </div>
    </form>
  );
}
