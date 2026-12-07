import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CELL_GAP, CELL_SIZE, CELL_WITH_GAP } from "@/lib/contribution-graph";

const SKELETON_WEEKS = 53;
const DAYS_PER_WEEK = 7;

export function ContributionGraphSkeleton() {
  return (
    <div className="bg-background border-border rounded-lg border p-5">
      <div className="animate-pulse">
        <div className="overflow-x-auto">
          <Table className="w-auto border-collapse border-none!">
            <TableHeader className="border-none!">
              <TableRow className="border-none! hover:bg-transparent!">
                <TableHead className="h-6 w-[30px] border-none! p-0" />
                {Array.from({ length: SKELETON_WEEKS }).map((_, i) => (
                  <TableHead
                    key={i}
                    className="h-6 border-none! p-0"
                    style={{ width: CELL_WITH_GAP, minWidth: CELL_WITH_GAP }}
                  >
                    {i % 4 === 0 && i < 50 && (
                      <div className="bg-muted h-2.5 w-full rounded" />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="border-none!">
              {Array.from({ length: DAYS_PER_WEEK }).map((_, dayIndex) => (
                <TableRow
                  key={dayIndex}
                  className="border-none! hover:bg-transparent!"
                  style={{ height: CELL_WITH_GAP }}
                >
                  <TableCell className="border-none! p-0 pr-2 text-right align-middle leading-[13px]">
                    {dayIndex % 2 === 1 && (
                      <div className="bg-muted ml-auto h-2.5 w-6 rounded" />
                    )}
                  </TableCell>
                  {Array.from({ length: SKELETON_WEEKS }).map(
                    (_, weekIndex) => (
                      <TableCell
                        key={weekIndex}
                        className="border-none! p-0"
                        style={{
                          width: CELL_WITH_GAP,
                          height: CELL_WITH_GAP,
                        }}
                      >
                        <div
                          className="bg-muted h-[10px] w-[10px] rounded-[2px] ring-1 ring-white/10 ring-inset"
                          style={{
                            width: CELL_SIZE,
                            height: CELL_SIZE,
                            margin: CELL_GAP / 2,
                          }}
                        />
                      </TableCell>
                    )
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="mt-3 flex items-center justify-end gap-1.5">
          <div className="bg-muted h-2.5 w-6 rounded" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="bg-muted rounded-[2px]"
              style={{ width: CELL_SIZE, height: CELL_SIZE }}
            />
          ))}
          <div className="bg-muted h-2.5 w-6 rounded" />
        </div>
      </div>
    </div>
  );
}
