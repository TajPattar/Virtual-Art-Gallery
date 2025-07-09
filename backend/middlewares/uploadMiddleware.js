import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';

const isTest = process.env.NODE_ENV === 'test';

const storage = isTest
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (req, file, callBack) => {
        callBack(null, 'public'); 
      },
      filename: (req, file, callBack) => {
        callBack(null, uuidv4() + "." + file.originalname.split(".").pop());
      }
    });

const upload = multer({ storage: storage });

export default upload;