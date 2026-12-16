// Chuẩn hóa số điện thoại Việt Nam: chấp nhận 0xxxxxxxxx, +84xxxxxxxxx, 84xxxxxxxxx
// (có thể kèm dấu cách, chấm, gạch ngang, ngoặc). Trả về dạng 0xxxxxxxxx, hoặc '' nếu không hợp lệ.
// Giữ giống với src/utils/phone.js
const VN_MOBILE_REGEX = /^0(3|5|7|8|9)[0-9]{8}$/;

export const normalizePhone = (value) => {
  let digits = String(value ?? '').trim().replace(/[\s.\-()]/g, '');
  if (digits.startsWith('+84')) digits = digits.slice(3);
  else if (digits.startsWith('84') && digits.length >= 11) digits = digits.slice(2);
  digits = '0' + digits.replace(/^0+/, '');
  return VN_MOBILE_REGEX.test(digits) ? digits : '';
};
