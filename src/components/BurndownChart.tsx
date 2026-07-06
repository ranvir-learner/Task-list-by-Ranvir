import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { startOfDay, subDays, format, isBefore, isEqual } from 'date-fns';
import { Task, Column } from '../types';

export function BurndownChart({ tasks, columns }: { tasks: Task[], columns: Column[] }) {
  const data = useMemo(() => {
    const doneColumnId = columns.find(c => c.title === 'Done')?.id;
    const result = [];
    const today = startOfDay(new Date());

    for (let i = 30; i >= 0; i--) {
      const date = subDays(today, i);
      let remaining = 0;
      let completed = 0;

      tasks.forEach(task => {
        const createdDate = startOfDay(new Date(task.createdAt));
        const updatedDate = startOfDay(new Date(task.updatedAt));
        const isDone = task.columnId === doneColumnId;

        // Task existed on this date if createdDate is before or on 'date'
        if (isBefore(createdDate, date) || isEqual(createdDate, date)) {
          // If it's done and was updated (completed) before or on 'date'
          if (isDone && (isBefore(updatedDate, date) || isEqual(updatedDate, date))) {
            completed++;
          } else {
            remaining++;
          }
        }
      });

      result.push({
        date: format(date, 'MMM dd'),
        Remaining: remaining,
        Completed: completed,
      });
    }

    return result;
  }, [tasks, columns]);

  if (tasks.length === 0) return null;

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm w-full">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h3 className="text-lg font-bold text-slate-800">30-Day Productivity Trends</h3>
          <p className="text-sm text-slate-500">Track task completion vs. backlog over time.</p>
        </div>
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorRemaining" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#818CF8" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#818CF8" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#34D399" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#34D399" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} dy={10} minTickGap={30} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} dx={-10} />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
            <Area type="monotone" dataKey="Remaining" stroke="#6366F1" strokeWidth={2} fillOpacity={1} fill="url(#colorRemaining)" />
            <Area type="monotone" dataKey="Completed" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorCompleted)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
