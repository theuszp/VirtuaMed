import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { supabase } from '../supabaseClient';
import { User as SupabaseUser } from '@supabase/supabase-js';

export interface UserProfile {
  id: string; // Supabase auth ID
  name: string;
  role: 'patient' | 'doctor';
  email: string;
  crm?: string; // Only for doctors
}

interface UserContextType {
  user: UserProfile | null;
  supabaseUser: SupabaseUser | null;
  loading: boolean; // Main loading for auth state
  profileLoading: boolean; // Specific loading for profile operations
  setUser: (user: UserProfile | null) => void;
  setSupabaseUser: (user: SupabaseUser | null) => void;
  fetchUserProfile: (userId: string) => Promise<UserProfile | null>; // Function to refetch profile
}

export const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);
  const [loading, setLoading] = useState(true); // Initial loading for auth state
  const [profileLoading, setProfileLoading] = useState(false); // Loading state specifically for profile operations

  // Function to fetch and/or create user profile
  const fetchUserProfile = useCallback(async (userId: string): Promise<UserProfile | null> => {
    setProfileLoading(true);
    let currentUserProfile: UserProfile | null = null;
    try {
      // 1. Try to fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileData) {
        currentUserProfile = profileData as UserProfile;
      } else if (profileError && profileError.code === 'PGRST116') {
        console.warn(`Profile not found for user ID: ${userId}. This might be expected if the profile hasn't been created yet.`);
      }
      else if (profileError) { // Other errors are actual errors.
        console.error('Error fetching profile:', profileError.message);
      }
    } catch (err) {
      console.error('Unexpected error in fetchUserProfile:', err);
    } finally {
      setProfileLoading(false);
      return currentUserProfile;
    }
  }, []);

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        // Main loading state reflects auth status quickly
        if (session) {
          setSupabaseUser(session.user);
          // Fetch/create profile in background, don't block main loading
          fetchUserProfile(session.user.id).then(profile => {
            setUser(profile);
          });
        } else {
          // No session, user logged out
          setSupabaseUser(null);
          setUser(null);
          localStorage.removeItem('user'); // Ensure local storage is cleared
        }
        setLoading(false); // Auth state is determined, stop main loading
      }
    );

    // Initial check (useful for page reloads)
    async function getInitialUser() {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) {
        console.error('Error getting initial session:', error.message);
      }
      
      if (session) {
        setSupabaseUser(session.user);
        // Fetch/create profile in background, don't block main loading
        fetchUserProfile(session.user.id).then(profile => {
          setUser(profile);
        });
      } else {
        setSupabaseUser(null);
        setUser(null);
      }
      setLoading(false); // Auth state is determined, stop main loading
    }

    getInitialUser();

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [fetchUserProfile]); // Add fetchUserProfile to dependencies

  return (
    <UserContext.Provider value={{ user, supabaseUser, loading, profileLoading, setUser, setSupabaseUser, fetchUserProfile }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
