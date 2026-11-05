export type SharedAllowance = {
  weeklyLimit: number; weeklyUsed: number; weeklyRemaining: number;
  monthlyLimit: number; monthlyUsed: number; monthlyRemaining: number;
  storageRemainingBytes: number; resetsAt: string; monthResetsAt: string; timezone: string;
};
export type SubmissionReceipt = { id: string; receiptToken: string };
export type SubmissionStatus = {
  id: string; requestId: number | null; requestUrl: string | null; title: string | null;
  analysisState: "pending" | "processing" | "complete" | "failed";
  analysisAttempts: number; analysisError: string | null; analysisConfigured: boolean;
};
export type UploadReservation = SubmissionStatus & { uploaded?: boolean; upload?: { endpoint: string; bucket: string; path: string; token: string } };

export async function feedbackRequest<T>(path: string, method = "GET", body?: object): Promise<T> {
  const response = await fetch(`/api/feedback/${path}`, {
    method, cache: "no-store", signal: AbortSignal.timeout(100000),
    ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Feedback could not be sent. Your recording is still on this device.");
  return data;
}

export async function uploadFeedback(blob: Blob, receipt: SubmissionReceipt, reservation: UploadReservation, onProgress: (percent: number) => void) {
  if (reservation.uploaded || reservation.requestId) return;
  const target = reservation.upload;
  if (!target) throw new Error("Recording upload could not be started. Try again.");
  const { Upload } = await import("tus-js-client");
  await new Promise<void>((resolve, reject) => {
    const upload = new Upload(blob, {
      endpoint: target.endpoint, headers: { "x-signature": target.token },
      retryDelays: [0, 1000, 3000, 5000], chunkSize: 6 * 1024 * 1024,
      uploadDataDuringCreation: true, removeFingerprintOnSuccess: true,
      metadata: { bucketName: target.bucket, objectName: target.path, contentType: blob.type.split(";")[0], cacheControl: "0" },
      fingerprint: () => Promise.resolve(`tagging-feedback/${receipt.id}`),
      onProgress: (sent, total) => onProgress(Math.round(sent / total * 100)),
      onError: () => reject(new Error("The upload was interrupted. Try Send again to resume the same recording.")),
      onSuccess: () => resolve(),
    });
    upload.findPreviousUploads().then((previous) => {
      if (previous[0]) upload.resumeFromPreviousUpload(previous[0]);
      upload.start();
    }).catch(() => reject(new Error("The upload could not be started. Try again.")));
  });
}
