/**
 * TravelTales Central State Context
 * Manages favorites, saved trips, active trip planner draft, demo bookings, reviews, and toasts.
 * Automatically syncs with versioned namespaced localStorage.
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { storage } from '../utils/storage.js';
import { DESTINATIONS } from '../data/destinations.js';
import { getDefaultTripDates, generateDaysFromDates } from '../utils/dates.js';
import { DEFAULT_PACKING_ITEMS } from '../data/checklistDefaults.js';
import { api } from '../services/api.js';
import AuthModal from '../components/AuthModal.jsx';
import { TravelContext } from './travelContextBase.js';

const DEFAULT_DATES = getDefaultTripDates(7, 3);

function createDefaultTrip() {
  const initialDays = generateDaysFromDates(DEFAULT_DATES.startDate, DEFAULT_DATES.endDate);
  
  // Seed with Mathura & Vrindavan as default sample for immediate rich planner preview
  const defaultDest = DESTINATIONS[0]; // Mathura
  const vrnDest = DESTINATIONS[1]; // Vrindavan

  if (initialDays.length > 0 && defaultDest && defaultDest.attractions.length > 0) {
    // Add sample activity to day 1
    const attr1 = defaultDest.attractions[0];
    initialDays[0].activities.push({
      id: `act-${Date.now()}-1`,
      title: attr1.name,
      startTime: '09:00',
      durationMinutes: attr1.durationMinutes || 90,
      costINR: attr1.costINR || 0,
      category: 'Spiritual',
      destinationId: defaultDest.id,
      destinationName: defaultDest.name,
      lat: attr1.lat,
      lng: attr1.lng
    });

    if (defaultDest.attractions[1]) {
      const attr2 = defaultDest.attractions[1];
      initialDays[0].activities.push({
        id: `act-${Date.now()}-2`,
        title: attr2.name,
        startTime: '18:00',
        durationMinutes: attr2.durationMinutes || 60,
        costINR: attr2.costINR || 100,
        category: 'Spiritual',
        destinationId: defaultDest.id,
        destinationName: defaultDest.name,
        lat: attr2.lat,
        lng: attr2.lng
      });
    }
  }

  return {
    id: `trip-${Date.now()}`,
    name: 'Braj Heritage & Spiritual Gateway',
    destinations: [defaultDest, vrnDest],
    startDate: DEFAULT_DATES.startDate,
    endDate: DEFAULT_DATES.endDate,
    travellers: 2,
    travellerNames: ['Aarav', 'Meera'],
    days: initialDays,
    checklist: [...DEFAULT_PACKING_ITEMS],
    notes: 'Remember to pack comfortable slip-on footwear for ghats and temple corridors.',
    expenses: [
      {
        id: 'exp-1',
        description: 'Heritage Homestay Booking (2 Nights)',
        amount: 4200,
        category: 'Accommodation',
        payers: [{ travellerId: 't-1', travellerName: 'Aarav', amount: 4200 }],
        splitMethod: 'equal',
        participants: [
          { travellerId: 't-1', travellerName: 'Aarav' },
          { travellerId: 't-2', travellerName: 'Meera' }
        ]
      },
      {
        id: 'exp-2',
        description: 'Yamuna Sunset Boat Ride & Aarti Offering',
        amount: 300,
        category: 'Tickets',
        payers: [{ travellerId: 't-2', travellerName: 'Meera', amount: 300 }],
        splitMethod: 'equal',
        participants: [
          { travellerId: 't-1', travellerName: 'Aarav' },
          { travellerId: 't-2', travellerName: 'Meera' }
        ]
      }
    ],
    updatedAt: new Date().toISOString()
  };
}

/**
 * Normalizes a Supabase public.trips record (with joined itinerary_activities)
 * into the rich structure required by TravelTales frontend planner.
 */
