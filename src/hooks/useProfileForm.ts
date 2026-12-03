import { useState } from 'react';
import type { FormEvent, Dispatch, SetStateAction } from 'react';
import { updateProfile } from '../lib/api';
import { getErrorMessage } from '../lib/errors';
import type { User } from '../types';

interface Options {
  user: User | null;
  goalMl: number;
  isDemoMode: boolean;
  onSave: (user: User, goalMl: number) => void;
  onError: (message: string) => void;
}
interface Result {
  profileName: string; setProfileName: Dispatch<SetStateAction<string>>;
  profileWeight: string; setProfileWeight: Dispatch<SetStateAction<string>>;
  profileHeight: string; setProfileHeight: Dispatch<SetStateAction<string>>;
  profileGoal: string; setProfileGoal: Dispatch<SetStateAction<string>>;
  profileSaving: boolean; profileSaved: boolean;
  reset: () => void; saveProfile: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  calculateProfileGoal: () => void;
}

export function useProfileForm({ user, goalMl, isDemoMode, onSave, onError }: Options): Result {
  const [profileName, setProfileName] = useState('');
  const [profileWeight, setProfileWeight] = useState('70');
  const [profileHeight, setProfileHeight] = useState('170');
  const [profileGoal, setProfileGoal] = useState('2450');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  function reset() {
    if (!user) return;
    setProfileName(user.name);
    setProfileWeight(String(user.weightKg));
    setProfileHeight(String(user.heightCm));
    setProfileGoal(String(goalMl));
    setProfileSaved(false);
    onError('');
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = profileName.trim();
    const weightKg = Number(profileWeight);
    const heightCm = Number(profileHeight);
    const dailyGoalMl = Number(profileGoal);
    if (!name || name.length > 60) { onError('Informe um nome entre 1 e 60 caracteres.'); return; }
    if (!Number.isInteger(weightKg) || weightKg < 30 || weightKg > 250) { onError('Informe um peso inteiro entre 30 e 250 kg.'); return; }
    if (!Number.isInteger(heightCm) || heightCm < 100 || heightCm > 250) { onError('Informe uma altura inteira entre 100 e 250 cm.'); return; }
    if (!Number.isInteger(dailyGoalMl) || dailyGoalMl < 100 || dailyGoalMl > 10000) { onError('Informe uma meta entre 100 e 10000 ml.'); return; }

    setProfileSaving(true);
    setProfileSaved(false);
    onError('');
    try {
      if (!user) return;
      const updatedUser = isDemoMode
        ? { ...user, name, weightKg, heightCm }
        : await updateProfile({ name, weightKg, heightCm, dailyGoalMl });
      onSave(updatedUser, dailyGoalMl);
      setProfileSaved(true);
    } catch (error) {
      onError(getErrorMessage(error));
    } finally {
      setProfileSaving(false);
    }
  }

  function calculateProfileGoal() {
    const weightKg = Number(profileWeight);
    if (Number.isInteger(weightKg) && weightKg >= 30 && weightKg <= 250) setProfileGoal(String(weightKg * 35));
  }

  return {
    profileName, setProfileName, profileWeight, setProfileWeight, profileHeight, setProfileHeight,
    profileGoal, setProfileGoal, profileSaving, profileSaved, reset, saveProfile, calculateProfileGoal,
  };
}
