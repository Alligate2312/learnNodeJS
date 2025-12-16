import { verify } from 'crypto'
import { NextFunction, Request, Response } from 'express'
import {
  ChangePasswordReqBody,
  emailVerifyReqQuery,
  ForgotPasswordReqBody,
  LoginReqBody,
  LogoutReqBody,
  RefreshTokenReqBody,
  RegisterRequestBody,
  ResetPasswordReqBody,
  TokenPayload,
  UpdateMeReqBody,
  VerifyForgotPasswordTokenReqBody
} from '~/models/requests/users.request'
import usersServices from '~/services/users.services'
import { ParamsDictionary } from 'express-serve-static-core'
import { ErrorWithStatus } from '~/models/Errors'
import HTTP_STATUS from '~/constants/httpStatus'
import { USERS_MESSAGES } from '~/constants/messages'
import { UserVerifyStatus } from '~/constants/enums'

//controllers là tầng xử lí logic và call database thông qua services

//route này nhận vào email và password để tạo tài khoản cho mình
export const registerController = async (
  req: Request<ParamsDictionary, any, RegisterRequestBody>,
  res: Response,
  next: NextFunction
) => {
  // lấy email và password từ req.body mà người dùng muốn đăng kí tài khoản
  const { email } = req.body
  //tạo user và lưu vào database

  //kiểm tra email đc gửi lên có tồn tại chưa
  const isDub = await usersServices.checkEmailExist(email)
  if (isDub) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.UNAUTHORIZED, //401
      message: USERS_MESSAGES.EMAIL_ALREADY_EXISTS
    })
  }

  const result = await usersServices.register(req.body)
  //nếu thành công
  res.status(HTTP_STATUS.OK).json({
    msg: USERS_MESSAGES.REGISTER_SUCCESS,
    data: result
  })
}

export const loginController = async (
  req: Request<ParamsDictionary, any, LoginReqBody>,
  res: Response,
  next: NextFunction
) => {
  //cần lấy email và password để tìm xem user nào đg sở hữu
  //nếu ko có user nào thì ngừng cuộc chơi
  //nếu có thì tạo access và refresh token
  const { email, password } = req.body
  const result = await usersServices.login({ email, password })
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.LOGIN_SUCCESS,
    result
  })
}

export const logoutController = async (
  req: Request<ParamsDictionary, any, LogoutReqBody>,
  res: Response,
  next: NextFunction
) => {
  //xem thử user_id trong payload của refresh_token và access_token có giống ko
  const { refresh_token } = req.body
  const { user_id: user_id_ac } = req.decode_authorization as TokenPayload
  const { user_id: user_id_rf } = req.decode_refresh_token as TokenPayload
  if (user_id_ac != user_id_rf) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.UNAUTHORIZED,
      message: USERS_MESSAGES.REFRESH_TOKEN_IS_INVALID
    })
  }
  //nếu mà trùng rồi thì xem thử refresh_token này có đc quyền dùng dịch vụ ko ?
  await usersServices.checkRefreshToken({
    user_id: user_id_ac,
    refresh_token
  })
  //khi nào có mã đó trong database thì mình tiến hành logout(xáo rf_token khỏi hệ thống)
  await usersServices.logout(refresh_token)
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.LOGOUT_SUCCESS
  })
}

export const emailVerifyController = async (
  req: Request<ParamsDictionary, any, any, emailVerifyReqQuery>,
  res: Response,
  next: NextFunction
) => {
  const { email_verify_token } = req.query
  const { user_id } = req.decode_email_verify_token as TokenPayload
  //kiểm tra xem user_id của token có khớp với lại email_verify_token
  //mà ng dùng gửi lên ko?
  const user = await usersServices.checkEmailVerifyToken({ user_id, email_verify_token })

  if (user.verify === UserVerifyStatus.Banned) {
    res.status(HTTP_STATUS.ACCEPTED).json({
      message: USERS_MESSAGES.ACCOUNT_HAS_BEEN_BANNED
    })
  } else {
    //verify email
    const result = await usersServices.verifyEmail(user_id)
    //kết quả
    res.status(HTTP_STATUS.OK).json({
      message: USERS_MESSAGES.EMAIL_VERIFY_SUCCESS,
      result
    })
  }
}

export const resendEmailVerifyToken = async (
  req: Request<ParamsDictionary, any, any>,
  res: Response,
  next: NextFunction
) => {
  const { user_id } = req.decode_authorization as TokenPayload
  // dùng user_id tìm thg user đó
  const user = await usersServices.findUserById(user_id)
  // kiểm tra xem user đã bị ban/xóa khỏi hệ thống chưa
  //néu user này đã verify rồi
  if (user.verify === UserVerifyStatus.Verified) {
    res.status(HTTP_STATUS.ACCEPTED).json({
      message: USERS_MESSAGES.EMAIL_HAS_BEEN_VERIFIED
    })
  } else if (user.verify === UserVerifyStatus.Banned) {
    res.status(HTTP_STATUS.ACCEPTED).json({
      message: USERS_MESSAGES.ACCOUNT_HAS_BEEN_BANNED
    })
  } else {
    //tiến hành tạo email_verify_token, lưu và gửi cho ngta
    await usersServices.resendEmailVerify(user_id)
    res.status(HTTP_STATUS.OK).json({
      message: USERS_MESSAGES.RESEND_EMAIL_SUCCESS
    })
  }
  // kiểm tra xem user đã verified chưa, chưa thì mới tạo token và send
}

