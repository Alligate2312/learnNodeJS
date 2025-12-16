import express, { Request, Response } from 'express'
import {
  changePasswordController,
  emailVerifyController,
  forgotPasswordController,
  getMeController,
  loginController,
  logoutController,
  refreshTokenController,
  registerController,
  resendEmailVerifyToken,
  resetPasswordController,
  updateMeController,
  verifyForgotPasswordTokenController
} from '~/controllers/users.controllers'
import { filterMiddleware } from '~/middlewares/common.middlewares'
import {
  accessTokenValidator,
  changePasswordValidator,
  emailVerifyTokenValidator,
  forgotPasswordTokenValidator,
  forgotPasswordValidator,
  loginValidator,
  refreshTokenValidator,
  registerValidator,
  resetPasswordValidator,
  updateMeValidator
} from '~/middlewares/users.middlewares'
import { UpdateMeReqBody } from '~/models/requests/users.request'
import { wrapAsync } from '~/utils/handlers'

//tạo userRoute
const usersRouter = express.Router()

/*
    description: Register a new user
    path: /register
    method: POST
    body: {
        name: string,
        email: string,
        password: string,
        confirm_password: string,
        date_of_birth: string nhưng có dạng ISO8601
    }
 */
usersRouter.post('/register', registerValidator, wrapAsync(registerController))

/*
    description: Login
    path: /login
    method: POST
    body: {
        email: string,
        password: string
    }
*/
usersRouter.post('/login', loginValidator, wrapAsync(loginController))

/*
    desc: logout
    path: /logout
    method: POST
    body: {
        headers:{
            Authorization: 'Bearer <access_token>'
        }
        body:{
            refresh_token
        }
    }
*/
usersRouter.post('/logout', accessTokenValidator, refreshTokenValidator, wrapAsync(logoutController))

/*
    desc: verify email => khi người dùng bấm vào link trong email
    thì họ sẽ gửi email_verify_token thông qua query
    để mình kiểm tra, vậy thì trong query sẽ có token đó
    mình sẽ verify và lưu payload vào decode_email_verify_token
    tạo ac và rf cho em đăng nhập (optional)

    path: /verify-email/?email_verify_token=string
    method: get
*/
usersRouter.get('/verify-email', emailVerifyTokenValidator, wrapAsync(emailVerifyController))

/*
    desc: gửi lại verify email khi người dùng nhấn vào nút gửi lại email
    path: /resend-verify-email
    method: post
    header: {Authorization: 'Bearer <access_token>'}
*/
usersRouter.post('/resend-verify-email', accessTokenValidator, wrapAsync(resendEmailVerifyToken))

/*
    desc: thông báo bị quên mật khẩu, yêu cầu lấy lại
    server kiểm tra email có tồn tại trogn hệ thống ko 
    gửi link khôi phục account qua email cho người dùng

    gửi lên email
    path: /forgot-password
    body: {email: string}
    method: 
*/
usersRouter.post('/forgot-password', forgotPasswordValidator, wrapAsync(forgotPasswordController))

/*
    des: Verify forgot password token to reset password
    kiểm tra xem forgot password token còn đúng và còn hiệu lực ko
    path: /verify-forgot-password
    method: POST
    Header: không cần, vì  ngta quên mật khẩu rồi, thì sao mà đăng nhập để có authen đc
    body: {forgot_password_token: string}
*/
usersRouter.post(
  '/verify-forgot-password',
  forgotPasswordTokenValidator, // hàm kiểm tra forgot_password_token
  wrapAsync(verifyForgotPasswordTokenController) //thông báo
)

/*
    desc: reset password
    path: /reset-password
    metohd: POST
    body: {
        password: string,
        confirm_password: string,
        forgot_password_token: string
    }
*/
usersRouter.post(
  '/reset-password',
  forgotPasswordTokenValidator,
  resetPasswordValidator, //kiểm tra password, confirm_password, forgot_password_token
  wrapAsync(resetPasswordController)
)

/*
    decs: get my profile
    path: /me
    method: POST
    header:{
        authorization: 'Bearer <access_token>'
    }
*/
usersRouter.post('/me', accessTokenValidator, wrapAsync(getMeController))

/*
des: update profile của user
path: '/me'
method: patch
Header: {Authorization: Bearer <access_token>}
body: {
  name?: string
  date_of_birth?: Date
  bio?: string // optional
  location?: string // optional
  website?: string // optional
  username?: string // optional
  avatar?: string // optional
  cover_photo?: string // optional
  }
*/

usersRouter.patch(
  '/me',
  filterMiddleware<UpdateMeReqBody>([
    'name',
    'date_of_birth',
    'bio',
    'location',
    'website',
    'avatar',
    'username',
    'cover_photo'
  ]),
  accessTokenValidator, //
  updateMeValidator,
  wrapAsync(updateMeController)
)

/*
    desc: change password
    path: /change-password
    method: PUT
    header: {
        Authorization: 'Bearer <access_token>'
    }
    body: {
        old_password: string,
        password: string,
        confirm_password: string
    }
*/
usersRouter.put(
  '/change_password', //
  accessTokenValidator,
  changePasswordValidator,
  wrapAsync(changePasswordController)
)

/*
    desc: refresh-token
    khi mà access token hết hạn thì dùng chức năng này
    path: /refresh_token
    method: POST
    body: {
        refresh_token: string
    }
*/
usersRouter.post(
  '/refresh-token', //
  refreshTokenValidator,
  wrapAsync(refreshTokenController)
)
export default usersRouter
