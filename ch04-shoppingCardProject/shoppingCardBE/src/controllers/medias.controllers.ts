import { NextFunction, Request, Response } from 'express'
import HTTP_STATUS from '~/constants/httpStatus'
import mediasServices from '~/services/medias.services'

export const uploadImageController = async (
  req: Request,
  res: Response, //
  next: NextFunction
) => {
  // khi người ta upload hình lên thì mình sẽ kiểm tra hình ằng formidable
  //__dirname chứa đường dẫn tuyệt đối tới thư mục file đang chạy
  //path.resolve('uploada') đường dẫn mà mình muốn làm chỗ lưu file
  const url = await mediasServices.handleUploadImage(req)

  res.status(HTTP_STATUS.OK).json({
    message: 'Upload image successfully',
    url
  })
}

export const uploadVideoController = async (
  req: Request,
  res: Response, //
  next: NextFunction
) => {
  // khi người ta upload hình lên thì mình sẽ kiểm tra hình ằng formidable
  //__dirname chứa đường dẫn tuyệt đối tới thư mục file đang chạy
  //path.resolve('uploada') đường dẫn mà mình muốn làm chỗ lưu file
  const url = await mediasServices.handleUploadVideo(req)

  res.status(HTTP_STATUS.OK).json({
    message: 'Upload video successfully',
    url
  })
}
