#!/usr/bin/env node

/**
 * Script to check if environment variables are properly configured
 * Run with: node scripts/check-env.js
 */

const fs = require('fs');
const path = require('path');

const projectRoot = process.cwd();
const envLocalPath = path.join(projectRoot, '.env.local');
const envPath = path.join(projectRoot, '.env');

console.log('🔍 Checking environment variables...\n');
console.log('Project root:', projectRoot);
console.log('');

// Check if .env.local exists
if (fs.existsSync(envLocalPath)) {
  console.log('✅ .env.local file found');
  
  // Read and check contents (without exposing values)
  const envContent = fs.readFileSync(envLocalPath, 'utf8');
  const hasUrl = envContent.includes('NEXT_PUBLIC_SUPABASE_URL');
  const hasKey = envContent.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  
  if (hasUrl && hasKey) {
    console.log('✅ Both required variables are present in .env.local');
    
    // Extract values to verify they're not empty
    const urlMatch = envContent.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/);
    const keyMatch = envContent.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/);
    
    if (urlMatch && urlMatch[1] && urlMatch[1].trim() && !urlMatch[1].includes('your_')) {
      console.log('✅ NEXT_PUBLIC_SUPABASE_URL has a value');
    } else {
      console.log('❌ NEXT_PUBLIC_SUPABASE_URL is missing or has placeholder value');
    }
    
    if (keyMatch && keyMatch[1] && keyMatch[1].trim() && !keyMatch[1].includes('your_')) {
      console.log('✅ NEXT_PUBLIC_SUPABASE_ANON_KEY has a value');
    } else {
      console.log('❌ NEXT_PUBLIC_SUPABASE_ANON_KEY is missing or has placeholder value');
    }
  } else {
    console.log('❌ Missing required variables in .env.local');
    if (!hasUrl) console.log('   - NEXT_PUBLIC_SUPABASE_URL is missing');
    if (!hasKey) console.log('   - NEXT_PUBLIC_SUPABASE_ANON_KEY is missing');
  }
} else {
  console.log('❌ .env.local file NOT found');
  console.log('   Expected location:', envLocalPath);
  
  if (fs.existsSync(envPath)) {
    console.log('   ⚠️  Found .env file instead. Consider using .env.local for local development');
  }
}

console.log('\n📝 Next steps:');
console.log('1. Create .env.local in the project root if it doesn\'t exist');
console.log('2. Add your Supabase credentials:');
console.log('   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co');
console.log('   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here');
console.log('3. Restart your Next.js dev server (Ctrl+C and run "pnpm dev" again)');
console.log('');
