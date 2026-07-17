const { Client } = require('pg');

const client = new Client({
    connectionString: 'YOUR_DATABASE_URL'
});

client.connect()
    .then(() => {
        console.log('Connected');
        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });