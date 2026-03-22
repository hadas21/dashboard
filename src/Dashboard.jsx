import React, { memo, useEffect, useMemo, useRef, useState } from 'react';

const TOTAL_TASKS = 150;
const ROW_HEIGHT = 52;
const VIEWPORT_HEIGHT = 520;
const OVERSCAN = 6;

const STATUSES = ['Queued', 'In Progress', 'Blocked', 'Done'];

const createMockTasks = () =>
  Array.from({ length: TOTAL_TASKS }, (_, index) => ({
    id: index + 1,
    title: `Task #${index + 1}`,
    owner: `Owner ${(index % 10) + 1}`,
    status: STATUSES[index % STATUSES.length],
    updatedAt: new Date().toLocaleTimeString(),
  }));

const VirtualRow = memo(function VirtualRow({ task, style }) {
  return (
    <div className="task-row" style={style}>
      <span className="task-id">#{task.id}</span>
      <span className="task-title">{task.title}</span>
      <span className="task-owner">{task.owner}</span>
      <span className={`task-status status-${task.status.toLowerCase().replace(/\s/g, '-')}`}>
        {task.status}
      </span>
      <span className="task-time">{task.updatedAt}</span>
    </div>
  );
});

export function Dashboard() {
  const [tasks, setTasks] = useState(createMockTasks);
  const [scrollTop, setScrollTop] = useState(0);
  const [connectionError, setConnectionError] = useState('');
  const scrollerRef = useRef(null);

  const totalHeight = tasks.length * ROW_HEIGHT;

  const visibleRange = useMemo(() => {
    const start = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
    const end = Math.min(
      tasks.length,
      Math.ceil((scrollTop + VIEWPORT_HEIGHT) / ROW_HEIGHT) + OVERSCAN,
    );
    return { start, end };
  }, [scrollTop, tasks.length]);

  const visibleTasks = useMemo(
    () => tasks.slice(visibleRange.start, visibleRange.end),
    [tasks, visibleRange.start, visibleRange.end],
  );

  useEffect(() => {
    let isAlive = true;
    const interval = setInterval(() => {
      if (!isAlive) {
        return;
      }

      const shouldDropConnection = Math.random() < 0.08;
      if (shouldDropConnection) {
        setConnectionError('Connection lost. Reconnecting to live updates...');
        return;
      }

      setConnectionError('');
      setTasks((prev) => {
        const idx = Math.floor(Math.random() * prev.length);
        const next = [...prev];
        const oldTask = next[idx];
        const nextStatus = STATUSES[(STATUSES.indexOf(oldTask.status) + 1) % STATUSES.length];
        next[idx] = {
          ...oldTask,
          status: nextStatus,
          updatedAt: new Date().toLocaleTimeString(),
        };
        return next;
      });
    }, 1200);

    return () => {
      isAlive = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <main className="dashboard">
      <header>
        <h1>Real-Time Task Dashboard</h1>
        <p>Total tasks: {tasks.length}</p>
      </header>

      {connectionError ? <div className="error-banner">⚠️ {connectionError}</div> : null}

      <div
        className="task-scroller"
        ref={scrollerRef}
        style={{ height: VIEWPORT_HEIGHT }}
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
      >
        <div className="task-space" style={{ height: totalHeight }}>
          {visibleTasks.map((task, offset) => {
            const index = visibleRange.start + offset;
            const top = index * ROW_HEIGHT;
            return <VirtualRow key={task.id} task={task} style={{ transform: `translateY(${top}px)` }} />;
          })}
        </div>
      </div>
    </main>
  );
}
