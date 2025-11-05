
export const validateEmail = (v: string) => !!v && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);

export const validatePhone = (v: string) => {
  const digits = v.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
};