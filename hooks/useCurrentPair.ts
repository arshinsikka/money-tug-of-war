import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useSession } from '@/state/SessionProvider';

export function useCurrentPair() {
  const { user } = useSession();
  const [pair, setPair] = useState<any | null>(null);
  const [me, setMe] = useState<any | null>(null);
  const [friend, setFriend] = useState<any | null>(null);
  const [balances, setBalances] = useState({ meOwedCents: 0, iOweCents: 0 });
  const [tasks, setTasks] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data: p } = await supabase.rpc('get_my_pair');
    if (!p) { setLoading(false); return; }
    setPair(p.pair);
    setMe(p.me);
    setFriend(p.friend);

    const { data: b } = await supabase.rpc('get_balances');
    if (b) setBalances(b);

    const { data: t } = await supabase.rpc('list_tasks');
    if (t) setTasks(t);

    const { data: e } = await supabase.rpc('list_week_events');
    if (e) setEvents(e);

    const { data: c } = await supabase.rpc('category_breakdown');
    if (c) setCategories(c);

    setLoading(false);
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  return { pair, me, friend, balances, tasks, events, categories, loading, refresh };
}
