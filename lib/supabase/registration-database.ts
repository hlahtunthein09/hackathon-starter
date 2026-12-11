import type { Database } from './database.types';

// Local contract for pending role_registration + responsibilities migrations, NOT remote-generated.
// Remove this overlay after applying the approved migration and regenerating types.
export type RegistrationDatabase = Omit<Database, 'public'> & {
  public: Omit<Database['public'], 'Functions'> & {
    Functions: Database['public']['Functions'] & {
      campusfix_responsibilities_ready: { Args: Record<PropertyKey, never>; Returns: boolean };
      campusfix_complete_registration: {
        Args: { p_role: string; p_registration_id: string; p_service: string; p_location: string };
        Returns: boolean;
      };
    };
  };
};
