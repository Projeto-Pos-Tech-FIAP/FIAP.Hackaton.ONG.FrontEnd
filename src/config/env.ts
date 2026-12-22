const urlPadrao = 'http://localhost:8000';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? urlPadrao).replace(/\/+$/, '');
