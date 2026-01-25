import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

async function checkTestUser() {
  const { data, error } = await supabase
    .from('users')
    .select('id, email, first_name, last_name')
    .eq('email', 'testloginuser12345@example.com')
    .single();

  if (error) {
    console.log('Error:', error.message);
  } else if (data) {
    console.log(JSON.stringify(data, null, 2));
  } else {
    console.log('No test user found');
  }
}

checkTestUser();
