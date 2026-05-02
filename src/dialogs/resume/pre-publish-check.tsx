import { t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { WarningCircleIcon } from "@phosphor-icons/react";
import { useCallback } from "react";

import type { ValidationIssue } from "@/utils/resume/validation";

import { Button } from "@/components/ui/button";
import { DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getSectionIcon, getSectionTitle } from "@/utils/resume/section";
import { useNavigationStore } from "@/routes/builder/$resumeId/-store/navigation";

import { type DialogProps, useDialogStore } from "../store";

type PrePublishCheckDialogData = {
  issues: ValidationIssue[];
  onContinue: () => void;
};

export function PrePublishCheckDialog({ data }: DialogProps<"resume.pre-publish-check">) {
  const closeDialog = useDialogStore((state) => state.closeDialog);
  const setNavigateTo = useNavigationStore((state) => state.setNavigateTo);

  const handleIssueClick = useCallback(
    (issue: ValidationIssue) => {
      closeDialog();
      setNavigateTo(issue.section);
    },
    [closeDialog, setNavigateTo],
  );

  const handleContinue = useCallback(() => {
    closeDialog();
    data?.onContinue();
  }, [closeDialog, data]);

  return (
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-x-2">
          <WarningCircleIcon className="text-amber-500" />
          <Trans>Resume Check</Trans>
        </DialogTitle>
        <DialogDescription>
          <Trans>Please fix the following issues before exporting or sharing your resume:</Trans>
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-3">
        {data?.issues.map((issue) => (
          <Button
            key={issue.id}
            variant="ghost"
            className="h-auto w-full justify-start gap-x-3 p-3 text-left font-normal"
            onClick={() => handleIssueClick(issue)}
          >
            <div className="flex shrink-0 items-center justify-center rounded-full bg-amber-500/10 p-2 text-amber-500">
              {getSectionIcon(issue.section, { className: "size-4" })}
            </div>
            <div className="flex flex-1 flex-col gap-y-1">
              <span className="text-sm font-medium">{getSectionTitle(issue.section)}</span>
              <span className="text-xs text-muted-foreground">{issue.message}</span>
            </div>
          </Button>
        ))}
      </div>

      <DialogFooter className="flex-col gap-y-2 sm:flex-row">
        <Button variant="outline" onClick={closeDialog}>
          <Trans>Cancel</Trans>
        </Button>
        <Button onClick={handleContinue}>
          <Trans>Continue Anyway</Trans>
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
