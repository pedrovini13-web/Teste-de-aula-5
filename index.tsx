import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { z } from "zod";

import { TaskItem } from "@/components/task-item";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTasks } from "@/hooks/use-tasks";
import { countTasks } from "@/lib/tasks";
import { cn } from "@/lib/utils";

type Filter = "todas" | "pendentes" | "concluidas";

const FILTERS: { value: Filter; label: string; empty: string }[] = [
  { value: "todas", label: "Todas", empty: "Nada por aqui ainda. Adicione sua primeira tarefa acima." },
  { value: "pendentes", label: "Pendentes", empty: "Nenhuma tarefa pendente. Tudo em dia!" },
  { value: "concluidas", label: "Concluídas", empty: "Nenhuma tarefa concluída ainda." },
];

function toFilter(raw: string | undefined): Filter {
  return raw === "pendentes" || raw === "concluidas" ? raw : "todas";
}

const TITLE = "Feito — Gerenciador de tarefas";
const DESCRIPTION =
  "Organize o seu dia: adicione, conclua, edite e exclua tarefas. Tudo fica salvo no seu navegador.";

export const Route = createFileRoute("/")({
  validateSearch: z.object({ filtro: z.string().optional() }),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { filtro } = Route.useSearch();
  const filter = toFilter(filtro);
  const hydrated = useHydrated();
  const { tasks, add, toggle, rename, remove } = useTasks();
  const [draft, setDraft] = useState("");

  const counts = countTasks(tasks);
  const percent = counts.total === 0 ? 0 : Math.round((counts.completed / counts.total) * 100);
  const visible = tasks.filter((task) =>
    filter === "todas" ? true : filter === "concluidas" ? task.completed : !task.completed,
  );
  const emptyMessage = FILTERS.find((item) => item.value === filter)?.empty ?? "";

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!draft.trim()) return;
    add(draft);
    setDraft("");
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      <header>
        <p className="text-sm font-medium tracking-[0.2em] text-primary uppercase">Feito</p>
        <h1 className="mt-2 font-display text-4xl leading-tight text-balance sm:text-5xl">
          O que você vai resolver hoje?
        </h1>
      </header>

      <section aria-label="Indicadores" className="mt-8 grid grid-cols-2 gap-3 sm:gap-4">
        <div className="rounded-2xl border bg-card p-4 sm:p-5">
          <p className="text-sm text-muted-foreground">Pendentes</p>
          <p data-testid="pending-count" className="mt-1 font-display text-5xl text-primary sm:text-6xl">
            {hydrated ? counts.pending : "–"}
          </p>
        </div>
        <div className="rounded-2xl border bg-card p-4 sm:p-5">
          <p className="text-sm text-muted-foreground">Concluídas</p>
          <p
            data-testid="completed-count"
            className="mt-1 font-display text-5xl text-success sm:text-6xl"
          >
            {hydrated ? counts.completed : "–"}
          </p>
        </div>
        <div className="col-span-2">
          <div
            role="progressbar"
            aria-label="Progresso"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="h-2 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-success transition-[width] duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {hydrated && counts.total > 0
              ? `${percent}% concluído — ${counts.completed} de ${counts.total}`
              : "Seu progresso aparece aqui."}
          </p>
        </div>
      </section>

      <form onSubmit={submit} className="mt-8 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Nova tarefa…"
          aria-label="Nova tarefa"
          maxLength={200}
          className="h-12 bg-card text-base md:text-base"
        />
        <Button type="submit" size="lg" className="h-12 shrink-0 px-4 sm:px-6">
          <Plus />
          <span className="hidden sm:inline">Adicionar</span>
          <span className="sr-only sm:hidden">Adicionar</span>
        </Button>
      </form>

      <nav aria-label="Filtrar tarefas" className="mt-8 flex gap-1 rounded-full bg-muted p-1">
        {FILTERS.map((item) => (
          <Link
            key={item.value}
            to="/"
            search={item.value === "todas" ? {} : { filtro: item.value }}
            replace
            resetScroll={false}
            aria-current={filter === item.value ? "page" : undefined}
            className={cn(
              "min-w-0 flex-1 truncate rounded-full px-3 py-2 text-center text-sm font-medium transition-colors",
              filter === item.value
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <section aria-label="Tarefas" className="mt-4">
        {!hydrated ? null : visible.length === 0 ? (
          <p className="rounded-2xl border border-dashed px-6 py-12 text-center text-muted-foreground">
            {emptyMessage}
          </p>
        ) : (
          <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
            {visible.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={toggle}
                onRename={rename}
                onRemove={remove}
              />
            ))}
          </ul>
        )}
      </section>

      <p className="mt-10 text-center text-xs text-muted-foreground">
        Suas tarefas ficam salvas apenas neste navegador.
      </p>
    </main>
  );
}
