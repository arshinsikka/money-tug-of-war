import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export function useRealtime() {
  useEffect(() => {
    const ch = supabase.channel('db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, () => {})
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {})
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);
}
