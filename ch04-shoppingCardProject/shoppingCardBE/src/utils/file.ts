import { Request } from 'express'
import formidable, { File } from 'formidable'
import fs from 'fs' //thao tác file|folder
import path from 'path'
import { UPLOAD_IMAGE_TEMP_DIR, UPLOAD_VIDEO_DIR } from '~/constants/dir'

//hàm kiểm tra xem có folder uploads ko
//nếu ko thì tạo
export const initFolder = () => {
  //lấy dường dẫn từ gốc hệ thống vào uploads
  //nếu mà đường dẫn ko dẫn tới thư mục thì anh em mình tạo mới luôn
  ;[UPLOAD_VIDEO_DIR, UPLOAD_IMAGE_TEMP_DIR].forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, {
        recursive: true //đệ quy|có thể tạo lồng các thư mục vào nhau
      })
    }
  })
}

//handleUploadSingleImage: hàm nhận vào req
// ép req đi qua lưới lọc formidable
// và trả ra các file ảnh thõa đk
// gọi hàm này , bỏ req vào và nhận đc các file ảnh
export const handleUploadImage = async (req: Request) => {
  //chuẩn bị lưới lọc formidable
  const form = formidable({
    uploadDir: UPLOAD_IMAGE_TEMP_DIR,
    maxFiles: 4, //tối đa n file
    maxFileSize: 300 * 1024, // 300kb
    maxTotalFileSize: 300 * 1024 * 4,
    keepExtensions: true, //giữ lại đuôi của file
    filter: ({ name, originalFilename, mimetype }) => {
      //name là tên của field chứa file <input name = 'fileNe'>
      //originalFilename: tên gốc của file
      //mimetype: kiểu của file 'video/mp4' 'video/mkv' 'image/png' 'image/jpeg'
      const valid = name === 'image' && Boolean(mimetype?.includes('image'))
      if (!valid) {
        form.emit('error' as any, new Error('File Type Invalid!') as any)
      }
      return valid // chắc chắn true
    }
  })
  //dùng lưới này để lọc file trong req
  return new Promise<File[]>((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err)
      if (!files.image) return reject(new Error('Image is empty'))
      return resolve(files.image)
    })
  })
}

export const handleUploadVideo = async (req: Request) => {
  //chuẩn bị lưới lọc formidable
  const form = formidable({
    uploadDir: UPLOAD_VIDEO_DIR,
    maxFiles: 1, //tối đa 1 file
    maxFileSize: 50 * 1024 * 1024, // 50Mb
    keepExtensions: true, //giữ lại đuôi của file
    filter: ({ name, originalFilename, mimetype }) => {
      //name là tên của field chứa file <input name = 'fileNe'>
      //originalFilename: tên gốc của file
      //mimetype: kiểu của file 'video/mp4' 'video/mkv' 'image/png' 'image/jpeg'
      const valid = name === 'video' && Boolean(mimetype?.includes('video'))
      if (!valid) {
        form.emit('error' as any, new Error('File Type Invalid!') as any)
      }
      return valid // chắc chắn true
    }
  })
  //dùng lưới này để lọc file trong req
  return new Promise<File[]>((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err)
      if (!files.video) return reject(new Error('Video is empty'))
      return resolve(files.video)
    })
  })
}

//hàm lấy tên của file và bỏ qua extension
// asdas.png => asdas
export const getNameFormFullnameFile = (filename: string) => {
  //ví dụ filename là anh.nguyen.png => anh-nguyen
  const nameArr = filename.split('.')
  nameArr.pop() //xóa cuối
  return nameArr.join('-')
}
