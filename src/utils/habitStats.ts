/**
 * Utility functions for calculating habit statistics
 */

/**
 * Get the number of eligible days from the start of the year to today
 * (or 2 days ago, whichever is earlier based on the app's recordable range)
 */
export function getEligibleDaysCount(year: number): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Normalize to midnight to prevent off-by-one errors
  const currentYear = today.getFullYear();

  // If the year is in the future, return 0
  if (year > currentYear) {
    return 0;
  }

  const startOfYear = new Date(year, 0, 1);

  // For current year, count from Jan 1 to today
  // For past years, count all 365/366 days
  let endDate: Date;
  if (year === currentYear) {
    endDate = today;
  } else {
    // Last day of the year
    endDate = new Date(year, 11, 31);
  }

  // Calculate days difference
  const diffTime = endDate.getTime() - startOfYear.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include start day

  return Math.max(0, diffDays);
}

/**
 * Calculate completion rate as a percentage
 * @param dates - Array of completed date strings (YYYY-MM-DD format)
 * @param year - The year to calculate for
 * @returns Completion rate as a percentage (0-100)
 */
export function calculateCompletionRate(dates: string[], year: number): number {
  const eligibleDays = getEligibleDaysCount(year);

  if (eligibleDays === 0) {
    return 0;
  }

  // Filter dates that belong to the specified year
  const yearDates = dates.filter((date) => {
    const dateYear = parseInt(date.split("-")[0], 10);
    return dateYear === year;
  });

  const completedDays = yearDates.length;
  const rate = (completedDays / eligibleDays) * 100;

  // Round to integer
  return Math.round(rate);
}

/**
 * Calculate the current streak (consecutive days from today backward)
 * @param dates - Array of completed date strings (YYYY-MM-DD format), should be sorted
 * @returns Current streak count
 */
export function calculateCurrentStreak(dates: string[]): number {
  if (dates.length === 0) {
    return 0;
  }

  // Sort dates in descending order (newest first)
  const sortedDates = [...dates].sort((a, b) => b.localeCompare(a));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  // Helper function to format date as YYYY-MM-DD
  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const todayStr = formatDate(today);
  const yesterdayStr = formatDate(yesterday);

  // Check if today or yesterday is completed (streak is active)
  const latestDate = sortedDates[0];
  if (latestDate !== todayStr && latestDate !== yesterdayStr) {
    // Streak is broken
    return 0;
  }

  // Count consecutive days backward
  let streak = 0;
  let currentDate = new Date(today);

  // Start from today or yesterday depending on which one is the latest completion
  if (latestDate === yesterdayStr) {
    currentDate = yesterday;
  }

  const dateSet = new Set(sortedDates);

  // Count backward
  while (true) {
    const currentDateStr = formatDate(currentDate);

    if (dateSet.has(currentDateStr)) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Calculate stats for a single habit
 */
export interface HabitStats {
  habitId: string;
  completionRate: number;
  currentStreak: number;
  totalCompletedDays: number;
}

export function calculateHabitStats(
  habitId: string,
  dates: string[],
  year: number,
): HabitStats {
  return {
    habitId,
    completionRate: calculateCompletionRate(dates, year),
    currentStreak: calculateCurrentStreak(dates),
    totalCompletedDays: dates.length,
  };
}

/**
 * Weekly statistics interface
 */
export interface WeeklyStats {
  habitId: string;
  weekCompletionRate: number; // 0-100 percentage
  weekDaysCompleted: number; // 0-7 count
  weekEligibleDays: number; // Maximum 7, excluding future dates
  weekStart: string; // YYYY-MM-DD
  weekEnd: string; // YYYY-MM-DD
}

/**
 * Helper function to format date as YYYY-MM-DD
 */
export function formatDateToString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Get Monday of the current week
 * @returns Date object set to Monday at midnight
 */
function getCurrentWeekMonday(): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return getWeekMonday(today);
}

/**
 * Get Monday of the week for a given date
 * @param date - The reference date
 * @returns Date object set to Monday of that week at midnight
 */
export function getWeekMonday(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);

  const day = result.getDay();
  // Convert Sunday (0) to 7 for easier calculation
  const dayOfWeek = day === 0 ? 7 : day;

  // Calculate days to subtract to get to Monday (1)
  const daysToMonday = dayOfWeek - 1;
  result.setDate(result.getDate() - daysToMonday);

  return result;
}

