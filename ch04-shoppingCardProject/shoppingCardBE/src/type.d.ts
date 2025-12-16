import { Request } from 'express'
import { TokenPayload } from './models/requests/users.request'
//file này dùng để định nghĩa lại các thư viện có sẵn nếu cần
declare module 'express' {
  interface Request {
    decode_authorization?: TokenPayload
    decode_refresh_token?: TokenPayload
    decode_email_verify_token?: TokenPayload
    decoded_forgot_password_token?: TokenPayload //thêm định nghĩa
  }
}
