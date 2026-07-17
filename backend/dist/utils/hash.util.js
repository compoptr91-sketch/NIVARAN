import bcrypt from 'bcrypt';
const SALT_ROUNDS = 12;
export const hashData = async (data) => {
    return bcrypt.hash(data, SALT_ROUNDS);
};
export const compareData = async (data, hash) => {
    return bcrypt.compare(data, hash);
};
