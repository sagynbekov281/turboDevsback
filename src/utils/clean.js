// A value is either a plain string or a translation object { ru, ky, en }
const LANGS = ['ru', 'ky', 'en'];
const cleanVal = (v, max = 5000) => {
  if (v && typeof v === 'object') { const o = {}; LANGS.forEach(l => { if (v[l] != null) o[l] = String(v[l]).slice(0, max); }); return o; }
  return String(v ?? '').slice(0, max);
};
const cleanData = d => {
  const o = {};
  for (const [k, v] of Object.entries(d && typeof d === 'object' && !Array.isArray(d) ? d : {})) if (/^\w{1,30}$/.test(k)) o[k] = cleanVal(v);
  return o;
};
module.exports = { cleanVal, cleanData };
