import { Habit } from "@/hooks/useHabits";
import { HabitDate } from "@/hooks/useHabitDates";
import { DAY_NAMES_MONDAY } from "@/utils/calendar";
import { Check } from "lucide-react";
import { getWeekRange } from "@/utils/habitStats";

interface WeeklyCalendarGridProps {
  habits: Habit[];
  weekStart: string; // YYYY-MM-DD
  datesMap: Map<string, HabitDate[]>;
  isMobile: boolean;
}

export function WeeklyCalendarGrid({
  habits,
  weekStart,
  datesMap,
  isMobile,
}: WeeklyCalendarGridProps) {
  const { start } = getWeekRange(weekStart);

  // 7일 배열 생성
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    return date.toISOString().split("T")[0]; // YYYY-MM-DD
  });

  const today = new Date().toISOString().split("T")[0];

  // 날짜가 완료되었는지 확인
  const isDateCompleted = (habitId: string, date: string): boolean => {
    const habitDates = datesMap.get(habitId) || [];
    return habitDates.some((d) => d.date === date);
  };

  if (habits.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">습관이 없습니다</div>
    );
  }

  return (
    <div className={isMobile ? "" : "overflow-x-auto"}>
      <table
        className={`w-full border-collapse ${isMobile ? "table-fixed" : ""}`}
      >
        <thead>
          <tr>
            <th
              className={`text-left font-medium ${isMobile ? "p-1 w-16 text-xs" : "p-2"}`}
            >
              {isMobile ? "" : "Habit"}
            </th>
            {DAY_NAMES_MONDAY.map((day, idx) => (
              <th
                key={idx}
                className={`text-center font-medium ${isMobile ? "p-1 text-xs" : "p-2 text-sm"}`}
              >
                {isMobile ? day.slice(0, 1) : day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {habits.map((habit) => (
            <tr key={habit.id} className="border-t">
              <td className={"p-2"}>
                <div className="flex items-center gap-1.5 min-w-0">
                  <div
                    className={`rounded-full flex-shrink-0 ${isMobile ? "w-2 h-2" : "w-3 h-3"}`}
                    style={{ backgroundColor: habit.color }}
                  />
                  <span
                    className={`truncate ${isMobile ? "text-xs" : "text-sm max-w-[120px]"}`}
                    title={habit.title || "Untitled"}
                  >
                    {habit.title || "Untitled"}
                  </span>
                </div>
              </td>
              {weekDates.map((date) => {
                const isCompleted = isDateCompleted(habit.id, date);
                const isFuture = date > today;

                return (
                  <td
                    key={date}
                    className={`text-center ${isMobile ? "p-0.5" : "p-2"}`}
                  >
                    <div
                      className={`
                        mx-auto rounded-md flex items-center justify-center
                        ${isMobile ? "w-6 h-6" : "w-8 h-8"}
                        ${isCompleted ? "bg-green-100" : "bg-gray-100"}
                        ${isFuture ? "opacity-30" : ""}
                      `}
                    >
                      {isCompleted && (
                        <Check
                          className={
                            isMobile
                              ? "h-3 w-3 text-green-600"
                              : "h-4 w-4 text-green-600"
                          }
                        />
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
