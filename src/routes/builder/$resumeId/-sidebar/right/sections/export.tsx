import { t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { CircleNotchIcon, FileDocIcon, FileJsIcon, FilePdfIcon } from "@phosphor-icons/react";
import { useMutation } from "@tanstack/react-query";
import { useCallback, useRef } from "react";
import { toast } from "sonner";

import { useResumeStore } from "@/components/resume/store/resume";
import { Button } from "@/components/ui/button";
import { useDialogStore } from "@/dialogs/store";
import { orpc } from "@/integrations/orpc/client";
import { downloadFromUrl, downloadWithAnchor, generateFilename } from "@/utils/file";
import { buildDocx } from "@/utils/resume/docx";
import { validateResumeBeforePublish } from "@/utils/resume/validation";

import { SectionBase } from "../shared/section-base";

export function ExportSectionBuilder() {
  const resume = useResumeStore((state) => state.resume);
  const openDialog = useDialogStore((state) => state.openDialog);
  const pendingActionRef = useRef<(() => void) | null>(null);

  const { mutateAsync: printResumeAsPDF, isPending: isPrinting } = useMutation(
    orpc.printer.printResumeAsPDF.mutationOptions(),
  );

  const performAction = useCallback(
    (action: () => void) => {
      const validation = validateResumeBeforePublish(resume.data);

      if (validation.isValid) {
        action();
      } else {
        pendingActionRef.current = action;
        openDialog("resume.pre-publish-check", {
          issues: validation.issues,
          onContinue: () => {
            pendingActionRef.current?.();
            pendingActionRef.current = null;
          },
        });
      }
    },
    [resume.data, openDialog],
  );

  const onDownloadJSON = useCallback(() => {
    performAction(() => {
      const filename = generateFilename(resume.name, "json");
      const jsonString = JSON.stringify(resume.data, null, 2);
      const blob = new Blob([jsonString], { type: "application/json" });

      downloadWithAnchor(blob, filename);
    });
  }, [resume, performAction]);

  const onDownloadDOCX = useCallback(async () => {
    performAction(async () => {
      const filename = generateFilename(resume.name, "docx");

      try {
        const blob = await buildDocx(resume.data);
        downloadWithAnchor(blob, filename);
      } catch {
        toast.error(t`There was a problem while generating the DOCX, please try again.`);
      }
    });
  }, [resume, performAction]);

  const onDownloadPDF = useCallback(async () => {
    performAction(async () => {
      const filename = generateFilename(resume.name, "pdf");
      const toastId = toast.loading(t`Please wait while your PDF is being generated...`, {
        description: t`This may take a while depending on the server capacity. Please do not close the window or refresh the page.`,
      });

      try {
        const { url } = await printResumeAsPDF({ id: resume.id });
        await downloadFromUrl(url, filename);
      } catch {
        toast.error(t`There was a problem while generating the PDF, please try again in some time.`);
      } finally {
        toast.dismiss(toastId);
      }
    });
  }, [resume, printResumeAsPDF, performAction]);

  return (
    <SectionBase type="export" className="space-y-4">
      <Button
        variant="outline"
        onClick={onDownloadJSON}
        className="h-auto gap-x-4 p-4! text-start font-normal whitespace-normal active:scale-98"
      >
        <FileJsIcon className="size-6 shrink-0" />
        <div className="flex flex-1 flex-col gap-y-1">
          <h6 className="font-medium">JSON</h6>
          <p className="text-xs leading-normal text-muted-foreground">
            <Trans>
              Download a copy of your resume in JSON format. Use this file for backup or to import your resume into
              other applications, including AI assistants.
            </Trans>
          </p>
        </div>
      </Button>

      <Button
        variant="outline"
        onClick={onDownloadDOCX}
        className="h-auto gap-x-4 p-4! text-start font-normal whitespace-normal active:scale-98"
      >
        <FileDocIcon className="size-6 shrink-0" />
        <div className="flex flex-1 flex-col gap-y-1">
          <h6 className="font-medium">DOCX</h6>
          <p className="text-xs leading-normal text-muted-foreground">
            <Trans>
              Download a copy of your resume as a Word document. Use this file to further customize your resume in
              Microsoft Word or Google Docs.
            </Trans>
          </p>
        </div>
      </Button>

      <Button
        variant="outline"
        disabled={isPrinting}
        onClick={onDownloadPDF}
        className="h-auto gap-x-4 p-4! text-start font-normal whitespace-normal active:scale-98"
      >
        {isPrinting ? (
          <CircleNotchIcon className="size-6 shrink-0 animate-spin" />
        ) : (
          <FilePdfIcon className="size-6 shrink-0" />
        )}

        <div className="flex flex-1 flex-col gap-y-1">
          <h6 className="font-medium">PDF</h6>
          <p className="text-xs leading-normal text-muted-foreground">
            <Trans>
              Download a copy of your resume in PDF format. Use this file for printing or to easily share your resume
              with recruiters.
            </Trans>
          </p>
        </div>
      </Button>
    </SectionBase>
  );
}
