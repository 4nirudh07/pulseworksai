import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 5,
  },
});

const parseTaskAttachments = upload.array("attachments", 5);

export default parseTaskAttachments;