function formatCloudTrip(ct) {
  const days = generateDaysFromDates(ct.start_date, ct.end_date);
  const acts = ct.itinerary_activities || [];
  acts.forEach((act) => {
    const dayIdx = Math.max(0, (act.day_number || 1) - 1);
    if (days[dayIdx]) {
      if (!days[dayIdx].activities) days[dayIdx].activities = [];
      days[dayIdx].activities.push({
        id: act.id,
        title: act.title,
        startTime: act.start_time || '09:00',
        durationMinutes: act.duration_minutes || 60,
        costINR: Number(act.cost_inr) || 0,
        category: act.category || 'Sightseeing',
        destinationId: act.destination_id,
        destinationName: act.destination_name || '',
        lat: act.lat,
        lng: act.lng,
        notes: act.notes || ''
      });
    }
  });

  const destObjects = (ct.destination_ids || [])
    .map((id) => DESTINATIONS.find((d) => d.id === id))
    .filter(Boolean);

  return {
    id: ct.id,
    name: ct.name,
    startDate: ct.start_date,
    endDate: ct.end_date,
    travellers: ct.travellers || 1,
    travellerNames: ct.traveller_names || [],
    destinations: destObjects,
    days,
    checklist: Array.isArray(ct.checklist) ? ct.checklist : [],
    notes: ct.notes || '',
    expenses: Array.isArray(ct.expenses) ? ct.expenses : [],
    status: ct.status || 'planned',
    isCloud: true,
    updatedAt: ct.updated_at
  };
}