/**
 * Filter dates that fall within a specific week range
 * @param dates - Array of date strings in YYYY-MM-DD format
 * @param weekStart - Start of week (Monday)
 * @param weekEnd - End of week (Sunday)
 * @returns Filtered array of date strings
 */
function getDatesInWeekRange(
  dates: string[],
  weekStart: Date,
  weekEnd: Date,
): string[] {
  const startStr = formatDateToString(weekStart);
  const endStr = formatDateToString(weekEnd);

  return dates.filter((date) => {
    return date >= startStr && date <= endStr;
  });
}

/**
 * Calculate eligible days in a week (excluding future dates)
 * @param weekStart - Start of week (Monday)
 * @param weekEnd - End of week (Sunday)
 * @returns Number of eligible days (1-7)
 */
function getEligibleDaysInWeek(weekStart: Date, weekEnd: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // If the week hasn't started yet, return 0
  if (weekStart > today) {
    return 0;
  }

  // If the week has ended, all 7 days are eligible
  if (weekEnd <= today) {
    return 7;
  }

  // Week is in progress - count days from Monday to today
  const diffTime = today.getTime() - weekStart.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include start day

  return Math.min(diffDays, 7);
}

/**
 * Calculate weekly statistics for a habit
 * @param habitId - The habit ID
 * @param dates - Array of completed date strings (YYYY-MM-DD format)
 * @returns Weekly statistics
 */
export function calculateWeeklyStats(
  habitId: string,
  dates: string[],
): WeeklyStats {
  const weekStart = getCurrentWeekMonday();
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6); // Add 6 days to get to Sunday

  const weekDates = getDatesInWeekRange(dates, weekStart, weekEnd);
  const weekDaysCompleted = weekDates.length;
  const weekEligibleDays = getEligibleDaysInWeek(weekStart, weekEnd);

  const weekCompletionRate =
    weekEligibleDays > 0
      ? Math.round((weekDaysCompleted / weekEligibleDays) * 100)
      : 0;

  return {
    habitId,
    weekCompletionRate,
    weekDaysCompleted,
    weekEligibleDays,
    weekStart: formatDateToString(weekStart),
    weekEnd: formatDateToString(weekEnd),
  };
}

/**
 * Get week start date (Monday) from any date string
 * @param dateStr - Date string in YYYY-MM-DD format
 * @returns Monday of that week in YYYY-MM-DD format
 */
export function getWeekStartFromDate(dateStr: string): string {
  const date = new Date(dateStr);
  const monday = getWeekMonday(date);
  return formatDateToString(monday);
}

/**
 * Get week range (start and end dates)
 * @param weekStart - Monday of the week in YYYY-MM-DD format
 * @returns Object with start (Monday) and end (Sunday) dates
 */
export function getWeekRange(weekStart: string): {
  start: string;
  end: string;
} {
  const start = new Date(weekStart);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return {
    start: formatDateToString(start),
    end: formatDateToString(end),
  };
}

/**
 * Format week range for display
 * @param weekStart - Monday of the week in YYYY-MM-DD format
 * @returns Formatted string like "Jan 6 - 12, 2026"
 */
export function formatWeekRangeDisplay(weekStart: string): string {
  const { start, end } = getWeekRange(weekStart);
  const startDate = new Date(start);
  const endDate = new Date(end);

  const options: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
  };
  const startStr = startDate.toLocaleDateString("en-US", options);
  const endDay = endDate.getDate();
  const year = endDate.getFullYear();

  // If week spans two months
  if (startDate.getMonth() !== endDate.getMonth()) {
    const endMonth = endDate.toLocaleDateString("en-US", { month: "short" });
    return `${startStr} - ${endMonth} ${endDay}, ${year}`;
  }

  // Same month
  return `${startStr} - ${endDay}, ${year}`;
}
