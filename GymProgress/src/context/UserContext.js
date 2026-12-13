import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loadUserProfile, saveUserProfile } from '../services/profileService';

const UserContext = createContext({
  userName: '',
  isLoadingProfile: true,
  updateUserName: async () => ({ ok: false }),
});

export function UserProvider({ children }) {
  const [userName, setUserName] = useState('');
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function hydrateProfile() {
      const profile = await loadUserProfile();
      if (isMounted) {
        setUserName(profile?.name || '');
        setIsLoadingProfile(false);
      }
    }

    hydrateProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const updateUserName = useCallback(async (rawName) => {
    const result = await saveUserProfile(rawName);
    if (result.ok && result.profile) {
      setUserName(result.profile.name);
    }
    return result;
  }, []);

  return (
    <UserContext.Provider value={{ userName, isLoadingProfile, updateUserName }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
