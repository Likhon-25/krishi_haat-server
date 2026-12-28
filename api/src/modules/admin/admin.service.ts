import User from '../user/user.model.ts';

export function verifyUserById(id: string, isVerified: boolean) {
  return User.findByIdAndUpdate(id, { isVerified }, { new: true });
}
