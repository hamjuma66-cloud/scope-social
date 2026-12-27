import { createClient } from '@supabase/supabase-js';

// Expose the bundled SDK before the legacy SCOPE application script runs.
window.supabase = { createClient };
