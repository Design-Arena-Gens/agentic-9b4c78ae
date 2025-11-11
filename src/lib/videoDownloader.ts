export async function downloadVideoAsBuffer(url: string): Promise<Buffer> {
  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "video/mp4,application/octet-stream",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to download video (${response.status}) from ${url}`,
    );
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}
