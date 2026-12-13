"use client";
// Small helpers for the admin page.

export const DEV_HELP = "The admin page needs the website server. On your computer double-click START-WEBSITE.bat and open http://localhost:8788/admin/ . On the live site it works directly.";

export async function api(path, { token, method = "GET", body } = {}) {
  const r = await fetch(path, {
    method,
    headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const isJson = (r.headers.get("content-type") || "").includes("json");
  const data = isJson ? await r.json().catch(() => ({})) : {};
  if (!r.ok || !isJson) {
    const err = new Error(r.status === 404 || !isJson ? DEV_HELP : data.error || "Something went wrong.");
    err.status = r.status;
    throw err;
  }
  return data;
}

// Upload with a progress bar (fetch cannot report upload progress, so XMLHttpRequest is used).
export function uploadFile(token, file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", `/api/admin/media?name=${encodeURIComponent(file.name)}`);
    xhr.setRequestHeader("authorization", `Bearer ${token}`);
    xhr.setRequestHeader("content-type", file.type || "application/octet-stream");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let d = {};
      try { d = JSON.parse(xhr.responseText); } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && d.file) resolve(d.file);
      else {
        const err = new Error(xhr.status === 404 ? DEV_HELP : xhr.status === 413 ? "File is too big (max 95 MB)." : d.error || "Upload failed.");
        err.status = xhr.status;
        reject(err);
      }
    };
    xhr.onerror = () => reject(new Error("Upload failed. Check your internet connection."));
    xhr.send(file);
  });
}

export const fmtBytes = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
export const isVideo = (urlOrType) => /video\/|\.(mp4|webm|mov)$/i.test(urlOrType || "");
