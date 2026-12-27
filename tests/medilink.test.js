const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const values = new Map();
const localStorage = {
  getItem: (key) => values.has(key) ? values.get(key) : null,
  setItem: (key, value) => values.set(key, String(value)),
  removeItem: (key) => values.delete(key)
};
const context = {
  console,
  localStorage,
  location: { pathname: '/', search: '' },
  window: {},
  alert() {},
  document: {}
};
context.window = context;
vm.createContext(context);
vm.runInContext(fs.readFileSync('js/utils.js', 'utf8'), context, { filename: 'js/utils.js' });
vm.runInContext(fs.readFileSync('js/data.js', 'utf8'), context, { filename: 'js/data.js' });

assert.equal(context.ML.getCurrentUser(), null, 'aucune session ne doit être active au démarrage');
const patient = { name: 'Test Patient', email: 'patient@example.com', role: 'patient' };
assert.equal(context.ML.saveUsers([patient]), true);
assert.equal(context.ML.setSession(patient.email), true);
assert.equal(context.ML.getCurrentUser().email, patient.email, 'la session doit retrouver le compte');
context.localStorage.setItem('medilink_user', JSON.stringify(patient));
context.ML.clearSession();
assert.equal(context.ML.getCurrentUser(), null, 'la déconnexion doit invalider aussi l’ancien format');

const doctor = context.getDoctors()[0];
assert.equal(Array.isArray(doctor.education), true, 'le profil doit contenir les études et diplômes');
assert.equal(typeof doctor.education[0].institution, 'string', 'chaque diplôme doit préciser son établissement');
assert.equal(Array.isArray(doctor.certificates), true, 'le profil doit contenir les certificats');
const tomorrow = context.DEMO_DATE;
context.ML.saveJSON('medilink_custom_slots', [{ doctorId: doctor.id, date: tomorrow, time: '17:30' }]);
assert.deepEqual(context.getDoctorSlots(doctor, tomorrow).includes('17:30'), true, 'un créneau médecin ajouté doit être disponible');
context.location.pathname = '/patient/dashboard.html';
const avatar = context.doctorAvatarHTML(doctor);
assert.equal(avatar.includes('../assets/img/salma.jpg'), true, 'les images doivent rester valides dans les pages imbriquées');
console.log('MediLink tests OK');