export const forgotPasswordController = async (
  req: Request<ParamsDictionary, any, ForgotPasswordReqBody>,
  res: Response,
  next: NextFunction
) => {
  const { email } = req.body
  // dùng email để tìm user này là ai
  const hasUser = await usersServices.checkEmailExist(email)
  if (!hasUser) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.NOT_FOUND,
      message: USERS_MESSAGES.USER_NOT_FOUND
    })
  } else {
    // nếu có user từ email này mình tạo token và gửi link vào email cho nó
    await usersServices.forgotPassword(email)
    res.status(HTTP_STATUS.OK).json({
      message: USERS_MESSAGES.CHECK_EMAIL_TO_RESET_PASSWORD
    })
  }
}

export const verifyForgotPasswordTokenController = async (
  req: Request<ParamsDictionary, any, VerifyForgotPasswordTokenReqBody>,
  res: Response,
  next: NextFunction
) => {
  //fe gửi mã forgot_password_token để nhờ xác minh
  //mình đã xác minh forgot_password_token là chuẩn ở middleware
  //giờ mình xác minh forgot_password_token còn hiệu lực với user_id
  const { user_id } = req.decoded_forgot_password_token as TokenPayload
  const { forgot_password_token } = req.body
  const result = await usersServices.checkForgotPasswordToken({ user_id, forgot_password_token })
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.VERIFY_FORGOT_PASSWORD_TOKEN_SUCCESS
  })
}

export const resetPasswordController = async (
  req: Request<ParamsDictionary, any, ResetPasswordReqBody>,
  res: Response,
  next: NextFunction
) => {
  //fe gửi mã forgot_password_token để nhờ xác minh
  //mình đã xác minh forgot_password_token là chuẩn ở middleware
  //giờ mình xác minh forgot_password_token còn hiệu lực với user_id
  const { user_id } = req.decoded_forgot_password_token as TokenPayload
  const { forgot_password_token, password } = req.body
  await usersServices.checkForgotPasswordToken({
    user_id, //
    forgot_password_token
  })
  // reset password nếu token oke
  await usersServices.resetPassword({ user_id, password })
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.RESET_PASSWORD_SUCCESS
  })
}

export const getMeController = async (
  //
  req: Request<ParamsDictionary, any, any>,
  res: Response,
  next: NextFunction
) => {
  // dùng user_id tìm user và loại bỏ 1 vài thông tin nhạy cảm
  // trước khi res cho ng dùng
  const { user_id } = req.decode_authorization as TokenPayload

  const userInfo = await usersServices.getMe(user_id)

  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.GET_PROFILE_SUCCESS,
    userInfo
  })
}

export const updateMeController = async (
  req: Request<ParamsDictionary, any, UpdateMeReqBody>,
  res: Response,
  next: NextFunction
) => {
  //người dùng truyền lên access_token để mình bt họ là ai
  const { user_id } = req.decode_authorization as TokenPayload
  //update những gì họ cung cấp trong body
  const payload = req.body
  //
  const isVerified = await usersServices.checkEmailVerified(user_id)
  if (!isVerified) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.FORBIDDEN,
      message: USERS_MESSAGES.USER_NOT_VERIFIED
    })
  }
  //nếu như verify thì tiến hành cập nhật
  const userInfo = await usersServices.updateMe({ user_id, payload })
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.UPDATE_PROFILE_SUCCESS,
    userInfo
  })
}

export const changePasswordController = async (
  req: Request<ParamsDictionary, any, ChangePasswordReqBody>,
  res: Response,
  next: NextFunction
) => {
  //lấy user_id để bt cập nhật ai
  const { user_id } = req.decode_authorization as TokenPayload
  //lấy old_password, password
  const { old_password, password } = req.body
  //tiến hành đổi mật khẩu cho user của user_id này
  await usersServices.changePassword({
    user_id,
    old_password,
    password
  })
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.CHANGE_PASSWORD_SUCCESS
  })
}

export const refreshTokenController = async (
  req: Request<ParamsDictionary, any, RefreshTokenReqBody>,
  res: Response,
  next: NextFunction
) => {
  //kiểm tra xem mã có trong database hay ko (còn hiệu lực ko)
  const { refresh_token } = req.body
  const { user_id } = req.decode_refresh_token as TokenPayload

  await usersServices.checkRefreshToken({ user_id, refresh_token })
  //tiến hành tạo access và refresh token mới
  const result = await usersServices.refreshToken({ user_id, refresh_token })
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.REFRESH_TOKEN_SUCCESS,
    result
  })
}
