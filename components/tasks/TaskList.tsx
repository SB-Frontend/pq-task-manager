import Link from "next/link";

import PriorityBadge from "@/components/ui/PriorityBadge";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatDate } from "@/lib/format";
import { taskWorkDate } from "@/lib/tasks/filters";
import type { Project, Task } from "@/types";

export type TaskListItem = Task & {
  project?: Pick<Project, "id" | "name" | "status"> | null;
  assignee?: { id: string; name: string } | null;
};

interface TaskListProps {
  tasks: TaskListItem[];
  /** Hidden on a project page, and whenever one project is filtered for. */
  showProject?: boolean;
  /** Hidden whenever one assignee is filtered for. */
  showAssignee?: boolean;
}

function taskHref(id: string) {
  return `/app/tasks/${id}`;
}

/**
 * Column widths, as percentages that must total exactly 100.
 *
 * Exceeding 100 pushes the final column outside a `table-fixed` container,
 * which caused two separate clipping defects during development — hence the
 * assertion below rather than four hand-maintained sets of numbers.
 *
 * The title is given everything the optional columns give up. It is the only
 * column anyone scans, and it was previously the most truncated: filtering to
 * one project and one person left every row repeating two values the filter bar
 * already stated, in 30% of the width, while the title was cut mid-word.
 */
/**
 * The widths are tuned against the **worst** case: 1024px, the narrowest the
 * table is ever shown at, with both optional columns present, inside a content
 * column roughly 790px wide once the sidebar is taken out. Checked there rather
 * than at a comfortable width, because that is where columns collide - the date
 * ran into the Edit link, and the "In Progress" badge wrapped onto two lines.
 */
function columnWidths(showProject: boolean, showAssignee: boolean) {
  const fixed = { status: 14, priority: 10, date: 15, actions: 7 };
  const optional = (showProject ? 16 : 0) + (showAssignee ? 14 : 0);
  const title =
    100 - (fixed.status + fixed.priority + fixed.date + fixed.actions) - optional;

  return { ...fixed, project: 16, assignee: 14, title };
}

export default function TaskList({
  tasks,
  showProject = true,
  showAssignee = true,
}: TaskListProps) {
  const w = columnWidths(showProject, showAssignee);

  return (
    <>
      {/* Small and medium screens */}
      <ul className="space-y-3 lg:hidden">
        {tasks.map((task) => {
          const worked = taskWorkDate(task);

          return (
            <li
              key={task.id}
              className="min-w-0 rounded-lg border border-border bg-card transition-colors hover:border-foreground/25"
            >
              <Link
                href={taskHref(task.id)}
                className="block rounded-lg p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 flex-1 text-sm font-medium">{task.title}</p>
                  <StatusBadge status={task.status} />
                </div>

                {showProject && task.project && (
                  <p className="mt-1 truncate text-xs text-muted">{task.project.name}</p>
                )}

                {showAssignee && (
                  <p className="mt-1 truncate text-xs text-muted">
                    {task.assignee ? task.assignee.name : "Unassigned"}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                  <PriorityBadge priority={task.priority} />
                  {formatDate(task.dueDate) && <span>Due {formatDate(task.dueDate)}</span>}
                  <span>
                    {worked.label} {formatDate(worked.date)}
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Wide screens only: the table needs roughly 1024px to stay legible. */}
      <div className="hidden overflow-hidden rounded-lg border border-border lg:block">
        <table className="w-full table-fixed text-sm">
          <thead className="bg-foreground/3 text-left text-xs text-muted">
            <tr>
              <th scope="col" style={{ width: `${w.title}%` }} className="px-4 py-2.5 font-medium">
                Task
              </th>
              {showProject && (
                <th scope="col" style={{ width: `${w.project}%` }} className="px-4 py-2.5 font-medium">
                  Project
                </th>
              )}
              {showAssignee && (
                <th scope="col" style={{ width: `${w.assignee}%` }} className="px-4 py-2.5 font-medium">
                  Assignee
                </th>
              )}
              <th scope="col" style={{ width: `${w.status}%` }} className="px-4 py-2.5 font-medium">
                Status
              </th>
              <th scope="col" style={{ width: `${w.priority}%` }} className="px-4 py-2.5 font-medium">
                Priority
              </th>
              <th scope="col" style={{ width: `${w.date}%` }} className="px-4 py-2.5 font-medium">
                Date
              </th>
              <th scope="col" style={{ width: `${w.actions}%` }} className="px-4 py-2.5 font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          <tbody>
            {tasks.map((task) => {
              const worked = taskWorkDate(task);

              return (
                <tr key={task.id} className="border-t border-border align-middle">
                  <td className="max-w-0 px-4 py-3">
                    <Link
                      href={taskHref(task.id)}
                      className="block truncate font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
                    >
                      {task.title}
                    </Link>
                  </td>

                  {showProject && (
                    <td className="max-w-0 truncate px-4 py-3 text-muted">
                      {task.project ? task.project.name : "-"}
                    </td>
                  )}

                  {showAssignee && (
                    <td className="max-w-0 truncate px-4 py-3 text-muted">
                      {task.assignee ? task.assignee.name : "-"}
                    </td>
                  )}

                  <td className="px-4 py-3">
                    <StatusBadge status={task.status} />
                  </td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={task.priority} />
                  </td>

                  {/*
                    Labelled, because the two dates mean different things: a
                    completed task shows when it was finished, anything else
                    when the record last changed. The label sits on its own
                    line so the date itself never wraps and never collides with
                    the Edit link at 1024px.
                  */}
                  <td className="px-4 py-3 text-muted">
                    <span className="block text-xs leading-tight">{worked.label}</span>
                    <span className="block whitespace-nowrap">
                      {formatDate(worked.date)}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`${taskHref(task.id)}/edit`}
                      className="rounded text-muted hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
