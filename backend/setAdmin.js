const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');


admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});


const uid = process.argv[2];

if (!uid) {
  console.log('Error: Please provide a UID as a command line argument.');
  process.exit(1);
}


admin.auth().setCustomUserClaims(uid, { role: 'admin' })
  .then(() => {
    console.log(`Successfully set user ${uid} as an admin.`);
    process.exit(0);
  })
  .catch(error => {
    console.error('Error setting custom claims:', error);
    process.exit(1);
  });