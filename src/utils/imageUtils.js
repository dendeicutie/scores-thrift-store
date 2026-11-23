// Validates MIME type/size and compresses images to WebP via HTML5 Canvas
export async function validateAndCompressToWebP(file, maxWidth = 900, quality = 0.82) {
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    throw new Error("Invalid file type. Only JPEG, PNG, or WebP images are allowed.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("File exceeds 5MB security limit.");
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/webp", quality));
      };
      img.onerror = () => reject(new Error("Corrupted image file."));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error("Unable to read uploaded file."));
    reader.readAsDataURL(file);
  });
}
