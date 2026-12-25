// Comprobaciones de lo que llega de fuera.
const esTexto = (x, max = 200) => typeof x === 'string' && x.trim().length > 0 && x.length <= max;
const esEmail = (x) => esTexto(x) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.trim());
// bcrypt solo mira los primeros 72 bytes.
const esContrasena = (x) => typeof x === 'string' && x.length >= 10 && Buffer.byteLength(x) <= 72;
const fallo = (res, error) => {
  if (['ValidationError', 'CastError'].includes(error?.name)) return res.status(400).json({ message: 'Invalid data' });
  if (error?.code === 11000) return res.status(400).json({ message: 'User already exists' });
  console.error(error); // el detalle, solo en el registro del servidor
  return res.status(500).json({ message: 'Something went wrong' });
};
module.exports = { esTexto, esEmail, esContrasena, fallo };
