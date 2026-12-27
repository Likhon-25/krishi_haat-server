import User from './user.model.ts';

export function findUserByEmail(email: string) {
  return User.findOne({ email });
}

export function updateUserProfile(
  email: string,
  data: {
    name?: string;
    phone?: string;
    district?: string;
    address?: string;
    farmName?: string;
    image?: string;
  },
) {
  const { name, phone, district, address, farmName, image } = data;

  return User.findOneAndUpdate(
    { email },
    { name, phone, district, address, farmName, image },
    { new: true },
  );
}
