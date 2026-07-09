const fs = require('fs');
const path = require('path');
const db = require('./models/db');

async function runSchema() {
    try {
        console.log('Reading schema.sql...');
        const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
        
        // Split by semicolon, but be careful with data containing semicolons (not perfect, but works for simple schemas)
        const queries = schema.split(';').filter(q => q.trim().length > 0);
        
        console.log(`Executing ${queries.length} queries...`);
        for (let i = 0; i < queries.length; i++) {
            await db.query(queries[i]);
            console.log(`Executed query ${i + 1}/${queries.length}`);
        }
        
        console.log('Schema imported successfully.');
    } catch (err) {
        console.error('Error importing schema:', err);
    } finally {
        process.exit();
    }
}

runSchema();
