import { useCallback, useMemo, useState } from "react";
import { getRandomEmptyDates } from "@/lib/contributions";
import type { ContributionWeek } from "@/types/contributions";

interface UseSelectionArgs {
  weeks: ContributionWeek[];
  year: number;
  isLoading?: boolean;
}

type CellIntensity = number | { randomIntensity: number };
type CellSelection = Map<string, CellIntensity>;

function generateAutoSelection(
  weeks: ContributionWeek[],
  fillDensity: number
): CellSelection {
  return new Map(
    getRandomEmptyDates(weeks, fillDensity * 10).map((date) => [
      date,
      { randomIntensity: Math.floor(Math.random() * 4) + 1 },
    ])
  );
}

function getCellIntensity(
  cell: CellIntensity,
  brushIntensity: number,
  randomBrushIntensity: boolean
): number {
  if (typeof cell === "number") return cell;
  return randomBrushIntensity ? cell.randomIntensity : brushIntensity;
}

/**
 * Owns local selection/brush state: which cells are selected, the active brush
 * intensity, and auto-mode (random fill) settings.
 *
 * Takes `year` to clear the selection when the year changes, and `weeks` to
 * generate random cells. An active auto-mode re-fills for the new year once
 * its `weeks` load.
 */
export function useSelection({
  weeks,
  year,
  isLoading = false,
}: UseSelectionArgs) {
  const [selection, setSelection] = useState<CellSelection>(() => new Map());
  const [intensity, setIntensity] = useState(4);
  const [autoMode, setAutoMode] = useState(false);
  const [randomBrushIntensity, setRandomBrushIntensity] = useState(false);
  const [fillDensity, setFillDensityState] = useState(5); // 1-10, maps to 10%-100%

  const [prevYear, setPrevYear] = useState(year);
  const [pendingAutoRegen, setPendingAutoRegen] = useState(false);
  if (prevYear !== year) {
    setPrevYear(year);
    setSelection(new Map());
    setPendingAutoRegen(autoMode);
  }

  const [prevWeeks, setPrevWeeks] = useState(weeks);
  if (prevWeeks !== weeks) {
    setPrevWeeks(weeks);
    if (pendingAutoRegen && autoMode && weeks.length > 0) {
      setPendingAutoRegen(false);
      setSelection(generateAutoSelection(weeks, fillDensity));
    }
  }

  const clear = useCallback(() => {
    setSelection(new Map());
  }, []);

  const toggleCell = useCallback(
    (date: string, cellIntensity: number) => {
      setSelection((previous) => {
        const next = new Map(previous);
        const previousCell = previous.get(date);
        const selectedIntensity =
          previousCell === undefined
            ? undefined
            : getCellIntensity(previousCell, intensity, randomBrushIntensity);

        if (cellIntensity === 0 || cellIntensity === selectedIntensity) {
          next.delete(date);
        } else {
          next.set(date, cellIntensity);
        }
        return next;
      });
    },
    [intensity, randomBrushIntensity]
  );

  const setAutoModeEnabled = useCallback(
    (enabled: boolean) => {
      setAutoMode(enabled);
      if (enabled) {
        const needsLoad = isLoading || weeks.length === 0;
        setPendingAutoRegen(needsLoad);
        if (needsLoad) {
          clear();
        } else {
          setSelection(generateAutoSelection(weeks, fillDensity));
        }
      } else {
        setPendingAutoRegen(false);
        clear();
      }
    },
    [isLoading, weeks, fillDensity, clear]
  );

  const setFillDensity = useCallback(
    (density: number) => {
      setFillDensityState(density);
      if (autoMode && !isLoading && weeks.length > 0) {
        setSelection(generateAutoSelection(weeks, density));
      }
    },
    [autoMode, isLoading, weeks]
  );

  const randomize = useCallback(() => {
    setSelection(generateAutoSelection(weeks, fillDensity));
  }, [weeks, fillDensity]);

  const selectedCells = useMemo(
    () =>
      new Map(
        Array.from(selection, ([date, cell]) => [
          date,
          getCellIntensity(cell, intensity, randomBrushIntensity),
        ])
      ),
    [selection, intensity, randomBrushIntensity]
  );

  return useMemo(
    () => ({
      selectedCells,
      intensity,
      setIntensity,
      autoMode,
      setAutoMode: setAutoModeEnabled,
      randomBrushIntensity,
      setRandomBrushIntensity,
      fillDensity,
      setFillDensity,
      toggleCell,
      randomize,
      clear,
    }),
    [
      selectedCells,
      intensity,
      autoMode,
      setAutoModeEnabled,
      randomBrushIntensity,
      fillDensity,
      setFillDensity,
      toggleCell,
      randomize,
      clear,
    ]
  );
}
