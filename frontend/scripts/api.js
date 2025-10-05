import axios from 'axios';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:7000';
const TOKEN = 'Some Token';

export const unprotectedApi = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    }
});

export const protectedApi = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${TOKEN}`
    },
});