export function TravelProvider({ children }) {
  // Authentication State
  const [token, setToken] = useState(() => storage.get('auth_token', null));
  const [user, setUser] = useState(() => storage.get('auth_user', null));
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Cloud Synced State from Supabase (for authenticated users)
  const [cloudTrips, setCloudTrips] = useState([]);
  const [cloudFavorites, setCloudFavorites] = useState([]);

  // Favorites State (Local Device Storage)
  const [favorites, setFavorites] = useState(() => {
    return storage.get('favorites', ['mathura', 'jaipur', 'rishikesh']);
  });

  // Saved Trips List (Local Device Storage)
  const [savedTrips, setSavedTrips] = useState(() => {
    const loaded = storage.get('trips', []);
    if (!Array.isArray(loaded) || loaded.length === 0) {
      // Seed with initial sample trip so the user immediately sees working trips
      const initial = createDefaultTrip();
      return [initial];
    }
    return loaded;
  });

  // Active Trip Planner Draft
  const [activeTrip, setActiveTrip] = useState(() => {
    const draft = storage.get('active_draft', null);
    if (draft && draft.name) return draft;
    return createDefaultTrip();
  });

  // Demo Bookings State
  const [demoBookings, setDemoBookings] = useState(() => {
    return storage.get('bookings', [
      {
        id: 'DEMO-784219',
        destinationName: 'Jaipur & Amer',
        dates: 'Next Weekend',
        travellers: 2,
        stayType: 'Heritage Haveli',
        contactName: 'Rohan Sharma',
        contactEmail: 'rohan.sharma@example.com',
        status: 'Request recorded (demo)',
        createdAt: '2026-10-10T10:30:00.000Z'
      }
    ]);
  });

  // User Local Reviews
  const [userReviews, setUserReviews] = useState(() => {
    return storage.get('reviews', {});
  });

  // Toast Notifications
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  // Sync favorites
  useEffect(() => {
    storage.set('favorites', favorites);
  }, [favorites]);

  // Sync saved trips
  useEffect(() => {
    storage.set('trips', savedTrips);
  }, [savedTrips]);

  // Sync active trip draft
  useEffect(() => {
    storage.set('active_draft', activeTrip);
  }, [activeTrip]);

  // Sync demo bookings
  useEffect(() => {
    storage.set('bookings', demoBookings);
  }, [demoBookings]);

  // Sync reviews
  useEffect(() => {
    storage.set('reviews', userReviews);
  }, [userReviews]);

  // Sync cloud trips and favorites from Supabase when authenticated
  useEffect(() => {
    if (token) {
      api.getTrips(token)
        .then((res) => {
          if (res.success && Array.isArray(res.data)) {
            setCloudTrips(res.data);
          }
        })
        .catch(() => {});

      api.getFavorites(token)
        .then((res) => {
          if (res.success && Array.isArray(res.data)) {
            setCloudFavorites(res.data.map((f) => f.destination_id));
          }
        })
        .catch(() => {});
    } else {
      setCloudTrips([]);
      setCloudFavorites([]);
    }
  }, [token]);

  // Map and normalize cloud trips
  const formattedCloudTrips = useMemo(() => {
    return cloudTrips.map(formatCloudTrip);
  }, [cloudTrips]);

  // Effective saved trips: combines cloud trips with any distinct local device trips
  // Preserving all local trips without deleting or overwriting anything!
  const effectiveSavedTrips = useMemo(() => {
    if (!token || formattedCloudTrips.length === 0) return savedTrips;
    const cloudIds = new Set(formattedCloudTrips.map((t) => t.id));
    const nonDuplicatedLocal = savedTrips.filter((t) => !cloudIds.has(t.id));
    return [...formattedCloudTrips, ...nonDuplicatedLocal];
  }, [token, formattedCloudTrips, savedTrips]);

  // Effective favorites: merges local favorites with cloud favorites
  const effectiveFavorites = useMemo(() => {
    if (!token || cloudFavorites.length === 0) return favorites;
    return Array.from(new Set([...favorites, ...cloudFavorites]));
  }, [token, cloudFavorites, favorites]);

  // Favorites Actions (Syncs locally and with Supabase if authenticated)
  const toggleFavorite = useCallback(async (destId) => {
    setFavorites((prev) => {
      const exists = prev.includes(destId);
      const updated = exists ? prev.filter((id) => id !== destId) : [...prev, destId];
      showToast(
        exists ? 'Removed from saved favorites.' : 'Saved to your favorites!',
        exists ? 'info' : 'success'
      );
      return updated;
    });

    if (token) {
      try {
        const isCurrentlyCloud = cloudFavorites.includes(destId);
        if (isCurrentlyCloud) {
          await api.removeFavorite(destId, token);
          setCloudFavorites((prev) => prev.filter((id) => id !== destId));
        } else {
          await api.addFavorite(destId, token);
          setCloudFavorites((prev) => [...prev, destId]);
        }
      } catch (err) { // eslint-disable-line no-unused-vars
      }
    }
  }, [token, cloudFavorites, showToast]);

  const isFavorite = useCallback((destId) => {
    return effectiveFavorites.includes(destId);
  }, [effectiveFavorites]);

  // Trip Actions
  const updateActiveTrip = useCallback((updates) => {
    setActiveTrip((prev) => ({
      ...prev,
      ...updates,
      updatedAt: new Date().toISOString()
    }));
  }, []);

  const saveActiveTrip = useCallback(async () => {
    if (!activeTrip.name || !activeTrip.name.trim()) {
      showToast('Please provide a name for your trip.', 'warning');
      return false;
    }

    // 1. Always save to LocalStorage (preserves offline/local data 100%)
    setSavedTrips((prev) => {
      const existingIdx = prev.findIndex((t) => t.id === activeTrip.id);
      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = { ...activeTrip, updatedAt: new Date().toISOString() };
        return copy;
      }
      return [{ ...activeTrip, updatedAt: new Date().toISOString() }, ...prev];
    });

    // 2. If authenticated with Supabase, sync with cloud
    if (token) {
      try {
        const allActivities = (activeTrip.days || []).flatMap((day) =>
          (day.activities || []).map((act, idx) => ({
            day_number: day.dayNumber || 1,
            activity_order: idx,
            title: act.title || 'Activity',
            start_time: act.startTime || '09:00',
            duration_minutes: act.durationMinutes || 60,
            cost_inr: act.costINR || 0,
            category: act.category || 'Sightseeing',
            destination_id: act.destinationId || null,
            destination_name: act.destinationName || '',
            lat: act.lat,
            lng: act.lng,
            notes: act.notes || ''
          }))
        );

        const payload = {
          name: activeTrip.name.trim(),
          start_date: activeTrip.startDate,
          end_date: activeTrip.endDate,
          travellers: Math.max(1, Number(activeTrip.travellers) || 1),
          traveller_names: activeTrip.travellerNames || [],
          destination_ids: (activeTrip.destinations || []).map((d) => d.id),
          checklist: activeTrip.checklist || [],
          notes: activeTrip.notes || '',
          expenses: activeTrip.expenses || [],
          status: 'planned',
          activities: allActivities
        };

        const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(activeTrip.id);

        if (isUUID && cloudTrips.some((t) => t.id === activeTrip.id)) {
          const res = await api.updateTrip(activeTrip.id, payload, token);
          if (res.success) {
            setCloudTrips((prev) =>
              prev.map((t) => (t.id === activeTrip.id ? { ...t, ...payload, updated_at: new Date().toISOString() } : t))
            );
            showToast(`Trip "${activeTrip.name}" updated in your Supabase Cloud!`, 'success');
            return true;
          }
        } else {
          const res = await api.createTrip(payload, token);
          if (res.success && res.data?.id) {
            const newCloudTrip = res.data;
            setActiveTrip((prev) => ({ ...prev, id: newCloudTrip.id }));
            setCloudTrips((prev) => [newCloudTrip, ...prev]);
            showToast(`Trip "${activeTrip.name}" saved to your Supabase Cloud Account!`, 'success');
            return true;
          }
        }
      } catch (err) {
        showToast(`Saved locally (Cloud sync notice: ${err.message})`, 'info');
        return true;
      }
    }

    showToast(`Trip "${activeTrip.name}" saved successfully to local device storage!`, 'success');
    return true;
  }, [activeTrip, token, cloudTrips, showToast]);

  const loadTrip = useCallback((tripId) => {
    const found = effectiveSavedTrips.find((t) => t.id === tripId);
    if (found) {
      setActiveTrip(found);
      showToast(`Loaded trip: "${found.name}"`, 'info');
      return true;
    }
    return false;
  }, [effectiveSavedTrips, showToast]);

  const deleteTrip = useCallback(async (tripId) => {
    // 1. Remove from local storage
    setSavedTrips((prev) => prev.filter((t) => t.id !== tripId));

    // 2. If it is a cloud trip, delete from Supabase
    if (token && cloudTrips.some((t) => t.id === tripId)) {
      try {
        await api.deleteTrip(tripId, token);
        setCloudTrips((prev) => prev.filter((t) => t.id !== tripId));
        showToast('Trip deleted from Supabase Cloud.', 'info');
        return;
      } catch (err) {
        showToast(`Trip removed locally (Cloud notice: ${err.message})`, 'info');
        return;
      }
    }

    showToast('Trip deleted from local storage.', 'info');
  }, [token, cloudTrips, showToast]);

  const duplicateTrip = useCallback((tripId) => {
    const original = savedTrips.find((t) => t.id === tripId);
    if (!original) return;
    const duplicated = {
      ...original,
      id: `trip-${Date.now()}`,
      name: `${original.name} (Copy)`,
      updatedAt: new Date().toISOString()
    };
    setSavedTrips((prev) => [duplicated, ...prev]);
    showToast(`Duplicated "${original.name}"`, 'success');
  }, [savedTrips, showToast]);

  const resetActiveTrip = useCallback(() => {
    const fresh = createDefaultTrip();
    setActiveTrip(fresh);
    showToast('Started a fresh trip plan.', 'info');
  }, [showToast]);

  // Demo Booking Actions
  const addDemoBooking = useCallback((bookingData) => {
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const newBooking = {
      ...bookingData,
      id: `DEMO-${randomSuffix}`,
      status: 'Request recorded (demo)',
      createdAt: new Date().toISOString()
    };
    setDemoBookings((prev) => [newBooking, ...prev]);
    showToast(`Demo booking request created: ${newBooking.id}`, 'success');
    return newBooking;
  }, [showToast]);

  // Review Actions
  const addUserReview = useCallback((destinationId, review) => {
    const newRev = {
      ...review,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toISOString(),
      isLocalUser: true
    };
    setUserReviews((prev) => {
      const existing = prev[destinationId] || [];
      return {
        ...prev,
        [destinationId]: [newRev, ...existing]
      };
    });
    showToast('Your review has been saved locally!', 'success');
  }, [showToast]);

  const deleteUserReview = useCallback((destinationId, reviewId) => {
    setUserReviews((prev) => {
      const existing = prev[destinationId] || [];
      return {
        ...prev,
        [destinationId]: existing.filter((r) => r.id !== reviewId)
      };
    });
    showToast('Review deleted.', 'info');
  }, [showToast]);

  // Auth Modal & Session Controls
  const openAuthModal = useCallback(() => setIsAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setIsAuthModalOpen(false), []);

  const login = useCallback(async (email, password) => {
    try {
      const res = await api.login(email, password);
      if (res.success && res.session?.access_token) {
        storage.set('auth_token', res.session.access_token);
        storage.set('auth_user', res.user);
        setToken(res.session.access_token);
        setUser(res.user);
        const displayName = res.user.user_metadata?.full_name || res.user.email;
        showToast(`Welcome back, ${displayName}!`, 'success');
        return { success: true };
      }
      return { success: false, message: res.message || 'Login failed.' };
    } catch (err) {
      return { success: false, message: err.message || 'Login failed.' };
    }
  }, [showToast]);

  const signup = useCallback(async (email, password, fullName) => {
    try {
      const res = await api.signup(email, password, fullName);
      if (res.success) {
        if (res.session?.access_token) {
          storage.set('auth_token', res.session.access_token);
          storage.set('auth_user', res.user);
          setToken(res.session.access_token);
          setUser(res.user);
          showToast(`Account created! Welcome, ${fullName || email}!`, 'success');
        } else {
          showToast(res.message, 'info');
        }
        return res;
      }
      return { success: false, message: res.message || 'Signup failed.' };
    } catch (err) {
      return { success: false, message: err.message || 'Signup failed.' };
    }
  }, [showToast]);

  const logout = useCallback(async () => {
    storage.remove('auth_token');
    storage.remove('auth_user');
    setToken(null);
    setUser(null);
    try {
      await api.logout();
    } catch (e) { // eslint-disable-line no-unused-vars
    }
    showToast('Logged out successfully.', 'info');
  }, [showToast]);

  // Validate session on app launch
  useEffect(() => {
    if (token) {
      api.getMe(token).catch(() => {
        // Token expired or invalid
        storage.remove('auth_token');
        storage.remove('auth_user');
        setToken(null);
        setUser(null);
      });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const value = {
    user,
    token,
    isAuthenticated: Boolean(user && token),
    openAuthModal,
    closeAuthModal,
    login,
    signup,
    logout,
    favorites,
    toggleFavorite,
    isFavorite,
    savedTrips,
    activeTrip,
    updateActiveTrip,
    saveActiveTrip,
    loadTrip,
    deleteTrip,
    duplicateTrip,
    resetActiveTrip,
    demoBookings,
    addDemoBooking,
    userReviews,
    addUserReview,
    deleteUserReview,
    toasts,
    showToast
  };

  return (
    <TravelContext.Provider value={value}>
      {children}
      <AuthModal isOpen={isAuthModalOpen} onClose={closeAuthModal} />
    </TravelContext.Provider>
  );
}
