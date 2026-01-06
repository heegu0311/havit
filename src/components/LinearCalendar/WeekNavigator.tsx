import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatWeekRangeDisplay } from "@/utils/habitStats";

interface WeekNavigatorProps {
  weekStart: string; // YYYY-MM-DD
  onPreviousWeek: () => void;
  onNextWeek: () => void;
  isNextDisabled: boolean; // 현재 주 이후는 비활성화
}

export function WeekNavigator({
  weekStart,
  onPreviousWeek,
  onNextWeek,
  isNextDisabled,
}: WeekNavigatorProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <Button variant="outline" size="icon" onClick={onPreviousWeek}>
        <ChevronLeft className="h-4 w-4" />
      </Button>

      <div className="text-center">
        <h3 className="text-lg font-semibold">
          {formatWeekRangeDisplay(weekStart)}
        </h3>
      </div>

      <Button
        variant="outline"
        size="icon"
        onClick={onNextWeek}
        disabled={isNextDisabled}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
