import { DeleteDocumentDialog } from "@/components/chatbot/DeleteDocumentDialog";
import { DownloadDocumentButton } from "@/components/chatbot/DownloadDocumentButton";
import { StatusBadge } from "@/components/chatbot/StatusBadge";
import { TrainingNote } from "@/components/chatbot/TrainingNote";
import { RelativeTime } from "@/components/common/RelativeTime";
import { Card } from "@/components/ui/card";
import { getDocuments } from "@/lib/data/chatbots";
import { formatFileSize } from "@/lib/documents";
import type { ChatbotDocument } from "@/types/chatbot";

export async function DocumentTable({ chatbotId }: { chatbotId: string }) {
  const documents = await getDocuments(chatbotId);

  if (documents.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No documents yet. Upload your clinic&apos;s FAQs, service menu or policies.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {documents.every(({ status }) => status === "uploaded") && <TrainingNote />}
      <Card className="border p-0 shadow-sm ring-0">
        <table className="w-full table-fixed text-left text-sm">
          <caption className="sr-only">Documents</caption>
          <thead className="border-b text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">
                Name
              </th>
              <th scope="col" className="hidden w-24 px-4 py-3 font-medium md:table-cell">
                Size
              </th>
              <th scope="col" className="hidden w-32 px-4 py-3 font-medium sm:table-cell">
                Status
              </th>
              <th scope="col" className="hidden w-32 px-4 py-3 font-medium md:table-cell">
                Uploaded
              </th>
              <th scope="col" className="w-28 px-4 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {documents.map((document) => (
              <DocumentRow key={document.id} document={document} />
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function DocumentRow({ document }: { document: ChatbotDocument }) {
  const { id, filename, sizeBytes, status, createdAt } = document;

  return (
    <tr>
      <td className="px-4 py-2">
        <p className="truncate font-medium" title={filename}>
          {filename}
        </p>
        <div className="mt-1 sm:hidden">
          <StatusBadge status={status} />
        </div>
      </td>
      <td className="hidden px-4 py-2 text-muted-foreground md:table-cell">{formatFileSize(sizeBytes)}</td>
      <td className="hidden px-4 py-2 sm:table-cell">
        <StatusBadge status={status} />
      </td>
      <td className="hidden px-4 py-2 md:table-cell">
        <RelativeTime iso={createdAt} />
      </td>
      <td className="px-4 py-2">
        <div className="flex justify-end">
          <DownloadDocumentButton documentId={id} filename={filename} />
          <DeleteDocumentDialog documentId={id} filename={filename} />
        </div>
      </td>
    </tr>
  );
}
