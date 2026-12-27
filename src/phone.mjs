// 66948085005 is written +66 94 808 5005, or 094 808 5005 inside Thailand.
const thai = (d) => /^66(\d{2})(\d{3})(\d{4})$/.exec(d || '');
export const phoneText = (d) => { const m = thai(d); return m ? `+66 ${m[1]} ${m[2]} ${m[3]}` : '+' + d; };
export const phoneLocal = (d) => { const m = thai(d); return m ? `0${m[1]} ${m[2]} ${m[3]}` : '+' + d; };
