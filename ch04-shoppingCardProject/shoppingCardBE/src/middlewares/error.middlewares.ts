import { NextFunction, Request, Response } from 'express'
import { omit } from 'lodash'
import HTTP_STATUS from '~/constants/httpStatus'
import { ErrorWithStatus } from '~/models/Errors'
//file này chứa hàm error handler tổng
// các lỗi toàn từ hệ thống sẽ đc dồn về đây
export const defaultErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  //lỗi của toàn bộ hệ thống sẽ đổ về đây
  if (err instanceof ErrorWithStatus) {
    res.status(err.status).json(omit(err, ['status']))
  } else {
    //lỗi khác ErrorWithStatus, nghĩa là lỗi bth, lỗi ko có status,
    //lỗi có tùm lum thứ stack, name, ko có status
    Object.getOwnPropertyNames(err).forEach((key) => {
      Object.defineProperty(err, key, {
        enumerable: true
      })
    })

    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      message: err.message,
      errorInfor: omit(err, ['stack'])
    })
  }
}
