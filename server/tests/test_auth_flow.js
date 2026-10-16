import { supabase, isSupabaseConfigured } from '../config/supabase.js';

async function testAuth() {
  console.log('Testing Supabase Auth connection...');
  console.log('isSupabaseConfigured:', isSupabaseConfigured());

  // Test sign up with a unique test email
  const testEmail = `traveler.${Date.now()}@gmail.com`;
  const testPassword = 'Password123!';

  console.log('Attempting sign up with:', testEmail);
  const { data, error } = await supabase.auth.signUp({
    email: testEmail,
    password: testPassword,
    options: {
      data: {
        full_name: 'Test Traveler'
      }
    }
  });

  if (error) {
    console.error('Sign up error:', error);
    process.exit(1);
  }

  console.log('Sign up successful! User ID:', data.user?.id);
  console.log('Has session:', Boolean(data.session));
  console.log('Has access_token:', Boolean(data.session?.access_token));

  // If email confirmation is enabled in Supabase project, session might be null until confirmed.
  // If session exists, try signing in to test signInWithPassword:
  if (data.session) {
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: testPassword
    });

    if (loginError) {
      console.error('Login error:', loginError);
    } else {
      console.log('Sign in successful! Token length:', loginData.session?.access_token?.length);
    }
  } else {
    console.log('Notice: Email confirmation is enabled on this Supabase project (session requires confirmation or auto-confirm).');
  }
}

testAuth().catch(console.error);
