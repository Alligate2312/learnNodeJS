import { NextFunction, Request, Response } from 'express'
import { pick } from 'lodash'
// đây là 1 middleware giúp mình lọc lại reqBody,
// chỉ lấy những thứ mình muốn thôi, còn lại thì bỏ đi

// FilterKey<T> là mảng cá key của object T nào đó
type FilterKey<T> = Array<keyof T>
/**
 * VD: a: FilterKey<User> nghĩa là mảng các thuộc tính của User
 * hợp cho update vì nò ko cho phép dư
 */

export const filterMiddleware = <T>(filterKeys: FilterKey<T>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    //middleware này sẽ mod lại req.body = những filterKeys đã liệt kê
    req.body = pick(req.body, filterKeys)
    next()
  }
}
