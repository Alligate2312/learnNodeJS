import { Request } from 'express'
import sharp from 'sharp'
import { UPLOAD_IMAGE_DIR } from '~/constants/dir'
import { getNameFormFullnameFile, handleUploadImage, handleUploadVideo } from '~/utils/file'
import fs from 'fs'
import { Media } from '~/models/Other'
import { MediaType } from '~/constants/enums'

class MediaServices {
  async handleUploadImage(req: Request) {
    const files = await handleUploadImage(req) //lấy file trong req

    const result = await Promise.all(
      files.map(async (file) => {
        const newFileName = getNameFormFullnameFile(file.newFilename) + '.jpg' //lấy tên cũ bỏ đuôi sau, thêm đuôi .jpg
        const newPath = UPLOAD_IMAGE_DIR + '/' + newFileName //đường dẫn mới để lưu ảnh
        //nén
        const infor = await sharp(file.filepath).jpeg().toFile(newPath)
        //xóa file ảnh cũ
        fs.unlinkSync(file.filepath)
        //trả ra link cho ngta truy cập ảnh
        const url: Media = {
          url: `http://localhost:3000/static/image/${newFileName}`, //
          type: MediaType.Image
        }
        return url
      })
    )
    return result
  }

  async handleUploadVideo(req: Request) {
    const files = await handleUploadVideo(req) //lấy file trong req

    const result = await Promise.all(
      files.map(async (file) => {
        const url: Media = {
          url: `http://localhost:3000/static/image/${file.newFilename}`, //
          type: MediaType.Video
        }
        return url
      })
    )
    return result
  }
}

const mediasServices = new MediaServices()
export default mediasServices
