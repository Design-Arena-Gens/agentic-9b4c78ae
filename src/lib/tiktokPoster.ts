import { ClipCandidate, PostedClip } from "@/types";

const TIKTOK_OPEN_API_BASE = "https://open.tiktokapis.com/v2";

function getAccessToken(): string {
  const token = process.env.TIKTOK_ACCESS_TOKEN;
  if (!token) {
    throw new Error("Missing TIKTOK_ACCESS_TOKEN environment variable.");
  }
  return token;
}

function getClientKey(): string | undefined {
  return process.env.TIKTOK_CLIENT_KEY;
}

function getDefaultHashtags(): string[] {
  const envTags = process.env.TIKTOK_DEFAULT_HASHTAGS;
  if (!envTags) {
    return ["#football", "#soccer", "#highlight", "#fyp", "#dailyedits"];
  }
  return envTags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => (tag.startsWith("#") ? tag : `#${tag}`));
}

export function isTikTokPostingConfigured(): boolean {
  return Boolean(process.env.TIKTOK_ACCESS_TOKEN);
}

function buildHeaders() {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${getAccessToken()}`,
  };

  const clientKey = getClientKey();
  if (clientKey) {
    headers["x-tt-client-key"] = clientKey;
  }

  return headers;
}

function composeCaption(title: string): string {
  const base = title.trim();
  const hashtags = getDefaultHashtags().join(" ");
  const combined = `${base} ${hashtags}`.trim();

  // TikTok caption limit is 2200 characters. This keeps the buffer safe.
  if (combined.length > 2100) {
    return combined.slice(0, 2097).trimEnd() + "...";
  }

  return combined;
}

export async function submitClipToTikTok(
  clip: ClipCandidate,
  videoBuffer: Buffer,
): Promise<PostedClip> {
  const headers = buildHeaders();
  const caption = composeCaption(clip.title);

  const initResponse = await fetch(
    `${TIKTOK_OPEN_API_BASE}/post/publish/video/init/`,
    {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        source_info: {
          source: "FILE_UPLOAD",
        },
        post_info: {
          title: caption,
        },
      }),
    },
  );

  if (!initResponse.ok) {
    const payload = await initResponse.text();
    throw new Error(
      `TikTok init upload failed (${initResponse.status}): ${payload}`,
    );
  }

  const initPayload = (await initResponse.json()) as {
    data: {
      publish_id: string;
      upload_url: string;
      expires_in?: number;
    };
  };

  const publishId = initPayload.data?.publish_id;
  const uploadUrl = initPayload.data?.upload_url;

  if (!publishId || !uploadUrl) {
    throw new Error("TikTok init response missing publish_id or upload_url.");
  }

  const uploadBody = new Uint8Array(videoBuffer.length);
  uploadBody.set(videoBuffer);

  const uploadResponse = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": "video/mp4",
      "Content-Length": String(videoBuffer.length),
    },
    body: uploadBody,
  });

  if (!uploadResponse.ok) {
    const payload = await uploadResponse.text();
    throw new Error(
      `TikTok upload failed (${uploadResponse.status}): ${payload}`,
    );
  }

  const submitResponse = await fetch(
    `${TIKTOK_OPEN_API_BASE}/post/publish/video/submit/`,
    {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        publish_id: publishId,
        post_info: {
          title: caption,
        },
      }),
    },
  );

  if (!submitResponse.ok) {
    const payload = await submitResponse.text();
    throw new Error(
      `TikTok submit failed (${submitResponse.status}): ${payload}`,
    );
  }

  return {
    ...clip,
    publishId,
    status: "submitted",
  };
}
