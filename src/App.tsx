import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://your-supabase-url.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'your-supabase-anon-key';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'your-supabase-service-role-key';
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:[YOUR-PASSWORD]@db.sxdlxjdgfbeiboujddty.supabase.co:5432/postgres';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Substituir chamada do Firebase
// const db = firebase.firestore();

// Substituir por chamada do Supabase
const { data, error } = await supabase.from('orders').select('*').eq('user_id', userId);

// Run terminal command
const { exec } = require('child_process');
exec('cd /home/marcus/Dev/Lembrei.Art && git add . && git commit -m "Initial commit" && git push https://github.com/marcusmaglia-dot/Lembrei.Art.git main', (error, stdout, stderr) => {
  if (error) {
    console.error(`Error: ${error.message}`);
    return;
  }
  if (stderr) {
    console.error(`Stderr: ${stderr}`);
    return;
  }
  console.log(`Stdout: ${stdout}`);
});

