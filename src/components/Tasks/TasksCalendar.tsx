import { useState, useEffect } from 'react';
import type { Task } from '../../services/tasksService';
import { getCalendarReminders, type ReminderWithTask } from '../../services/remindersService';
import { useAuth } from '../../hooks/useAuth';
import './TasksCalendar.css';

interface TasksCalendarProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export function TasksCalendar({ tasks, onTaskClick }: TasksCalendarProps) {
  const { user } = useAuth();
  const [reminders, setReminders] = useState<ReminderWithTask[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    if (user) {
      loadReminders();
    }
  }, [user]);

  const loadReminders = async () => {
    if (!user) return;
    try {
      const data = await getCalendarReminders(user.id);
      const uniqueReminders = Array.from(
        new Map(data.map(reminder => [reminder.id, reminder])).values()
      );
      setReminders(uniqueReminders);
    } catch (error) {
      console.error('Error loading reminders:', error);
    }
  };

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    const firstDay = new Date(year, month, 1).getDay();
    return firstDay === 0 ? 6 : firstDay - 1;
  };

  const formatDateKey = (year: number, month: number, day: number) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  // Fusion correcte des tâches et des rappels sans duplication
  const itemsByDate: Record<string, { type: string; data: any }[]> = {};

  // Ajouter les tâches
  tasks.forEach(task => {
    if (task.due_date) {
      if (!itemsByDate[task.due_date]) {
        itemsByDate[task.due_date] = [];
      }
      itemsByDate[task.due_date].push({ type: 'task', data: task });
    }
  });

  // Ajouter les rappels sans duplication
  reminders.forEach(reminder => {
    if (reminder.reminder_date) {
      if (!itemsByDate[reminder.reminder_date]) {
        itemsByDate[reminder.reminder_date] = [];
      }

      const exists = itemsByDate[reminder.reminder_date].some(
        item => item.type === 'reminder' && item.data.id === reminder.id
      );

      if (!exists) {
        itemsByDate[reminder.reminder_date].push({ type: 'reminder', data: reminder });
      }
    }
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  const goPrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const goNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToday = () => setCurrentDate(new Date());

  const days = [];
  for (let i = 0; i < firstDay; i++) {
    days.push({ day: null, dateKey: null });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateKey = formatDateKey(year, month, d);
    days.push({ day: d, dateKey });
  }

  const handleReminderClick = (reminder: ReminderWithTask) => {
    const task = tasks.find(t => t.id === reminder.task_id);
    if (task) onTaskClick(task);
  };

  return (
    <div className="tasks-calendar">
      <div className="calendar-header">
        <button onClick={goPrevMonth} className="nav-btn">◀</button>
        <h3>{monthNames[month]} {year}</h3>
        <button onClick={goNextMonth} className="nav-btn">▶</button>
        <button onClick={goToday} className="today-btn">Aujourd'hui</button>
      </div>
      <div className="calendar-weekdays">
        <span>Lun</span><span>Mar</span><span>Mer</span><span>Jeu</span><span>Ven</span><span>Sam</span><span>Dim</span>
      </div>
      <div className="calendar-grid">
        {days.map((day, idx) => {
          const isToday = day.day && new Date(year, month, day.day).getTime() === today.getTime();
          const dayItems = day.dateKey ? itemsByDate[day.dateKey] || [] : [];
          return (
            <div key={idx} className={`calendar-day ${!day.day ? 'empty' : ''} ${isToday ? 'today' : ''}`}>
              {day.day && (
                <>
                  <div className="day-number">{day.day}</div>
                  <div className="day-items">
                    {dayItems.map((item, i) => {
                      if (item.type === 'task') {
                        return (
                          <button
                            key={`task-${item.data.id}-${i}`}
                            className="task-item"
                            onClick={() => onTaskClick(item.data)}
                          >
                            📋 {item.data.title}
                          </button>
                        );
                      } else {
                        return (
                          <button
                            key={`reminder-${item.data.id}-${i}`}
                            className="reminder-item"
                            onClick={() => handleReminderClick(item.data)}
                          >
                            🔔 {item.data.reminder_name}
                          </button>
                        );
                      }
                    })}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}