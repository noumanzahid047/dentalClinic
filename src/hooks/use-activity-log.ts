'use client';

import { useSupabase } from './use-supabase';
import type { ActivityLog } from '@/types';

type EntityType = ActivityLog['entity_type'];

export function useActivityLog() {
  const supabase = useSupabase();

  const logActivity = async (
    action: string,
    entityType: EntityType,
    entityId: string,
    details?: Record<string, unknown>
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      await supabase.from('activity_logs').insert({
        staff_id: user.id,
        action,
        entity_type: entityType,
        entity_id: entityId,
        details,
      });
    } catch (error) {
      console.error('Failed to log activity:', error);
    }
  };

  return { logActivity };
}
