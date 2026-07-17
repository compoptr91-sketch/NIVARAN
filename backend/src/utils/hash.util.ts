import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

export const hashData = async (data: string): Promise<string> => {
  return bcrypt.hash(data, SALT_ROUNDS);
};

export const compareData = async (data: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(data, hash);
};
