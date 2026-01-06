import { useState } from "react";
import { Habit } from "@/hooks/useHabits";
import { HabitDate } from "@/hooks/useHabitDates";
import { useIsMobile } from "@/components/ui/use-mobile";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { WeekNavigator } from "./WeekNavigator";
import { WeeklyCalendarGrid } from "./WeeklyCalendarGrid";
import {
  getWeekStartFromDate,
  formatDateToString,
} from "@/utils/habitStats";

interface WeeklyCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  habits: Habit[];
  datesMap: Map<string, HabitDate[]>;
}

export function WeeklyCalendarModal({
  isOpen,
  onClose,
  habits,
  datesMap,
}: WeeklyCalendarModalProps) {
  const isMobile = useIsMobile();

  // 현재 주의 월요일로 초기화
  const today = new Date();
  const initialWeekStart = getWeekStartFromDate(formatDateToString(today));

  const [weekStart, setWeekStart] = useState(initialWeekStart);

  // 주 네비게이션
  const handlePreviousWeek = () => {
    const current = new Date(weekStart);
    current.setDate(current.getDate() - 7);
    setWeekStart(formatDateToString(current));
  };

  const handleNextWeek = () => {
    const current = new Date(weekStart);
    current.setDate(current.getDate() + 7);
    setWeekStart(formatDateToString(current));
  };

  // 현재 주 이후는 비활성화
  const isNextDisabled = weekStart >= initialWeekStart;

  // Content (공통)
  const content = (
    <>
      <WeekNavigator
        weekStart={weekStart}
        onPreviousWeek={handlePreviousWeek}
        onNextWeek={handleNextWeek}
        isNextDisabled={isNextDisabled}
      />

      <WeeklyCalendarGrid
        habits={habits}
        weekStart={weekStart}
        datesMap={datesMap}
        isMobile={isMobile}
      />
    </>
  );

  // 모바일: Sheet
  if (isMobile) {
    return (
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent side="bottom" className="max-h-[85vh] px-4 pb-6">
          <SheetHeader className="pb-4">
            <SheetTitle>주간 보기</SheetTitle>
          </SheetHeader>
          <div className="overflow-y-auto max-h-[calc(85vh-80px)]">
            {content}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  // 데스크탑: Dialog
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>주간 보기</DialogTitle>
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>
  );
}
